import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  ACTIONS,
  isDangerous,
  buildInterpreterPrompt,
  INTERPRETER_SCHEMA,
  normalizeAiSteps,
  parseJson,
  randomCode,
  nowIso,
  trim,
  resolveSteps,
  installedApps,
  describeTelemetry,
  liveStatus,
} from '../../shared/jarvis.ts';

/**
 * Phone-facing API. Runs as the signed-in app user (RLS keeps every record
 * scoped to its owner) and is the only place natural language is interpreted.
 * The AI can only ever produce actions from the approved catalog — it can never
 * hand a raw command to the PC.
 */

const CODE_TTL_MIN = 15;
const ONLINE_WINDOW_MS = 45000;

/** Devices are addressed by their agent device_id everywhere in the app. */
async function getDevice(db: any, id: any) {
  const clean = trim(id, 80);
  if (!clean) return null;
  const rows = await db.Device.filter({ device_id: clean });
  if (rows && rows.length) return rows[0];
  const byRecord = await db.Device.filter({ id: clean });
  return byRecord && byRecord.length ? byRecord[0] : null;
}

async function getCommandById(db: any, id: any) {
  const clean = trim(id, 80);
  if (!clean) return null;
  const rows = await db.Command.filter({ id: clean });
  return rows && rows.length ? rows[0] : null;
}

async function addLog(db: any, user: any, device: any, category: string, level: string, message: string, meta?: any) {
  await db.ActivityLog.create({
    owner_email: user.email,
    device_id: device?.device_id || '',
    device_name: device?.name || '',
    category,
    level,
    message: trim(message, 300),
    meta_json: meta ? JSON.stringify(meta).slice(0, 2000) : '',
  });
}

function isRelayOnline(relay: any) {
  if (!relay || relay.status !== 'online' || !relay.last_seen) return false;
  return Date.now() - new Date(relay.last_seen).getTime() < ONLINE_WINDOW_MS;
}

async function createCommand(db: any, user: any, device: any, fields: any) {
  return await db.Command.create({
    owner_email: user.email,
    device_id: device.device_id,
    device_name: device.name,
    text: trim(fields.text, 400),
    source: fields.source || 'text',
    action: fields.action || 'unknown',
    risk: fields.risk || 'safe',
    steps_json: JSON.stringify(fields.steps || []).slice(0, 6000),
    status: fields.status || 'pending',
    reply: trim(fields.reply, 500),
    error: trim(fields.error, 500),
    result_json: fields.result ? JSON.stringify(fields.result).slice(0, 6000) : '',
    completed_at: fields.completed ? nowIso() : undefined,
  });
}

/** Kick off a real Wake-on-LAN request through an online home relay. */
async function startWake(db: any, user: any, device: any, source: string) {
  const relays = (await db.Device.filter({ owner_email: user.email, role: 'relay', paired: true })).filter(isRelayOnline);
  const mac = trim(device.mac_address, 40);

  const wakeCmd = await createCommand(db, user, device, {
    text: 'Wake ' + device.name,
    source,
    action: 'wake_pc',
    risk: 'safe',
    status: relays.length && mac ? 'waking' : 'needs_relay',
    steps: [{ action: 'wake_pc', label: 'Wake PC' }],
    reply: relays.length && mac ? 'Waking your PC…' : '',
    error: !mac
      ? 'No MAC address known yet — plug the PC into Ethernet once and let the agent report it.'
      : relays.length
        ? ''
        : 'No always-on home relay is online, so the wake packet cannot be sent from inside your network.',
  });

  if (!mac || !relays.length) {
    await db.Device.update(device.id, {
      status: 'offline',
      last_wake_status: mac ? 'no_relay' : 'no_mac',
    });
    await addLog(db, user, device, 'wake', 'warn', 'Wake request could not be sent for ' + device.name, {
      reason: !mac ? 'no_mac' : 'no_relay',
    });
    return { command: wakeCmd, relayCount: 0, mac, reason: !mac ? 'no_mac' : 'no_relay' };
  }

  await db.Device.update(device.id, { status: 'waking', last_wake_at: nowIso(), last_wake_status: 'requested' });

  for (const relay of relays) {
    await createCommand(db, user, relay, {
      text: 'Wake ' + device.name,
      source: 'system',
      action: 'send_wol',
      risk: 'safe',
      status: 'pending',
      steps: [
        {
          action: 'send_wol',
          target: mac,
          value: trim(device.lan_broadcast, 40),
          target_device_id: device.device_id,
          label: 'Wake ' + device.name,
        },
      ],
      reply: 'Sending the wake packet to ' + device.name,
    });
  }

  await addLog(db, user, device, 'wake', 'info', 'Wake request sent for ' + device.name, { relays: relays.length });
  return { command: wakeCmd, relayCount: relays.length, mac };
}

