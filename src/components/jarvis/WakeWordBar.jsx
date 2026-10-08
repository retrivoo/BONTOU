import React from 'react';
import { Ear, EarOff } from 'lucide-react';

/** Hands-free switch: "Hey JARVIS" is all you say before the command. */
export default function WakeWordBar({ supported, enabled, listening, error, onToggle, disabled }) {
  if (!supported) return null;

  return (
    <div className="hud-panel px-4 py-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggle}
          disabled={disabled}
          aria-pressed={enabled}
          className={`flex items-center gap-2 rounded-[2px] border px-2.5 py-1.5 font-mono text-[10px] tracking-[0.14em] transition-colors disabled:opacity-40 ${
            enabled ? 'border-jarvis-accent bg-jarvis-accent/15 text-jarvis-accent' : 'border-jarvis-line text-jarvis-dim hover:text-jarvis-ink'
          }`}
        >
          {enabled ? <Ear className="h-3.5 w-3.5" /> : <EarOff className="h-3.5 w-3.5" />}
          {enabled ? 'HANDS-FREE ON' : 'HANDS-FREE OFF'}
        </button>
        <p className="min-w-0 flex-1 text-[11px] leading-snug text-jarvis-dim">
          {enabled
            ? listening
              ? 'Listening — say “Hey JARVIS, open Discord”.'
              : 'Waiting for the microphone…'
            : 'Turn this on to control your PC without touching your phone.'}
        </p>
      </div>
      {error && <p className="mt-2 text-[11px] text-jarvis-warn">{error}</p>}
    </div>
  );
}