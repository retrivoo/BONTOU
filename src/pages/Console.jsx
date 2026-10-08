import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Check, Cpu, Loader2, Sparkles } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useCommands, useJarvisDevices } from '@/lib/useJarvis';
import { DANGER_COPY, WAKE_TIMEOUT_MS, liveStatus, stepSummary } from '@/lib/jarvis';
import StatusPanel from '@/components/jarvis/StatusPanel';
import CommandBar from '@/components/jarvis/CommandBar';
import CommandFeed from '@/components/jarvis/CommandFeed';
import TelemetryPanel from '@/components/jarvis/TelemetryPanel';
import ConfirmDialog from '@/components/jarvis/ConfirmDialog';
import InstalledQuickCommands from '@/components/jarvis/InstalledQuickCommands';
import WakeWordBar from '@/components/jarvis/WakeWordBar';
import { useWakeWord } from '@/lib/useWakeWord';

function speak(text) {
  try {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.03;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  } catch {
    /* speech is a nicety, never a requirement */
  }
}

function dangerCopyFromSteps(steps) {
  const risky = (steps || []).find((s) => DANGER_COPY[s.action]);
  if (risky) return DANGER_COPY[risky.action];
  return { title: 'CONFIRM ACTION', body: 'Run this on your PC?', confirm: 'CONFIRM' };
}

