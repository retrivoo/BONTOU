import React, { useEffect, useState } from 'react';
import { LogOut, UserRound } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

/** Which account this device is signed in with — the same account on phone and PC. */
export default function AccountMenu() {
  const [me, setMe] = useState(null);

  useEffect(() => {
    let alive = true;
    base44.auth
      .me()
      .then((user) => {
        if (alive) setMe(user);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          title={me?.email || 'Account'}
          className="grid h-7 w-7 shrink-0 place-items-center rounded-[2px] border border-jarvis-line text-jarvis-dim transition-colors hover:border-jarvis-accent/40 hover:text-jarvis-accent"
        >
          <UserRound className="h-3.5 w-3.5" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="rounded-[2px] border-jarvis-line bg-jarvis-panel">
        <DropdownMenuLabel className="font-mono text-[10px] tracking-[0.12em] text-jarvis-dim">
          {me?.email || 'Signed in'}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-jarvis-line" />
        <DropdownMenuItem
          onClick={() => base44.auth.logout('/login')}
          className="font-mono text-[11px] tracking-[0.12em] text-jarvis-dim focus:text-jarvis-ink"
        >
          <LogOut className="mr-2 h-3.5 w-3.5" /> SIGN OUT
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}