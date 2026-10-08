import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Loader2 } from 'lucide-react';
import { parseInstalledApps } from '@/lib/jarvis';

const OPEN_KEY = 'jarvis.quickOpen';

/**
 * What the agent really found on the PC, offered as one-tap commands.
 * Collapsible so it can be maximized when browsing or minimized to a single row.
 */
export default function InstalledQuickCommands({ apps, onLaunch, disabled, busy }) {
  const installed = useMemo(() => parseInstalledApps(apps), [apps]);
  const [open, setOpen] = useState(() => localStorage.getItem(OPEN_KEY) !== '0');
  const [query, setQuery] = useState('');

  const toggle = () => {
    const next = !open;
    setOpen(next);
    localStorage.setItem(OPEN_KEY, next ? '1' : '0');
  };

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? installed.filter((a) => a.name.toLowerCase().includes(q)) : installed;
    return list.slice(0, 150);
  }, [installed, query]);

  const Chevron = open ? ChevronDown : ChevronRight;

  return (
    <section className="hud-panel overflow-hidden">
      <button
        type="button"
        onClick={toggle}
        className="flex w-full items-center gap-2 px-4 py-2 text-left"
        aria-expanded={open}
      >
        <Chevron className="h-3.5 w-3.5 shrink-0 text-jarvis-accent" />
        <span className="hud-label">Quick commands</span>
        <span className="font-mono text-[10px] text-jarvis-dim">
          {installed.length ? INSTALLED(installed.length) : 'waiting for the first scan'}
        </span>
        <span className="ml-auto font-mono text-[9px] tracking-[0.16em] text-jarvis-dim/70">
          {open ? 'MINIMIZE' : 'MAXIMIZE'}
        </span>
      </button>

      {open && (
        <div className="space-y-2 border-t border-jarvis-line px-4 py-3">
          {installed.length === 0 ? (
            <p className="text-[11px] leading-relaxed text-jarvis-dim">
              Your PC has not reported its installed apps yet. They appear here as one-tap commands the moment the
              agent sends its first diagnostic.
            </p>
          ) : (
            <>
              {installed.length > 12 && (
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter installed apps…"
                  className="w-full rounded-[2px] border border-jarvis-line bg-jarvis-raise/60 px-2 py-1.5 font-mono text-[11px] text-jarvis-ink placeholder:text-jarvis-dim/60 focus:border-jarvis-accent/50 focus:outline-none"
                />
              )}
              <div className="flex max-h-56 flex-wrap gap-1.5 overflow-y-auto pr-1">
                {shown.map((app) => (
                  <button
                    key={app.name}
                    type="button"
                    disabled={disabled || busy}
                    onClick={() => onLaunch(app)}
                    title={app.path || app.name}
                    className="rounded-[2px] border border-jarvis-line px-2 py-1 font-mono text-[10px] text-jarvis-dim transition-colors hover:border-jarvis-accent/50 hover:text-jarvis-accent disabled:opacity-40"
                  >
                    OPEN {app.name.toUpperCase()}
                  </button>
                ))}
                {!shown.length && <p className="font-mono text-[10px] text-jarvis-dim">Nothing matches that filter.</p>}
              </div>
              {busy && <p className="font-mono text-[9px] tracking-[0.16em] text-jarvis-accent">SENDING…</p>}
            </>
          )}
        </div>
      )}
    </section>
  );
}

function INSTALLED(count) {
  return count + (count === 1 ? ' app found' : ' apps found');
}