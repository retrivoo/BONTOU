import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Check, Circle, Cpu, Loader2, Router, Server, Terminal } from 'lucide-react';
import { useJarvisDevices } from '@/lib/useJarvis';
import { liveStatus, parseJson } from '@/lib/jarvis';
import ScriptPanel from '@/components/jarvis/ScriptPanel';
import WolGuide from '@/components/jarvis/WolGuide';
import agentSource from '@/assets/jarvis-agent.ps1?raw';
import voiceSource from '@/assets/jarvis-voice.ps1?raw';
import launcherSource from '@/assets/JARVIS-Voice.bat?raw';
import { Button } from '@/components/ui/button';

function Step({ index, title, children }) {
  return (
    <section className="hud-panel overflow-hidden">
      <div className="flex items-center gap-3 border-b border-jarvis-line px-4 py-2.5">
        <span className="grid h-5 w-5 place-items-center rounded-[2px] border border-jarvis-accent/50 font-mono text-[10px] text-jarvis-accent">
          {index}
        </span>
        <span className="font-mono text-[11px] tracking-[0.18em] text-jarvis-ink">{title}</span>
      </div>
      <div className="space-y-3 px-4 py-4">{children}</div>
    </section>
  );
}

function Diagnostic({ ok, warn, label, detail }) {
  const Icon = ok ? Check : warn ? AlertTriangle : Circle;
  const tone = ok ? 'text-jarvis-ok' : warn ? 'text-jarvis-warn' : 'text-jarvis-dim';
  return (
    <div className="flex items-start gap-2.5 px-4 py-2.5">
      <Icon className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${tone}`} />
      <div className="min-w-0">
        <p className="text-[12px] text-jarvis-ink">{label}</p>
        {detail && <p className="mt-0.5 text-[11px] leading-relaxed text-jarvis-dim">{detail}</p>}
      </div>
    </div>
  );
}

export default function Setup() {
  const { pcs, relays, active, loading } = useJarvisDevices();
  const [tab, setTab] = useState('install');
  const status = liveStatus(active);
  const adapters = parseJson(active?.adapters_json, []);
  const adapterList = Array.isArray(adapters) ? adapters : [];
  const ethernet = adapterList.find((a) => String(a.media || '').toLowerCase().includes('802.3'));
  const relayOnline = relays.some((r) => liveStatus(r) === 'online');

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-10 font-mono text-[10px] tracking-[0.2em] text-jarvis-dim">
        <Loader2 className="h-3 w-3 animate-spin" /> LOADING
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-mono text-[13px] tracking-[0.24em] text-jarvis-ink">SETUP</h1>
        <p className="mt-1 text-[11px] leading-relaxed text-jarvis-dim">
          Four steps from nothing to “Jarvis, wake my PC”. Each one ends with a real check, not a promise.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { key: 'install', label: 'INSTALL' },
          { key: 'wake', label: 'WAKE-ON-LAN' },
          { key: 'check', label: 'DIAGNOSTICS' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-[2px] border py-2 font-mono text-[10px] tracking-[0.14em] transition-colors ${
              tab === t.key ? 'border-jarvis-accent/60 text-jarvis-accent' : 'border-jarvis-line text-jarvis-dim hover:text-jarvis-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'install' && (
        <>
          <Step index="1" title="PUBLISH THE APP FIRST">
            <p className="text-[12px] leading-relaxed text-jarvis-dim">
              The PC agent has to reach this server from the internet, so the app must be published and opened at its public
              address before you download the agent — otherwise the script would point at a private preview address.
            </p>
          </Step>

          <Step index="2" title="DOWNLOAD THE AGENT">
            <ScriptPanel
              source={agentSource}
              filename="jarvis-agent.ps1"
              label="Windows agent"
              description="A single PowerShell script. It opens one outbound HTTPS connection, shows a tray icon, and executes only the approved JARVIS actions. No installer, no inbound ports, no admin rights required."
              hint="Save it next to your Downloads folder. Right-click → Run with PowerShell works, or use the command below."
            />
          </Step>

          <Step index="3" title="PAIR THE PC">
            <p className="text-[12px] leading-relaxed text-jarvis-dim">
              Create a pairing code in Devices, then run the agent with that code:
            </p>
            <pre className="overflow-x-auto whitespace-pre-wrap break-all border border-jarvis-line bg-jarvis-bg px-3 py-2 font-mono text-[10px] leading-relaxed text-jarvis-ink/90">
{`powershell -ExecutionPolicy Bypass -File .\\jarvis-agent.ps1 -PairingCode YOURCODE
# keep it running at every logon:
powershell -ExecutionPolicy Bypass -File .\\jarvis-agent.ps1 -PairingCode YOURCODE -Install`}
            </pre>
            <Link to="/devices" className="inline-block rounded-[2px] bg-jarvis-accent px-3 py-2 font-mono text-[10px] tracking-[0.16em] text-jarvis-bg">
              OPEN DEVICES
            </Link>
          </Step>

          <Step index="4" title="VOICE, HANDS-FREE">
            <p className="text-[12px] leading-relaxed text-jarvis-dim">
              <span className="font-mono text-[10px] tracking-[0.14em] text-jarvis-accent">ON THE PC · </span>
              say “Hey JARVIS”, then “open Discord”. It listens on the PC microphone, answers out loud, and every command
              goes through the same approval rules as the app.
            </p>
            <ScriptPanel
              source={voiceSource}
              filename="jarvis-voice.ps1"
              label="Voice companion"
              description="Uses the Windows microphone and the built-in Windows voice. Nothing listens until you start it."
              hint="Keep it in the same folder as jarvis-agent.ps1."
            />
            <ScriptPanel
              source={launcherSource}
              filename="JARVIS-Voice.bat"
              label="Double-click launcher"
              description="Double-click this to start voice mode — no command line. Windows cannot turn a script into a signed .exe without a paid code-signing tool, so this launcher is the double-clickable equivalent."
              hint="Both files must sit in the same folder."
            />
            <p className="text-[11px] leading-relaxed text-jarvis-dim">
              Run the agent once so this PC is paired, then double-click <span className="font-mono text-jarvis-ink">JARVIS-Voice.bat</span>.
              Say “stop listening” or close the window to stop.
            </p>
            <p className="text-[12px] leading-relaxed text-jarvis-dim">
              <span className="font-mono text-[10px] tracking-[0.14em] text-jarvis-accent">ON YOUR PHONE · </span>
              open this app, add it to your home screen, and switch on <span className="font-mono text-jarvis-ink">HANDS-FREE</span> in
              the Console. The phone then listens for “Hey JARVIS” too. Chrome on Android is the reliable one.
            </p>
          </Step>

          <Step index="5" title="ADD WHAT JARVIS MAY OPEN">
            <p className="text-[12px] leading-relaxed text-jarvis-dim">
              Register the games, apps, folders and sites you want to control. After that “open valorant”, “open downloads”
              and “open youtube” all resolve to real, approved targets.
            </p>
            <Link to="/library" className="inline-block rounded-[2px] border border-jarvis-line px-3 py-2 font-mono text-[10px] tracking-[0.16em] text-jarvis-ink">
              OPEN LIBRARY
            </Link>
          </Step>
        </>
      )}

      {tab === 'wake' && (
        <>
          <WolGuide device={active} />
          <Step index="6" title="PAIR THE RELAY">
            <p className="text-[12px] leading-relaxed text-jarvis-dim">
              On the always-on device, download the same script (Setup → Install) and run it with the relay flag so the app
              recognises it as a home relay rather than a PC to control:
            </p>
            <pre className="overflow-x-auto whitespace-pre-wrap break-all border border-jarvis-line bg-jarvis-bg px-3 py-2 font-mono text-[10px] leading-relaxed text-jarvis-ink/90">
{`powershell -ExecutionPolicy Bypass -File .\\jarvis-agent.ps1 -Relay -PairingCode YOURCODE -Install`}
            </pre>
            <div className="flex items-center gap-2 border-t border-jarvis-line pt-3 font-mono text-[10px] tracking-[0.14em]">
              <Router className={`h-3.5 w-3.5 ${relayOnline ? 'text-jarvis-ok' : 'text-jarvis-dim'}`} />
              {relayOnline ? <span className="text-jarvis-ok">{relays.filter((r) => liveStatus(r) === 'online').length} RELAY ONLINE</span> : <span className="text-jarvis-dim">NO RELAY ONLINE YET</span>}
            </div>
          </Step>
        </>
      )}

      {tab === 'check' && (
        <>
          <section className="hud-panel overflow-hidden">
            <div className="border-b border-jarvis-line px-4 py-2">
              <span className="hud-label">Live diagnostics</span>
            </div>
            {!active ? (
              <p className="px-4 py-5 text-[12px] text-jarvis-dim">No device paired yet.</p>
            ) : (
              <div className="divide-y divide-jarvis-line/70">
                <Diagnostic
                  ok={status === 'online'}
                  warn={status === 'waking' || status === 'restarting'}
                  label={status === 'online' ? 'Agent connected' : 'Agent not connected'}
                  detail={status === 'online' ? `${active.name} is reporting real time from ${active.hostname || 'your PC'}.` : 'Start the agent on the PC (or wake it if it is off).'}
                />
                <Diagnostic
                  ok={Boolean(active.mac_address)}
                  label={active.mac_address ? 'MAC address known' : 'MAC address not reported yet'}
                  detail={active.mac_address ? `${active.mac_address} — the wake packet is addressed to this card.` : 'The agent reports this on its first heartbeat.'}
                />
                <Diagnostic
                  ok={active.wol_ready}
                  warn={!active.wol_ready}
                  label={active.wol_ready ? 'Wake-on-LAN armed in Windows' : 'Wake-on-LAN not detected in Windows'}
                  detail={active.wol_ready ? 'Windows lists a wake-capable network adapter.' : 'Follow the Wake-on-LAN tab: BIOS + adapter power settings + fast startup.'}
                />
                <Diagnostic
                  ok={Boolean(ethernet)}
                  warn={!ethernet}
                  label={ethernet ? 'Ethernet adapter present' : 'Wi-Fi only'}
                  detail={ethernet ? `${ethernet.description} · ${ethernet.speed || ''}` : 'Wake from fully off is far more reliable over a cable.'}
                />
                <Diagnostic
                  ok={relayOnline}
                  warn={!relayOnline}
                  label={relayOnline ? 'Home relay online' : 'No home relay online'}
                  detail={relayOnline ? 'A wake request from your phone can reach your network right now.' : 'Wake from fully off needs a relay device inside your network.'}
                />
                <Diagnostic
                  ok={relays.length > 0 && pcs.length > 0}
                  label="Both roles paired"
                  detail={`${pcs.length} PC${pcs.length === 1 ? '' : 's'} · ${relays.length} relay${relays.length === 1 ? '' : 's'}`}
                />
              </div>
            )}
          </section>

          <section className="hud-panel overflow-hidden">
            <div className="border-b border-jarvis-line px-4 py-2">
              <span className="hud-label">Agent commands</span>
            </div>
            <div className="space-y-2 px-4 py-4">
              {[
                { cmd: '.\\jarvis-agent.ps1 -ShowStatus', note: 'Report the current link, adapter and WoL state.' },
                { cmd: '.\\jarvis-agent.ps1 -NoTray', note: 'Run in the console with visible logging.' },
                { cmd: '.\\jarvis-agent.ps1 -Install', note: 'Start automatically at every logon.' },
                { cmd: '.\\jarvis-agent.ps1 -Uninstall', note: 'Remove autostart and local pairing data.' },
              ].map((row) => (
                <div key={row.cmd} className="flex items-start gap-2.5">
                  <Terminal className="mt-0.5 h-3.5 w-3.5 shrink-0 text-jarvis-dim" />
                  <div>
                    <p className="font-mono text-[11px] text-jarvis-ink">{row.cmd}</p>
                    <p className="mt-0.5 text-[11px] text-jarvis-dim">{row.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="hud-panel overflow-hidden">
            <div className="border-b border-jarvis-line px-4 py-2">
              <span className="hud-label">Security model</span>
            </div>
            <div className="space-y-2.5 px-4 py-4 text-[12px] leading-relaxed text-jarvis-dim">
              <p className="flex gap-2.5"><Cpu className="mt-0.5 h-3.5 w-3.5 shrink-0 text-jarvis-accent" /> The AI never produces a shell command. It can only output actions from a fixed catalog, which the server validates before anything is queued.</p>
              <p className="flex gap-2.5"><Server className="mt-0.5 h-3.5 w-3.5 shrink-0 text-jarvis-accent" /> The PC keeps an outbound connection only — no ports are opened to the internet, and each device has its own revocable token.</p>
              <p className="flex gap-2.5"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-jarvis-warn" /> Shutdown, restart and sleep always require an explicit confirmation in the app; the agent re-checks the action list before running anything.</p>
            </div>
          </section>
        </>
      )}
    </div>
  );
}