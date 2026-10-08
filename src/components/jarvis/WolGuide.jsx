import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

function Block({ title, children, open: initial = false }) {
  const [open, setOpen] = useState(initial);
  return (
    <div className="border border-jarvis-line/80 bg-jarvis-bg/40">
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-center justify-between px-3 py-2.5 text-left">
        <span className="font-mono text-[10px] tracking-[0.16em] text-jarvis-ink">{title}</span>
        <ChevronDown className={`h-3.5 w-3.5 text-jarvis-dim transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="space-y-2 border-t border-jarvis-line/80 px-3 py-3 text-[12px] leading-relaxed text-jarvis-dim">{children}</div>}
    </div>
  );
}

export default function WolGuide({ device }) {
  const notes = device?.wol_notes || '';

  return (
    <div className="space-y-2">
      <p className="text-[12px] leading-relaxed text-jarvis-dim">
        A PC that is fully off has no operating system running, so nothing on it can receive a command. Wake-on-LAN works
        because the network card stays powered and listens for one specific “magic packet” on your local network. That
        packet has to be sent from <span className="text-jarvis-ink">inside your home network</span> — a cloud server cannot
        reach your LAN, and a browser cannot send raw network packets. That is why JARVIS sends the wake request to an
        always-on device at home running the relay.
      </p>

      <Block title="1 · BIOS / UEFI" open>
        <p>Restart into BIOS/UEFI setup and enable:</p>
        <ul className="list-disc space-y-1 pl-4">
          <li>“Wake on LAN” / “Power On By PCI-E” / “Resume by LAN”</li>
          <li>“ErP” or “Deep Sleep” → <span className="text-jarvis-ink">Disabled</span> (ErP cuts power to the network card and blocks wake)</li>
        </ul>
      </Block>

      <Block title="2 · Windows network adapter">
        <p>Device Manager → your network adapter → Power Management → tick “Allow this device to wake the computer” and “Only allow a magic packet to wake the computer”.</p>
        <p>Then in an admin PowerShell:</p>
        <pre className="overflow-x-auto border border-jarvis-line bg-jarvis-bg px-2 py-1.5 font-mono text-[10px] text-jarvis-ink/90">
{`powercfg /devicequery wake_armed
powercfg /deviceenablewake "Intel(R) Ethernet Connection"`}
        </pre>
        <p>Your adapter name is whichever one appears in the JARVIS device details.</p>
      </Block>

      <Block title="3 · Turn off Fast Startup">
        <p>
          With Fast Startup enabled, a “shutdown” leaves Windows half-hibernated and many network cards ignore the magic
          packet. Turn it off: Control Panel → Power Options → Choose what the power buttons do → untick “Turn on fast
          startup”. (Sleep and hibernate still work fine; wake from sleep is easier than wake from off.)
        </p>
      </Block>

      <Block title="4 · Prefer Ethernet">
        <p>
          Wake-on-LAN over Ethernet is reliable. Over Wi-Fi it depends on the card and driver, and is often unsupported —
          if your PC only has Wi-Fi, check for a “Wake on Magic Packet” option in the adapter’s Advanced tab, and expect it
          to be less dependable than a cable.
        </p>
      </Block>

      <Block title="5 · Run the relay on an always-on device">
        <p>
          The relay is the same agent script, started with <span className="font-mono text-jarvis-ink">-Relay</span>. It must be on a
          Windows device that stays powered and on the <span className="text-jarvis-ink">same local network / subnet</span> as the PC you
          want to wake (a desktop that never sleeps, a mini PC, a home server). It sends the magic packet when your phone asks,
          then reports back whether the packet went out.
        </p>
      </Block>

      {notes && (
        <Block title="Reported by your PC">
          <p className="font-mono text-[10px] leading-relaxed text-jarvis-dim/90">{notes}</p>
        </Block>
      )}
    </div>
  );
}