/* Target resolution lives in shared/jarvis.ts — used by the app API and the PC voice mode alike. */

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const db = base44.entities;
    const action = trim(body.action, 40);

    if (action === 'pairing_code') {
      const code = randomCode(8);
      const device = await db.Device.create({
        name: trim(body.name, 60) || (body.role === 'relay' ? 'Home relay' : 'My PC'),
        role: body.role === 'relay' ? 'relay' : 'pc',
        owner_email: user.email,
        paired: false,
        pairing_code: code,
        pairing_expires: new Date(Date.now() + CODE_TTL_MIN * 60000).toISOString(),
        status: 'unknown',
        remote_control_enabled: true,
      });
      await addLog(db, user, device, 'pairing', 'info', 'Pairing code created for ' + device.name, { code });
      return Response.json({ ok: true, device, code, expires: device.pairing_expires });
    }

    if (action === 'update_device') {
      const device = await getDevice(db, body.device_id);
      if (!device) return Response.json({ ok: false, error: 'not_found' }, { status: 404 });
      const patch: any = {};
      if (body.name !== undefined) patch.name = trim(body.name, 60);
      if (body.remote_control_enabled !== undefined) patch.remote_control_enabled = !!body.remote_control_enabled;
      if (body.lan_broadcast !== undefined) patch.lan_broadcast = trim(body.lan_broadcast, 40);
      if (Object.keys(patch).length) await db.Device.update(device.id, patch);
      await addLog(db, user, device, 'system', 'info', 'Device settings updated for ' + device.name, patch);
      return Response.json({ ok: true });
    }

    if (action === 'unpair') {
      const device = await getDevice(db, body.device_id);
      if (!device) return Response.json({ ok: false, error: 'not_found' }, { status: 404 });
      await db.Command.deleteMany({ device_id: device.device_id });
      await db.AppTarget.deleteMany({ device_id: device.device_id });
      await addLog(db, user, device, 'security', 'warn', 'Device unpaired and revoked: ' + device.name);
      await db.Device.delete(device.id);
      return Response.json({ ok: true });
    }

    if (action === 'wake') {
      const device = await getDevice(db, body.device_id);
      if (!device) return Response.json({ ok: false, error: 'not_found' }, { status: 404 });
      const result = await startWake(db, user, device, 'quick');
      const resumeCmd = await getCommandById(db, body.resume_command_id);
      if (resumeCmd && resumeCmd.status !== 'cancelled' && resumeCmd.status !== 'success') {
        await db.Command.update(resumeCmd.id, { status: 'waiting_online' });
      }
      const reply = result.relayCount
        ? 'Waking your PC… I will tell you the moment Windows is up.'
        : result.reason === 'no_mac'
          ? 'I do not know your PC\u2019s MAC address yet, so I cannot send the wake packet. Start the agent on the PC once and it will report its network details.'
          : 'No always-on home relay is online, so I cannot reach your network to send the wake packet. Run the relay script on a device that stays on at home.';
      return Response.json({ ok: true, reply, relay_count: result.relayCount, command: result.command, reason: result.reason || '' });
    }

    if (action === 'wake_timeout') {
      const device = await getDevice(db, body.device_id);
      if (!device) return Response.json({ ok: false, error: 'not_found' }, { status: 404 });
      if (device.status === 'waking') {
        await db.Device.update(device.id, { status: 'offline', last_wake_status: 'no_response' });
        const cmds = await db.Command.filter({ device_id: device.device_id, action: 'wake_pc', status: 'waking' });
        for (const c of cmds || []) {
          await db.Command.update(c.id, {
            status: 'failed',
            error: 'Your PC didn\u2019t respond to the wake request.',
            reply: 'Your PC didn\u2019t respond to the wake request.',
            completed_at: nowIso(),
          });
        }
        await addLog(db, user, device, 'wake', 'error', 'No response to the wake request for ' + device.name);
      }
      return Response.json({ ok: true, reply: 'Your PC didn\u2019t respond to the wake request.' });
    }

    if (action === 'confirm') {
      const cmd = await getCommandById(db, body.command_id);
      if (!cmd) return Response.json({ ok: false, error: 'not_found' }, { status: 404 });
      if (cmd.status !== 'awaiting_confirmation') return Response.json({ ok: false, error: 'not_awaiting_confirmation' });
      const device = await getDevice(db, cmd.device_id);
      const online = device && liveStatus(device) === 'online';
      await db.Command.update(cmd.id, { status: online ? 'pending' : 'waiting_online', sent_at: online ? nowIso() : undefined });
      if (device) await addLog(db, user, device, 'security', 'info', 'Confirmed: ' + cmd.text, { action: cmd.action });
      return Response.json({ ok: true, status: online ? 'pending' : 'waiting_online' });
    }

    if (action === 'cancel') {
      const cmd = await getCommandById(db, body.command_id);
      if (!cmd) return Response.json({ ok: false, error: 'not_found' }, { status: 404 });
      await db.Command.update(cmd.id, { status: 'cancelled', completed_at: nowIso(), reply: 'Cancelled.' });
      const device = await getDevice(db, cmd.device_id);
      if (device) await addLog(db, user, device, 'security', 'info', 'Cancelled: ' + cmd.text);
      return Response.json({ ok: true });
    }

    if (action === 'quick' || action === 'submit') {
      const device = await getDevice(db, body.device_id);
      if (!device) return Response.json({ ok: false, error: 'not_found' }, { status: 404 });
      const source = action === 'quick' ? 'quick' : body.source === 'voice' ? 'voice' : 'text';
      const telemetry = parseJson(device.telemetry_json, {});
      const registry = await db.AppTarget.filter({ device_id: device.device_id });
      const installed = installedApps(device);
      const online = liveStatus(device) === 'online';

      let steps: any[] = [];
      let aiReply = '';
      let understood = true;

      if (action === 'quick') {
        const single = { action: trim(body.action_name, 40), target: body.target ?? null, value: body.value ?? null };
        if (!ACTIONS[single.action]) return Response.json({ ok: false, error: 'unknown_action' }, { status: 400 });
        steps = normalizeAiSteps([single]);
        aiReply = ACTIONS[single.action].label + '.';
      } else {
        const text = trim(body.text, 400);
        if (!text) return Response.json({ ok: false, error: 'empty_command' }, { status: 400 });
        const prompt = buildInterpreterPrompt(text, { ...device, telemetry }, registry);
        const raw = await base44.asServiceRole.integrations.Core.InvokeLLM({
          prompt,
          response_json_schema: INTERPRETER_SCHEMA,
        });
        const parsed = typeof raw === 'string' ? parseJson(raw, {}) : raw || {};
        steps = normalizeAiSteps(parsed.steps);
        aiReply = trim(parsed.reply, 300);
        understood = !!parsed.understood && steps.length > 0;

        if (!understood) {
          const cmd = await createCommand(db, user, device, {
            text,
            source: 'text',
            action: 'unknown',
            status: 'failed',
            error: 'not_understood',
            reply: "I didn't understand that command.",
            completed: true,
          });
          await addLog(db, user, device, 'command', 'warn', 'Command not understood: ' + text);
          return Response.json({
            ok: true,
            understood: false,
            command_id: cmd.id,
            reply:
              "I didn't understand that. Try \"open Discord\", \"set volume to 30\", \"lock my PC\" or \"wake my PC\".",
          });
        }
      }

      const resolved = resolveSteps(steps, registry, installed, device.name);
      const blocked = resolved.find((s: any) => s.error);
      if (blocked) {
        const cmd = await createCommand(db, user, device, {
          text: trim(body.text || blocked.label, 400),
          source,
          action: resolved[0]?.action || 'unknown',
          status: 'failed',
          steps: resolved,
          error: blocked.error,
          reply: blocked.error,
          completed: true,
        });
        return Response.json({ ok: true, understood: true, command_id: cmd.id, reply: blocked.error, ok_action: false });
      }

      const wantsWake = resolved.some((s: any) => s.action === 'wake_pc');
      const agentSteps = resolved.filter((s: any) => ACTIONS[s.action]?.byAgent);
      const infoSteps = resolved.filter((s: any) => !ACTIONS[s.action]?.byAgent && s.action !== 'wake_pc');

      // Pure information request — answer from real, timestamped telemetry.
      if (!wantsWake && agentSteps.length === 0) {
        if (!online) {
          const cmd = await createCommand(db, user, device, {
            text: trim(body.text, 400),
            source,
            action: infoSteps[0]?.action || 'get_system_status',
            status: 'failed',
            steps: resolved,
            error: 'Your PC is offline.',
            reply: 'Your PC is offline, so I cannot read its live status. Would you like me to wake it?',
            completed: true,
          });
          return Response.json({
            ok: true,
            command_id: cmd.id,
            can_wake: true,
            reply: 'Your PC is offline, so I cannot read its live status. Would you like me to wake it?',
          });
        }
        const wantsRunning = infoSteps.some((s: any) => s.action === 'get_running_apps');
        const answer = describeTelemetry(device, telemetry, wantsRunning && !infoSteps.some((s: any) => s.action === 'get_system_status') ? 'running' : 'status');
        const cmd = await createCommand(db, user, device, {
          text: trim(body.text, 400),
          source,
          action: infoSteps[0]?.action || 'get_system_status',
          status: 'success',
          steps: resolved,
          reply: answer,
          result: { answer },
          completed: true,
        });
        return Response.json({ ok: true, command_id: cmd.id, reply: answer });
      }

      const risk = resolved.some((s: any) => isDangerous(s.action)) ? 'danger' : 'safe';
      const needsConfirmation = risk === 'danger';
      const text = trim(body.text || resolved.map((s: any) => s.label).join(' then '), 400);

      if (wantsWake) {
        const wake = await startWake(db, user, device, source);
        let followUpId = null;
        if (agentSteps.length) {
          const followUp = await createCommand(db, user, device, {
            text,
            source,
            action: agentSteps[0].action,
            risk,
            steps: agentSteps,
            status: 'waiting_online',
            reply: needsConfirmation ? 'Confirmation needed before running the rest.' : 'Queued until Windows is up.',
          });
          followUpId = followUp.id;
        }
        let reply;
        if (!wake.relayCount) {
          reply = wake.reason === 'no_mac'
            ? 'I do not know your PC\u2019s MAC address yet, so I cannot send a wake packet. Start the agent on the PC once so it can report its network details.'
            : 'No always-on home relay is online, so I cannot reach your network to send the wake packet.';
        } else if (needsConfirmation) {
          reply = 'Waking your PC… the remaining steps need your confirmation.';
        } else if (followUpId) {
          reply = 'Waking your PC… I will run ' + agentSteps.map((s: any) => s.label).join(' then ') + ' as soon as Windows is up.';
        } else {
          reply = 'Waking your PC… I will tell you the moment it is online.';
        }
        return Response.json({
          ok: true,
          command_id: wake.command.id,
          follow_up_id: followUpId,
          requires_confirmation: needsConfirmation,
          needs_wake: false,
          relay_count: wake.relayCount,
          reason: wake.reason || '',
          steps: resolved,
          reply,
        });
      }

      if (needsConfirmation) {
        const cmd = await createCommand(db, user, device, {
          text,
          source,
          action: resolved[0].action,
          risk,
          steps: resolved,
          status: 'awaiting_confirmation',
          reply: 'Waiting for your confirmation.',
        });
        const label = resolved.map((s: any) => s.label).join(' then ');
        return Response.json({
          ok: true,
          command_id: cmd.id,
          requires_confirmation: true,
          steps: resolved,
          // Never promise the action here — nothing runs until the user confirms.
          reply: 'I need confirmation before I ' + label.toLowerCase() + ' on ' + device.name + '.',
        });
      }

      const status = online ? 'pending' : 'waiting_online';
      const cmd = await createCommand(db, user, device, {
        text,
        source,
        action: resolved[0].action,
        risk,
        steps: resolved,
        status,
        sent_at: online ? nowIso() : undefined,
        reply: online ? '' : 'Queued until your PC is online.',
      });
      await addLog(db, user, device, 'command', 'info', 'Command queued: ' + text, { action: cmd.action });

      let reply = aiReply || resolved.map((s: any) => s.label).join(' then ') + '.';
      if (!online) {
        reply = 'Your PC is offline. I have queued "' + text + '" — would you like me to wake it?';
      }
      return Response.json({
        ok: true,
        command_id: cmd.id,
        queued_offline: !online,
        can_wake: !online,
        steps: resolved,
        reply,
      });
    }

    return Response.json({ ok: false, error: 'unknown_action' }, { status: 400 });
  } catch (error: any) {
    return Response.json({ ok: false, error: error?.message || 'jarvis api error' }, { status: 500 });
  }
}