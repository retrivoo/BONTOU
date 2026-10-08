import React from 'react';
import { AlertTriangle, Loader2, Power, PowerOff, RotateCw, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { STATUS_META, TONE_DOT, TONE_TEXT, WAKE_TIMEOUT_MS, liveStatus, relativeTime, secondsAgo } from '@/lib/jarvis';

export default function StatusPanel({ device, onWake, onQuick, busy, elapsed, timedOut, wakeReason }) {
  const status = liveStatus(device);
  const meta = STATUS_META[status] || STATUS_META.unknown;
  const waking = status === 'waking';
  const seconds = elapsed ?? secondsAgo(device?.last_wake_at) ?? 0;
  const progress = Math.min(100, Math.round((seconds * 1000 / WAKE_TIMEOUT_MS) * 100));

  return (
    <section className="hud-panel overflow-hidden">
      <div className="flex items-center justify-between border-b border-jarvis-line px-4 py-2">
        <span className="hud-label">System status</span>
        <span className="font-mono text-[10px] tracking-[0.14em] text-jarvis-dim">
          {device?.hostname || device?.name || '—'}
        </span>
      </div>

      <div className="relative px-4 py-5">
        {waking && (
          <div className="absolute inset-x-0 top-0 h-px overflow-hidden">
            <div className="h-px bg-jarvis-accent/60 transition-all duration-1000" style={{ width: progress + '%' }} />
          </div>
        )}

        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className={`h-2 w-2 shrink-0 rounded-full ${TONE_DOT[meta.tone]} ${waking ? 'animate-pulse' : ''}`} />
              <h2 className={`font-mono text-[17px] tracking-[0.2em] ${TONE_TEXT[meta.tone]}`}>{meta.label}</h2>
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-jarvis-dim">
              {waking
                ? timedOut
                  ? 'Your PC didn\u2019t respond to the wake request.'
                  : 'Waiting for Windows…'
                : meta.line}
            </p>
            {device && (
              <p className="mt-2 font-mono text-[10px] tracking-[0.12em] text-jarvis-dim/80">
                {device.name}
                {device.os_version ? ' · ' + device.os_version : ''}
                {device.last_seen ? ' · seen ' + relativeTime(device.last_seen) : ''}
              </p>
            )}
          </div>

          {device?.role === 'relay' ? (
            <span className="mt-1 shrink-0 font-mono text-[10px] tracking-[0.14em] text-jarvis-dim">RELAY</span>
          ) : null}
        </div>

        {waking && !timedOut && (
          <div className="mt-4 flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-jarvis-warn">
            <Loader2 className="h-3 w-3 animate-spin" />
            ELAPSED {String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}
          </div>
        )}

        {wakeReason && !waking && (
          <div className="mt-4 flex items-start gap-2 border border-jarvis-warn/30 bg-jarvis-warn/5 px-3 py-2">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-jarvis-warn" />
            <p className="text-[12px] leading-relaxed text-jarvis-warn/90">{wakeReason}</p>
          </div>
        )}

        <div className="mt-5 grid grid-cols-4 gap-2">
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => onQuick('wake_pc')}
            className="h-11 flex-col gap-1 rounded-[2px] border-jarvis-line bg-jarvis-raise/40 font-mono text-[9px] tracking-[0.14em] hover:border-jarvis-accent/50 hover:text-jarvis-accent"
          >
            <Power className="h-3.5 w-3.5" />
            WAKE
          </Button>
          <Button
            variant="outline"
            disabled={busy || status !== 'online'}
            onClick={() => onQuick('lock_pc')}
            className="h-11 flex-col gap-1 rounded-[2px] border-jarvis-line bg-jarvis-raise/40 font-mono text-[9px] tracking-[0.14em] hover:border-jarvis-accent/50 hover:text-jarvis-accent"
          >
            <Lock className="h-3.5 w-3.5" />
            LOCK
          </Button>
          <Button
            variant="outline"
            disabled={busy || status !== 'online'}
            onClick={() => onQuick('restart')}
            className="h-11 flex-col gap-1 rounded-[2px] border-jarvis-line bg-jarvis-raise/40 font-mono text-[9px] tracking-[0.14em] hover:border-jarvis-warn/50 hover:text-jarvis-warn"
          >
            <RotateCw className="h-3.5 w-3.5" />
            RESTART
          </Button>
          <Button
            variant="outline"
            disabled={busy || status !== 'online'}
            onClick={() => onQuick('shutdown')}
            className="h-11 flex-col gap-1 rounded-[2px] border-jarvis-line bg-jarvis-raise/40 font-mono text-[9px] tracking-[0.14em] hover:border-jarvis-danger/50 hover:text-jarvis-danger"
          >
            <PowerOff className="h-3.5 w-3.5" />
            SHUT DOWN
          </Button>
        </div>
      </div>
    </section>
  );
}