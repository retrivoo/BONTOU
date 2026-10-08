import React from 'react';
import { AlertTriangle, Check, Loader2, X } from 'lucide-react';
import { COMMAND_STATUS, TONE_DOT, TONE_TEXT, clockTime, parseJson } from '@/lib/jarvis';

function ResultLine({ command }) {
  if (command.status === 'success') {
    const detail = parseJson(command.result_json, null);
    const steps = detail?.steps || detail?.result;
    if (Array.isArray(steps) && steps.length) {
      const text = steps.map((s) => s.detail).filter(Boolean).join(' · ');
      if (text) return <p className="mt-1 text-[11px] text-jarvis-dim">{text}</p>;
    }
    if (typeof detail?.result === 'string') return <p className="mt-1 text-[11px] text-jarvis-dim">{detail.result}</p>;
    if (typeof detail?.answer === 'string') return <p className="mt-1 text-[11px] text-jarvis-dim">{detail.answer}</p>;
    return null;
  }
  if (command.status === 'failed' && command.error) {
    return <p className="mt-1 text-[11px] text-jarvis-danger/90">{command.error}</p>;
  }
  return null;
}

export default function CommandFeed({ commands, loading, onConfirm, emptyLabel }) {
  if (loading) {
    return (
      <div className="flex items-center gap-2 px-1 py-4 font-mono text-[10px] tracking-[0.16em] text-jarvis-dim">
        <Loader2 className="h-3 w-3 animate-spin" /> LOADING
      </div>
    );
  }

  if (!commands.length) {
    return <p className="px-1 py-4 text-[12px] text-jarvis-dim">{emptyLabel || 'No commands yet.'}</p>;
  }

  return (
    <ul className="divide-y divide-jarvis-line/70">
      {commands.map((command) => {
        const meta = COMMAND_STATUS[command.status] || COMMAND_STATUS.pending;
        const Icon = command.status === 'success' ? Check : command.status === 'failed' ? X : command.status === 'executing' || command.status === 'pending' ? Loader2 : AlertTriangle;
        return (
          <li key={command.id} className="px-1 py-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-[13px] text-jarvis-ink">{command.text}</p>
                <div className="mt-1 flex items-center gap-2">
                  <span className={`flex items-center gap-1.5 font-mono text-[9px] tracking-[0.16em] ${TONE_TEXT[meta.tone]}`}>
                    <Icon className={`h-2.5 w-2.5 ${command.status === 'executing' || command.status === 'pending' ? 'animate-spin' : ''}`} />
                    {meta.label}
                  </span>
                  <span className={`h-1 w-1 rounded-full ${TONE_DOT[meta.tone]}`} />
                  <span className="font-mono text-[10px] text-jarvis-dim">{clockTime(command.created_date)}</span>
                </div>
                <ResultLine command={command} />
              </div>
              {command.status === 'awaiting_confirmation' && onConfirm && (
                <button
                  type="button"
                  onClick={() => onConfirm(command)}
                  className="shrink-0 rounded-[2px] border border-jarvis-warn/50 px-2 py-1 font-mono text-[9px] tracking-[0.14em] text-jarvis-warn hover:bg-jarvis-warn/10"
                >
                  REVIEW
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}