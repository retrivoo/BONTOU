import React, { useEffect, useState } from 'react';
import { Loader2, ShieldCheck, Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useCommands, useJarvisDevices } from '@/lib/useJarvis';
import { TONE_TEXT, clockTime, relativeTime } from '@/lib/jarvis';
import CommandFeed from '@/components/jarvis/CommandFeed';
import { Button } from '@/components/ui/button';

const LEVEL_TONE = { info: 'dim', success: 'ok', warn: 'warn', error: 'danger' };

export default function Activity() {
  const { active, loading } = useJarvisDevices();
  const { commands, reload } = useCommands(active?.device_id, 60);
  const [tab, setTab] = useState('commands');
  const [logs, setLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);

  const loadLogs = async () => {
    const rows = await base44.entities.ActivityLog.list('-created_date', 80);
    setLogs(rows || []);
    setLoadingLogs(false);
  };

  useEffect(() => {
    loadLogs();
    const unsubscribe = base44.entities.ActivityLog.subscribe(() => loadLogs());
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const clearHistory = async () => {
    setConfirmClear(false);
    if (tab === 'commands' && active) await base44.entities.Command.deleteMany({ device_id: active.device_id });
    if (tab === 'logs') await base44.entities.ActivityLog.deleteMany({});
    if (tab === 'commands') reload();
    else loadLogs();
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-10 font-mono text-[10px] tracking-[0.2em] text-jarvis-dim">
        <Loader2 className="h-3 w-3 animate-spin" /> LOADING
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-mono text-[13px] tracking-[0.24em] text-jarvis-ink">ACTIVITY</h1>
          <p className="mt-1 text-[11px] text-jarvis-dim">Every command and every security event, exactly as it happened.</p>
        </div>
        {confirmClear ? (
          <div className="flex gap-2">
            <Button onClick={clearHistory} className="rounded-[2px] bg-jarvis-danger font-mono text-[10px] text-jarvis-bg">
              CLEAR
            </Button>
            <Button variant="outline" onClick={() => setConfirmClear(false)} className="rounded-[2px] border-jarvis-line font-mono text-[10px]">
              KEEP
            </Button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-jarvis-dim hover:text-jarvis-danger"
          >
            <Trash2 className="h-3 w-3" /> CLEAR
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {[
          { key: 'commands', label: 'COMMANDS' },
          { key: 'logs', label: 'SECURITY LOG' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-[2px] border py-2 font-mono text-[10px] tracking-[0.16em] transition-colors ${
              tab === t.key ? 'border-jarvis-accent/60 text-jarvis-accent' : 'border-jarvis-line text-jarvis-dim hover:text-jarvis-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'commands' ? (
        <section className="hud-panel overflow-hidden">
          <div className="border-b border-jarvis-line px-4 py-2">
            <span className="hud-label">{active?.name || 'Device'} history</span>
          </div>
          <div className="px-3">
            <CommandFeed commands={commands} loading={false} emptyLabel="No commands recorded for this device." />
          </div>
        </section>
      ) : (
        <section className="hud-panel overflow-hidden">
          <div className="flex items-center gap-2 border-b border-jarvis-line px-4 py-2">
            <ShieldCheck className="h-3.5 w-3.5 text-jarvis-dim" />
            <span className="hud-label">Security and device log</span>
          </div>
          {loadingLogs ? (
            <div className="flex items-center gap-2 px-4 py-4 font-mono text-[10px] tracking-[0.16em] text-jarvis-dim">
              <Loader2 className="h-3 w-3 animate-spin" /> LOADING
            </div>
          ) : logs.length === 0 ? (
            <p className="px-4 py-5 text-[12px] text-jarvis-dim">Nothing logged yet.</p>
          ) : (
            <ul className="divide-y divide-jarvis-line/70">
              {logs.map((log) => (
                <li key={log.id} className="px-4 py-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[12px] leading-relaxed text-jarvis-ink/90">{log.message}</p>
                    <span className={`shrink-0 font-mono text-[9px] tracking-[0.14em] ${TONE_TEXT[LEVEL_TONE[log.level] || 'dim']}`}>
                      {(log.category || 'system').toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[9px] text-jarvis-dim">
                    {clockTime(log.created_date)} · {relativeTime(log.created_date)}
                    {log.device_name ? ' · ' + log.device_name : ''}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}