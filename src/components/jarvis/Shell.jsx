import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Activity, Cpu, LayoutGrid, Settings2, Terminal, Wifi, WifiOff, Loader2 } from 'lucide-react';
import { useJarvisDevices } from '@/lib/useJarvis';
import { STATUS_META, TONE_DOT, TONE_TEXT, liveStatus } from '@/lib/jarvis';
import AccountMenu from '@/components/jarvis/AccountMenu';

const NAV = [
  { to: '/', label: 'Console', icon: Terminal, end: true },
  { to: '/devices', label: 'Devices', icon: Cpu },
  { to: '/library', label: 'Library', icon: LayoutGrid },
  { to: '/activity', label: 'Activity', icon: Activity },
  { to: '/setup', label: 'Setup', icon: Settings2 },
];

function StatusGlyph({ status }) {
  if (status === 'online') return <Wifi className="h-3 w-3" />;
  if (status === 'waking' || status === 'restarting' || status === 'connecting') return <Loader2 className="h-3 w-3 animate-spin" />;
  return <WifiOff className="h-3 w-3" />;
}

export default function Shell() {
  const { active } = useJarvisDevices();
  const status = liveStatus(active);
  const meta = STATUS_META[status] || STATUS_META.unknown;

  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none absolute inset-0 hud-grid opacity-60" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-xl flex-col">
        <header className="sticky top-0 z-30 border-b border-jarvis-line/80 bg-jarvis-bg/85 backdrop-blur">
          <div className="flex items-center justify-between px-4 py-3">
            <Link to="/" className="flex items-baseline gap-2">
              <span className="font-mono text-[15px] font-medium tracking-[0.34em] text-jarvis-ink">JARVIS</span>
              <span className="hidden font-mono text-[9px] tracking-[0.2em] text-jarvis-dim sm:inline">v1.0</span>
            </Link>
            <div className="flex items-center gap-2">
              <Link to="/devices" className="flex items-center gap-2 rounded-[2px] border border-jarvis-line px-2.5 py-1.5 hover:border-jarvis-accent/40">
                <span className={`flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] ${TONE_TEXT[meta.tone]}`}>
                  <StatusGlyph status={status} />
                  {meta.label}
                </span>
                {active && <span className="max-w-[7rem] truncate text-[11px] text-jarvis-dim">{active.name}</span>}
              </Link>
              <AccountMenu />
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 pb-28 pt-4">
          <Outlet />
        </main>

        <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-jarvis-line/80 bg-jarvis-bg/95 backdrop-blur">
          <div className="mx-auto flex max-w-xl items-stretch">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex flex-1 flex-col items-center gap-1 py-3 transition-colors ${
                    isActive ? 'text-jarvis-accent' : 'text-jarvis-dim hover:text-jarvis-ink'
                  }`
                }
              >
                <item.icon className="h-4 w-4" />
                <span className="font-mono text-[9px] uppercase tracking-[0.18em]">{item.label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}