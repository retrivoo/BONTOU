import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  ACTIONS,
  buildInterpreterPrompt,
  INTERPRETER_SCHEMA,
  normalizeAiSteps,
  resolveSteps,
  installedApps,
  isDangerous,
  describeTelemetry,
  liveStatus,
  sha256Hex,
  parseJson,
  trim,
  nowIso,
} from '../../shared/jarvis.ts';

/**
 * Agent-facing endpoint. Called by the Windows agent / home relay over HTTPS.
 * There is no Base44 user session here, so the device authenticates with its own
 * long random token (stored server-side only as a SHA-256 hash) plus its device id.
 */

const ONLINE_WINDOW_MS = 45000;

function machineFields(m: any) {
  const out: any = {};
  if (!m) return out;
  if (m.hostname) out.hostname = trim(m.hostname, 120);
  if (m.os_version) out.os_version = trim(m.os_version, 120);
  if (m.agent_version) out.agent_version = trim(m.agent_version, 40);
  if (m.mac_address) out.mac_address = trim(m.mac_address, 40);
  if (m.lan_broadcast) out.lan_broadcast = trim(m.lan_broadcast, 60);
  if (m.adapters) out.adapters_json = JSON.stringify(m.adapters).slice(0, 4000);
  if (Array.isArray(m.installed_apps)) {
    // Entries are "Name|Path|Args" — paths need room.
    out.installed_apps = m.installed_apps.slice(0, 300).map((v: any) => trim(v, 400)).filter(Boolean);
  }
  if (m.telemetry) out.telemetry_json = JSON.stringify(m.telemetry).slice(0, 8000);
  if (typeof m.wol_ready === 'boolean') out.wol_ready = m.wol_ready;
  if (m.wol_notes) out.wol_notes = trim(m.wol_notes, 600);
  return out;
}

async function authenticate(db: any, body: any) {
  const deviceId = trim(body.device_id, 80);
  const token = trim(body.token, 200);
  if (!deviceId || !token) return { error: 'missing_credentials' };
  const rows = await db.Device.filter({ device_id: deviceId });
  const device = rows && rows.length ? rows[0] : null;
  if (!device) return { error: 'unknown_device' };
  const hash = await sha256Hex(token);
  if (!device.agent_token_hash || device.agent_token_hash !== hash) return { error: 'bad_token' };
  return { device };
}

async function findCommand(db: any, id: any, deviceId: string) {
  const clean = trim(id, 80);
  if (!clean) return null;
  const rows = await db.Command.filter({ id: clean, device_id: deviceId });
  return rows && rows.length ? rows[0] : null;
}

async function addLog(db: any, fields: any) {
  await db.ActivityLog.create({
    owner_email: fields.owner_email || '',
    device_id: fields.device_id || '',
    device_name: fields.device_name || '',
    category: fields.category || 'system',
    level: fields.level || 'info',
    message: trim(fields.message, 300),
    meta_json: fields.meta ? JSON.stringify(fields.meta).slice(0, 2000) : '',
  });
}