export default function Console() {
  const { active, loading, devices } = useJarvisDevices();
  const { commands, reload: reloadCommands } = useCommands(active?.device_id, 12);
  const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [resumable, setResumable] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [timedOut, setTimedOut] = useState(false);
  const [wakeReason, setWakeReason] = useState('');
  const [speakReplies, setSpeakReplies] = useState(() => localStorage.getItem('jarvis.speak') === '1');
  const timeoutGuard = useRef('');

  const status = liveStatus(active);
  const waking = status === 'waking';

  useEffect(() => {
    if (!waking) {
      setElapsed(0);
      return;
    }
    const started = active?.last_wake_at ? new Date(active.last_wake_at).getTime() : Date.now();
    const tick = () => setElapsed(Math.max(0, Math.round((Date.now() - started) / 1000)));
    tick();
    const handle = setInterval(tick, 1000);
    return () => clearInterval(handle);
  }, [waking, active?.last_wake_at]);

  // Honest wake timeout: the wake is only a success when the agent really reconnects.
  useEffect(() => {
    if (!waking || !active) return;
    const started = active.last_wake_at ? new Date(active.last_wake_at).getTime() : Date.now();
    const key = String(started);
    if (timeoutGuard.current === key) return;
    const remaining = WAKE_TIMEOUT_MS - (Date.now() - started);
    const handle = setTimeout(async () => {
      timeoutGuard.current = key;
      setTimedOut(true);
      try {
        const res = await base44.functions.invoke('jarvisApi', { action: 'wake_timeout', device_id: active.device_id });
        setReply(res.data?.reply || '');
      } catch {
        /* the console already stopped pretending it is waking */
      }
      reloadCommands();
    }, Math.max(0, remaining));
    return () => clearTimeout(handle);
  }, [waking, active, reloadCommands]);

  useEffect(() => {
    if (!waking) setTimedOut(false);
  }, [waking]);

  const toggleSpeak = () => {
    const next = !speakReplies;
    setSpeakReplies(next);
    localStorage.setItem('jarvis.speak', next ? '1' : '0');
    if (!next) window.speechSynthesis?.cancel();
  };

  const send = useCallback(
    async (text, source) => {
      if (!active) return;
      setBusy(true);
      setError('');
      setReply('');
      setResumable(null);
      try {
        const res = await base44.functions.invoke('jarvisApi', {
          action: 'submit',
          device_id: active.device_id,
          text,
          source: source === 'voice' ? 'voice' : 'text',
        });
        const data = res.data || {};
        if (data.reply) {
          setReply(data.reply);
          if (speakReplies && data.understood !== false) speak(data.reply);
        }
        if (data.requires_confirmation) {
          setConfirm({ command_id: data.command_id, ...dangerCopyFromSteps(data.steps) });
        }
        if (data.can_wake || data.queued_offline) {
          setResumable({ command_id: data.command_id });
        }
        if (data.relay_count === 0 && data.reason && data.reason !== 'no_relay') setWakeReason(data.reply || '');
        reloadCommands();
      } catch (e) {
        setError('JARVIS could not reach the server. Check your connection and try again.');
      } finally {
        setBusy(false);
      }
    },
    [active, reloadCommands, speakReplies]
  );

  // Hands-free: "Hey JARVIS" from this device's own microphone.
  const voice = useWakeWord({ onCommand: (text) => send(text, 'voice') });

  const wake = useCallback(
    async (resumeCommandId) => {
      if (!active) return;
      setBusy(true);
      setError('');
      setWakeReason('');
      setTimedOut(false);
      try {
        const res = await base44.functions.invoke('jarvisApi', {
          action: 'wake',
          device_id: active.device_id,
          resume_command_id: resumeCommandId || undefined,
        });
        const data = res.data || {};
        setReply(data.reply || '');
        if (data.relay_count === 0) setWakeReason(data.reply || 'The wake packet could not be sent.');
        else if (speakReplies) speak('Waking your PC.');
        setResumable(null);
        reloadCommands();
      } catch {
        setError('Could not send the wake request.');
      } finally {
        setBusy(false);
      }
    },
    [active, reloadCommands, speakReplies]
  );

  const quick = useCallback(
    async (action, value, target) => {
      if (!active) return;
      if (action === 'wake_pc') {
        wake();
        return;
      }
      setBusy(true);
      setError('');
      try {
        const res = await base44.functions.invoke('jarvisApi', {
          action: 'quick',
          device_id: active.device_id,
          action_name: action,
          target: target || undefined,
          value,
        });
        const data = res.data || {};
        if (data.requires_confirmation) setConfirm({ command_id: data.command_id, ...dangerCopyFromSteps(data.steps) });
        if (data.reply) setReply(data.reply);
        reloadCommands();
      } catch {
        setError('Could not send that command.');
      } finally {
        setBusy(false);
      }
    },
    [active, reloadCommands, wake]
  );

  const launchApp = useCallback((app) => quick('launch_application', null, app?.name), [quick]);

  const confirmNow = async () => {
    const target = confirm;
    setConfirm(null);
    if (!target) return;
    setBusy(true);
    try {
      await base44.functions.invoke('jarvisApi', { action: 'confirm', command_id: target.command_id });
      setReply('Confirmed — sending it to your PC now.');
      reloadCommands();
    } catch {
      setError('The confirmation could not be sent.');
    } finally {
      setBusy(false);
    }
  };

  const cancelNow = async () => {
    const target = confirm;
    setConfirm(null);
    if (!target) return;
    try {
      await base44.functions.invoke('jarvisApi', { action: 'cancel', command_id: target.command_id });
      setReply('Cancelled.');
      reloadCommands();
    } catch {
      /* nothing was executed */
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-10 font-mono text-[10px] tracking-[0.2em] text-jarvis-dim">
        <Loader2 className="h-3 w-3 animate-spin" /> CONNECTING
      </div>
    );
  }

  if (!devices.length) {
    return (
      <div className="hud-panel px-4 py-6">
        <Cpu className="h-5 w-5 text-jarvis-accent" />
        <h2 className="mt-3 font-mono text-[13px] tracking-[0.2em] text-jarvis-ink">NO DEVICE PAIRED YET</h2>
        <p className="mt-2 text-[12px] leading-relaxed text-jarvis-dim">
          Create a pairing code, run the JARVIS agent on your Windows PC, and this console lights up with its real status.
        </p>
        <Link
          to="/devices"
          className="mt-4 inline-block rounded-[2px] bg-jarvis-accent px-3 py-2 font-mono text-[10px] tracking-[0.18em] text-jarvis-bg"
        >
          ADD A DEVICE
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <StatusPanel
        device={active}
        onWake={wake}
        onQuick={quick}
        busy={busy}
        elapsed={elapsed}
        timedOut={timedOut}
        wakeReason={wakeReason}
      />

      <CommandBar
        onSubmit={send}
        busy={busy}
        disabled={!active || active.role === 'relay'}
        micDisabled={voice.enabled}
        speakReplies={speakReplies}
        onToggleSpeak={toggleSpeak}
      />

      <WakeWordBar
        supported={voice.supported}
        enabled={voice.enabled}
        listening={voice.listening}
        error={voice.error}
        disabled={!active || active.role === 'relay'}
        onToggle={voice.toggle}
      />

      <InstalledQuickCommands
        apps={active?.installed_apps}
        disabled={!active || active.role === 'relay'}
        busy={busy}
        onLaunch={launchApp}
      />

      {reply && (
        <div className="hud-panel px-4 py-3">
          <div className="flex items-start gap-2">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-jarvis-accent" />
            <p className="text-[13px] leading-relaxed text-jarvis-ink/95">{reply}</p>
          </div>
          {resumable && (
            <button
              type="button"
              disabled={busy}
              onClick={() => wake(resumable.command_id)}
              className="mt-3 rounded-[2px] border border-jarvis-accent/50 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-jarvis-accent hover:bg-jarvis-accent/10 disabled:opacity-40"
            >
              WAKE PC AND RUN
            </button>
          )}
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 border border-jarvis-danger/30 bg-jarvis-danger/5 px-3 py-2">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-jarvis-danger" />
          <p className="text-[12px] text-jarvis-danger/90">{error}</p>
        </div>
      )}

      {timedOut && waking === false && (
        <div className="flex items-start gap-2 border border-jarvis-warn/30 bg-jarvis-warn/5 px-3 py-2">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-jarvis-warn" />
          <p className="text-[12px] text-jarvis-warn/90">Your PC didn’t respond to the wake request.</p>
        </div>
      )}

      <TelemetryPanel device={active} />

      <section className="hud-panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-jarvis-line px-4 py-2">
          <span className="hud-label">Recent commands</span>
          <Link to="/activity" className="font-mono text-[10px] tracking-[0.14em] text-jarvis-dim hover:text-jarvis-accent">
            ALL
          </Link>
        </div>
        <div className="px-3">
          <CommandFeed
            commands={commands}
            loading={false}
            onConfirm={(command) => setConfirm({ command_id: command.id, ...dangerCopyFromSteps(JSON.parse(command.steps_json || '[]')) })}
            emptyLabel="Nothing yet — say “wake my PC” and it will be executed for real."
          />
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.title}
        body={confirm?.body}
        confirmLabel={confirm?.confirm}
        busy={busy}
        onConfirm={confirmNow}
        onCancel={cancelNow}
      />
    </div>
  );
}