export default async function (req: Request): Promise<Response> {
  try {
    const body = await req.json();
    const base44 = createClientFromRequest(req);
    const db = base44.asServiceRole.entities;
    const action = trim(body.action, 40);

    if (action === 'register') {
      const deviceId = trim(body.device_id, 80);
      const token = trim(body.token, 200);
      const code = trim(body.pairing_code, 20).toUpperCase();
      if (!deviceId || !token) return Response.json({ ok: false, error: 'missing_credentials' }, { status: 400 });
      if (!code) return Response.json({ ok: false, error: 'missing_pairing_code' }, { status: 400 });

      const tokenHash = await sha256Hex(token);
      const existing = await db.Device.filter({ device_id: deviceId });
      const known = existing && existing.length ? existing[0] : null;

      if (known) {
        if (known.agent_token_hash !== tokenHash) return Response.json({ ok: false, error: 'bad_token' }, { status: 401 });
        await db.Device.update(known.id, { status: 'online', last_seen: nowIso(), ...machineFields(body.machine) });
        return Response.json({ ok: true, paired: !!known.paired, device_name: known.name, role: known.role });
      }

      const candidates = await db.Device.filter({ pairing_code: code, paired: false });
      const pending = (candidates || []).find(
        (d: any) => d.pairing_expires && new Date(d.pairing_expires).getTime() > Date.now()
      );
      if (!pending) return Response.json({ ok: false, error: 'invalid_or_expired_code' });

      await db.Device.update(pending.id, {
        device_id: deviceId,
        agent_token_hash: tokenHash,
        paired: true,
        pairing_code: '',
        status: 'online',
        last_seen: nowIso(),
        role: body.role === 'relay' ? 'relay' : pending.role || 'pc',
        ...machineFields(body.machine),
      });
      await addLog(db, {
        owner_email: pending.owner_email,
        device_id: deviceId,
        device_name: pending.name,
        category: 'pairing',
        level: 'success',
        message: (body.role === 'relay' ? 'Home relay paired: ' : 'Device paired: ') + pending.name,
        meta: { hostname: body?.machine?.hostname || '' },
      });
      return Response.json({ ok: true, paired: true, device_name: pending.name, role: body.role === 'relay' ? 'relay' : pending.role });
    }

    if (action === 'sync') {
      const { device, error } = await authenticate(db, body);
      if (error) return Response.json({ ok: false, error }, { status: error === 'bad_token' ? 401 : 200 });

      const running = Array.isArray(body.running) ? body.running.map((v: any) => trim(v, 60)) : [];
      await db.Device.update(device.id, { status: 'online', last_seen: nowIso(), ...machineFields(body.machine) });

      // Commands held while the PC was off become runnable now that it is back.
      const held = await db.Command.filter({ device_id: device.device_id, status: 'waiting_online' });
      for (const c of held || []) {
        await db.Command.update(c.id, { status: 'pending', sent_at: nowIso() });
      }

      // A wake request is only ever marked successful when the agent really reconnects.
      const waking = await db.Command.filter({ device_id: device.device_id, action: 'wake_pc', status: 'waking' });
      for (const w of waking || []) {
        await db.Command.update(w.id, {
          status: 'success',
          result_json: JSON.stringify({ result: 'Windows booted and the JARVIS agent reconnected', online_at: nowIso() }),
          completed_at: nowIso(),
          reply: 'Your PC is online.',
        });
      }
      if (waking && waking.length) {
        await db.Device.update(device.id, { last_wake_status: 'online' });
        await addLog(db, {
          owner_email: device.owner_email,
          device_id: device.device_id,
          device_name: device.name,
          category: 'wake',
          level: 'success',
          message: device.name + ' came online after a wake request',
        });
      }

      const queued = await db.Command.filter({ device_id: device.device_id, status: 'pending' }, 'created_date', 20);
      const commands = [];
      for (const c of queued || []) {
        // Commands the agent reports as in flight are marked and never re-sent.
        if (running.includes(c.id)) {
          if (c.status === 'pending') await db.Command.update(c.id, { status: 'executing' });
          continue;
        }
        commands.push({
          id: c.id,
          action: c.action,
          text: c.text,
          risk: c.risk,
          steps: parseJson(c.steps_json, []),
        });
      }

      const registry = await db.AppTarget.filter({ device_id: device.device_id });
      const allowed = device.remote_control_enabled !== false;

      return Response.json({
        ok: true,
        paired: !!device.paired,
        device_name: device.name,
        role: device.role || 'pc',
        remote_control: allowed,
        commands: allowed ? commands : [],
        registry: (registry || []).map((r: any) => ({
          kind: r.kind,
          name: r.name,
          target: r.target,
          args: r.args || '',
          aliases: r.aliases || [],
          close_names: r.close_names || [],
          enabled: r.enabled !== false,
        })),
      });
    }

    if (action === 'result') {
      const { device, error } = await authenticate(db, body);
      if (error) return Response.json({ ok: false, error }, { status: error === 'bad_token' ? 401 : 200 });

      const cmd = await findCommand(db, body.command_id, device.device_id);
      if (!cmd) return Response.json({ ok: false, error: 'unknown_command' });

      const ok = body.status === 'success';
      await db.Command.update(cmd.id, {
        status: ok ? 'success' : 'failed',
        result_json: JSON.stringify(body.result ?? null).slice(0, 6000),
        error: ok ? '' : trim(body.error || 'The action failed on the PC.', 500),
        completed_at: nowIso(),
      });

      if (ok && cmd.action === 'shutdown') await db.Device.update(device.id, { status: 'shutting_down' });
      if (ok && cmd.action === 'restart') await db.Device.update(device.id, { status: 'restarting' });
      if (ok && cmd.action === 'sleep_pc') await db.Device.update(device.id, { status: 'offline' });

      await addLog(db, {
        owner_email: cmd.owner_email || device.owner_email,
        device_id: device.device_id,
        device_name: device.name,
        category: 'command',
        level: ok ? 'success' : 'error',
        message: (cmd.text || cmd.action) + (ok ? ' — executed' : ' — failed on the PC'),
        meta: { error: body.error || '', action: cmd.action },
      });
      return Response.json({ ok: true });
    }

    if (action === 'wake_report') {
      const { device, error } = await authenticate(db, body);
      if (error) return Response.json({ ok: false, error }, { status: error === 'bad_token' ? 401 : 200 });

      const cmd = await findCommand(db, body.command_id, device.device_id);
      const ok = !!body.ok;
      if (cmd) {
        await db.Command.update(cmd.id, {
          status: ok ? 'success' : 'failed',
          result_json: JSON.stringify({ detail: trim(body.detail, 400) }).slice(0, 2000),
          error: ok ? '' : trim(body.detail || 'The wake packet could not be delivered.', 400),
          completed_at: nowIso(),
        });
      }
      const targetId = trim(body.target_device_id, 80);
      if (targetId) {
        const targets = await db.Device.filter({ device_id: targetId });
        if (targets && targets.length) {
          await db.Device.update(targets[0].id, { last_wake_status: ok ? 'packet_sent' : 'packet_failed' });
        }
      }
      await addLog(db, {
        owner_email: device.owner_email,
        device_id: device.device_id,
        device_name: device.name,
        category: 'wake',
        level: ok ? 'info' : 'error',
        message: ok ? 'Wake request sent to the home network by ' + device.name : 'Wake packet failed from ' + device.name,
        meta: { detail: trim(body.detail, 300) },
      });
      return Response.json({ ok: true });
    }

    if (action === 'voice') {
      // Hands-free on the PC itself: the agent's microphone sends text here.
      // It reuses the exact same interpretation + allowlist as the phone app.
      const { device, error } = await authenticate(db, body);
      if (error) return Response.json({ ok: false, error }, { status: error === 'bad_token' ? 401 : 200 });

      const text = trim(body.text, 400);
      if (!text) return Response.json({ ok: false, error: 'empty_command' });

      const registry = await db.AppTarget.filter({ device_id: device.device_id });
      const installed = installedApps(device);
      const telemetry = parseJson(device.telemetry_json, {});

      const createVoiceCommand = async (fields: any) =>
        db.Command.create({
          owner_email: device.owner_email,
          device_id: device.device_id,
          device_name: device.name,
          text,
          source: 'voice',
          action: fields.action || 'unknown',
          risk: fields.risk || 'safe',
          steps_json: JSON.stringify(fields.steps || []).slice(0, 6000),
          status: fields.status,
          reply: trim(fields.reply, 500),
          error: trim(fields.error, 500),
          sent_at: fields.status === 'pending' ? nowIso() : undefined,
          result_json: fields.result ? JSON.stringify(fields.result).slice(0, 6000) : '',
          completed_at: fields.completed ? nowIso() : undefined,
        });

      const raw = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: buildInterpreterPrompt(text, { ...device, telemetry }, registry),
        response_json_schema: INTERPRETER_SCHEMA,
      });
      const parsed = typeof raw === 'string' ? parseJson(raw, {}) : raw || {};
      const steps = normalizeAiSteps(parsed.steps);
      const aiReply = trim(parsed.reply, 300);

      if (!parsed.understood || !steps.length) {
        await createVoiceCommand({
          status: 'failed',
          error: 'not_understood',
          reply: "I didn't understand that.",
          completed: true,
        });
        return Response.json({ ok: true, reply: 'I did not understand that. Try "open Discord" or "what is my CPU?".' });
      }

      const resolved = resolveSteps(steps, registry, installed, device.name);
      const blocked = resolved.find((s: any) => s.error);
      if (blocked) {
        await createVoiceCommand({
          action: resolved[0]?.action,
          status: 'failed',
          steps: resolved,
          error: blocked.error,
          reply: blocked.error,
          completed: true,
        });
        return Response.json({ ok: true, reply: blocked.error, ok_action: false });
      }

      if (resolved.some((s: any) => s.action === 'wake_pc')) {
        const awake = 'Your PC is already awake — that is where I am running.';
        await createVoiceCommand({ action: 'wake_pc', status: 'success', steps: resolved, reply: awake, completed: true });
        return Response.json({ ok: true, reply: awake });
      }

      const agentSteps = resolved.filter((s: any) => ACTIONS[s.action]?.byAgent);
      if (!agentSteps.length) {
        const asked = resolved.some((s: any) => s.action === 'get_system_status' || s.action === 'get_running_apps');
        const wantsRunning =
          resolved.some((s: any) => s.action === 'get_running_apps') &&
          !resolved.some((s: any) => s.action === 'get_system_status');
        const answer = asked ? describeTelemetry(device, telemetry, wantsRunning ? 'running' : 'status') : aiReply || 'Standing by.';
        await createVoiceCommand({
          action: resolved[0]?.action,
          status: 'success',
          steps: resolved,
          reply: answer,
          result: { answer },
          completed: true,
        });
        return Response.json({ ok: true, reply: answer });
      }

      const risk = resolved.some((s: any) => isDangerous(s.action)) ? 'danger' : 'safe';
      if (risk === 'danger') {
        await createVoiceCommand({
          action: resolved[0].action,
          risk,
          steps: resolved,
          status: 'awaiting_confirmation',
          reply: 'Waiting for your confirmation in the app.',
        });
        await addLog(db, {
          owner_email: device.owner_email,
          device_id: device.device_id,
          device_name: device.name,
          category: 'security',
          level: 'warn',
          message: 'Voice command needs confirmation: ' + text,
        });
        return Response.json({
          ok: true,
          requires_confirmation: true,
          reply: 'I need your confirmation for that. Open JARVIS on your phone and confirm.',
        });
      }

      const online = liveStatus(device) === 'online';
      await createVoiceCommand({
        action: resolved[0].action,
        risk,
        steps: resolved,
        status: online ? 'pending' : 'waiting_online',
      });
      await addLog(db, {
        owner_email: device.owner_email,
        device_id: device.device_id,
        device_name: device.name,
        category: 'command',
        level: 'info',
        message: 'Voice command: ' + text,
        meta: { action: resolved[0].action },
      });
      return Response.json({
        ok: true,
        reply: aiReply || resolved.map((s: any) => s.label).join(' then ') + '.',
      });
    }

    if (action === 'discover') {
      // Lets the phone show local candidates from inside the network later (LAN discovery).
      return Response.json({ ok: true, service: 'jarvis-agent-endpoint', version: '1.0.0' });
    }

    return Response.json({ ok: false, error: 'unknown_action' }, { status: 400 });
  } catch (error: any) {
    return Response.json({ ok: false, error: error?.message || 'agent endpoint error' }, { status: 500 });
  }
}