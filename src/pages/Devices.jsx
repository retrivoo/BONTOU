import React, { useEffect, useState } from 'react';
import { Check, Copy, Cpu, Loader2, Power, RefreshCw, Trash2, Wifi, WifiOff, Router } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useJarvisDevices } from '@/lib/useJarvis';
import { STATUS_META, TONE_DOT, TONE_TEXT, liveStatus, parseJson, relativeTime } from '@/lib/jarvis';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

function PairDialog({ open, onClose, onPaired }) {
  const [role, setRole] = useState('pc');
  const [name, setName] = useState('');
  const [pairing, setPairing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const { devices } = useJarvisDevices();

  const created = pairing ? devices.find((d) => d.id === pairing.device_id) : null;
  const paired = created?.paired;

  useEffect(() => {
    if (!open) {
      setPairing(null);
      setName('');
      setCopied(false);
    }
  }, [open]);

  useEffect(() => {
    if (paired && pairing) onPaired?.(created);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paired]);

  const create = async () => {
    setBusy(true);
    try {
      const res = await base44.functions.invoke('jarvisApi', {
        action: 'pairing_code',
        name: name || (role === 'relay' ? 'Home relay' : 'My PC'),
        role,
      });
      setPairing({ code: res.data.code, device_id: res.data.device.id, expires: res.data.expires });
    } catch {
      setPairing(null);
    } finally {
      setBusy(false);
    }
  };

  const command = pairing
    ? 'powershell -ExecutionPolicy Bypass -File .\\jarvis-agent.ps1' + (role === 'relay' ? ' -Relay' : '') + ' -PairingCode ' + pairing.code
    : '';

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent className="max-w-md rounded-[2px] border-jarvis-line bg-jarvis-panel">
        <DialogHeader>
          <DialogTitle className="font-mono text-[12px] tracking-[0.2em] text-jarvis-ink">ADD A DEVICE</DialogTitle>
          <DialogDescription className="text-[12px] text-jarvis-dim">
            Create a one-time code, then run the JARVIS agent on the machine with that code.
          </DialogDescription>
        </DialogHeader>

        {!pairing && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole('pc')}
                className={`rounded-[2px] border px-3 py-3 text-left ${role === 'pc' ? 'border-jarvis-accent bg-jarvis-accent/10' : 'border-jarvis-line'}`}
              >
                <Cpu className={`h-4 w-4 ${role === 'pc' ? 'text-jarvis-accent' : 'text-jarvis-dim'}`} />
                <p className="mt-2 font-mono text-[10px] tracking-[0.14em] text-jarvis-ink">WINDOWS PC</p>
                <p className="mt-1 text-[11px] leading-snug text-jarvis-dim">Launch apps, volume, lock, shutdown.</p>
              </button>
              <button
                type="button"
                onClick={() => setRole('relay')}
                className={`rounded-[2px] border px-3 py-3 text-left ${role === 'relay' ? 'border-jarvis-accent bg-jarvis-accent/10' : 'border-jarvis-line'}`}
              >
                <Router className={`h-4 w-4 ${role === 'relay' ? 'text-jarvis-accent' : 'text-jarvis-dim'}`} />
                <p className="mt-2 font-mono text-[10px] tracking-[0.14em] text-jarvis-ink">HOME RELAY</p>
                <p className="mt-1 text-[11px] leading-snug text-jarvis-dim">Always-on device that sends wake packets.</p>
              </button>
            </div>
            <div className="space-y-2">
              <Label className="hud-label">Device name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={role === 'relay' ? 'Hallway mini PC' : "Rayen's Gaming PC"}
                className="rounded-[2px] border-jarvis-line bg-jarvis-raise/60 font-mono text-[12px]"
              />
            </div>
            <Button onClick={create} disabled={busy} className="w-full rounded-[2px] bg-jarvis-accent font-mono text-[10px] tracking-[0.16em] text-jarvis-bg">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'CREATE PAIRING CODE'}
            </Button>
          </div>
        )}

        {pairing && (
          <div className="space-y-4">
            <div className="border border-jarvis-accent/30 bg-jarvis-accent/5 px-4 py-4 text-center">
              <p className="hud-label">Pairing code</p>
              <p className="mt-2 font-mono text-[26px] tracking-[0.3em] text-jarvis-accent">{pairing.code}</p>
              <p className="mt-1 font-mono text-[9px] tracking-[0.14em] text-jarvis-dim">
                EXPIRES {new Date(pairing.expires).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>

            <div className="space-y-2">
              <p className="hud-label">Run this on the machine</p>
              <pre className="overflow-x-auto whitespace-pre-wrap break-all border border-jarvis-line bg-jarvis-bg px-3 py-2 font-mono text-[10px] leading-relaxed text-jarvis-ink/90">
                {command}
              </pre>
              <Button
                variant="outline"
                onClick={() => {
                  navigator.clipboard.writeText(command);
                  setCopied(true);
                }}
                className="rounded-[2px] border-jarvis-line font-mono text-[10px]"
              >
                {copied ? <Check className="mr-1.5 h-3.5 w-3.5 text-jarvis-ok" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />} COPY COMMAND
              </Button>
            </div>

            <div className="flex items-center gap-2 border-t border-jarvis-line pt-3 font-mono text-[10px] tracking-[0.14em]">
              {paired ? (
                <span className="flex items-center gap-1.5 text-jarvis-ok">
                  <Check className="h-3 w-3" /> DEVICE PAIRED — ONLINE
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-jarvis-dim">
                  <Loader2 className="h-3 w-3 animate-spin" /> WAITING FOR THE AGENT…
                </span>
              )}
            </div>

            <p className="text-[11px] leading-relaxed text-jarvis-dim">
              Download the agent script from the Setup tab first, and run it from the folder you saved it in.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function DeviceRow({ device, onActivate, onWake, onSelect, selected, busy }) {
  const status = liveStatus(device);
  const meta = STATUS_META[status] || STATUS_META.unknown;
  const isRelay = device.role === 'relay';

  return (
    <div className={`border-b border-jarvis-line/70 px-4 py-3 transition-colors ${selected ? 'bg-jarvis-raise/40' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <button type="button" onClick={() => onSelect(device)} className="min-w-0 flex-1 text-left">
          <div className="flex items-center gap-2">
            {isRelay ? <Router className="h-3.5 w-3.5 text-jarvis-dim" /> : <Cpu className="h-3.5 w-3.5 text-jarvis-dim" />}
            <p className="truncate text-[13px] text-jarvis-ink">{device.name}</p>
            {!device.paired && (
              <span className="rounded-[2px] border border-jarvis-warn/40 px-1.5 py-0.5 font-mono text-[8px] tracking-[0.14em] text-jarvis-warn">UNPAIRED</span>
            )}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.1em]">
            <span className={`flex items-center gap-1.5 ${TONE_TEXT[meta.tone]}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${TONE_DOT[meta.tone]}`} />
              {meta.label}
            </span>
            <span className="text-jarvis-dim">{device.hostname || '—'}</span>
            <span className="text-jarvis-dim">{relativeTime(device.last_seen)}</span>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1.5">
          {!isRelay && (
            <button
              type="button"
              onClick={() => onWake(device)}
              disabled={busy}
              title="Wake"
              className="grid h-7 w-7 place-items-center rounded-[2px] border border-jarvis-line text-jarvis-dim hover:border-jarvis-accent/50 hover:text-jarvis-accent disabled:opacity-40"
            >
              <Power className="h-3.5 w-3.5" />
            </button>
          )}
          {!isRelay && status === 'online' && (
            <button
              type="button"
              onClick={() => onActivate(device)}
              className="rounded-[2px] border border-jarvis-line px-2 py-1.5 font-mono text-[9px] tracking-[0.14em] text-jarvis-dim hover:border-jarvis-accent/50 hover:text-jarvis-accent"
            >
              USE
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Devices() {
  const { devices, active, setActive, loading, reload } = useJarvisDevices();
  const [adding, setAdding] = useState(false);
  const [selectedId, setSelectedId] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [confirmUnpair, setConfirmUnpair] = useState(false);

  const selected = devices.find((d) => d.id === selectedId) || null;

  useEffect(() => {
    if (selected) setName(selected.name || '');
  }, [selected]);

  const wake = async (device) => {
    setBusy(true);
    setMessage('');
    try {
      const res = await base44.functions.invoke('jarvisApi', { action: 'wake', device_id: device.device_id });
      setMessage(res.data?.reply || '');
    } catch {
      setMessage('Could not send the wake request.');
    } finally {
      setBusy(false);
      reload();
    }
  };

  const saveSettings = async () => {
    if (!selected) return;
    setBusy(true);
    try {
      await base44.entities.Device.update(selected.id, { name });
      await base44.functions.invoke('jarvisApi', { action: 'update_device', device_id: selected.device_id, name });
      setMessage('Device settings saved.');
      reload();
    } catch {
      setMessage('Could not save the device settings.');
    } finally {
      setBusy(false);
    }
  };

  const setRemoteControl = async (value) => {
    if (!selected) return;
    await base44.entities.Device.update(selected.id, { remote_control_enabled: value });
    reload();
  };

  const unpair = async () => {
    if (!selected) return;
    setConfirmUnpair(false);
    setBusy(true);
    try {
      await base44.functions.invoke('jarvisApi', { action: 'unpair', device_id: selected.device_id });
      setSelectedId('');
      setMessage('Device unpaired and its token revoked.');
      reload();
    } catch {
      setMessage('Could not unpair that device.');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-10 font-mono text-[10px] tracking-[0.2em] text-jarvis-dim">
        <Loader2 className="h-3 w-3 animate-spin" /> LOADING DEVICES
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-mono text-[13px] tracking-[0.24em] text-jarvis-ink">MY DEVICES</h1>
          <p className="mt-1 text-[11px] text-jarvis-dim">One phone, as many machines as you pair.</p>
        </div>
        <Button onClick={() => setAdding(true)} className="rounded-[2px] bg-jarvis-accent font-mono text-[10px] tracking-[0.14em] text-jarvis-bg hover:bg-jarvis-accent/85">
          ADD DEVICE
        </Button>
      </div>

      {message && (
        <div className="border border-jarvis-accent/30 bg-jarvis-accent/5 px-3 py-2 text-[12px] text-jarvis-ink/90">{message}</div>
      )}

      <section className="hud-panel overflow-hidden">
        {devices.length === 0 ? (
          <p className="px-4 py-5 text-[12px] text-jarvis-dim">No devices yet. Add one to get started.</p>
        ) : (
          devices.map((device) => (
            <DeviceRow
              key={device.id}
              device={device}
              selected={device.id === selectedId}
              busy={busy}
              onSelect={(d) => setSelectedId(d.id === selectedId ? '' : d.id)}
              onActivate={(d) => {
                setActive(d.id);
                setMessage('This is now your active device.');
              }}
              onWake={wake}
            />
          ))
        )}
      </section>

      {selected && (
        <section className="hud-panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-jarvis-line px-4 py-2">
            <span className="hud-label">Device settings</span>
            <span className="font-mono text-[10px] text-jarvis-dim">{selected.role === 'relay' ? 'RELAY' : 'PC'}</span>
          </div>
          <div className="space-y-4 px-4 py-4">
            <div className="space-y-2">
              <Label className="hud-label">Display name</Label>
              <div className="flex gap-2">
                <Input value={name} onChange={(e) => setName(e.target.value)} className="rounded-[2px] border-jarvis-line bg-jarvis-raise/60 font-mono text-[12px]" />
                <Button onClick={saveSettings} disabled={busy} variant="outline" className="rounded-[2px] border-jarvis-line font-mono text-[10px]">
                  SAVE
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-jarvis-line pt-4">
              <div>
                <p className="text-[12px] text-jarvis-ink">Allow remote control</p>
                <p className="mt-0.5 text-[11px] text-jarvis-dim">When off, the agent refuses to run any command.</p>
              </div>
              <Switch checked={selected.remote_control_enabled !== false} onCheckedChange={setRemoteControl} />
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-jarvis-line pt-4 font-mono text-[10px]">
              <div>
                <p className="hud-label">MAC address</p>
                <p className="mt-1 text-jarvis-ink">{selected.mac_address || 'not reported'}</p>
              </div>
              <div>
                <p className="hud-label">Wake-on-LAN</p>
                <p className={`mt-1 ${selected.wol_ready ? 'text-jarvis-ok' : 'text-jarvis-warn'}`}>
                  {selected.wol_ready ? 'READY' : 'NOT CONFIGURED'}
                </p>
              </div>
              <div>
                <p className="hud-label">Last wake</p>
                <p className="mt-1 text-jarvis-ink">{selected.last_wake_status || 'never requested'}</p>
              </div>
              <div>
                <p className="hud-label">Agent</p>
                <p className="mt-1 text-jarvis-ink">{selected.agent_version || '—'}</p>
              </div>
            </div>

            {!selected.paired && (
              <button
                type="button"
                onClick={() => {
                  base44.functions.invoke('jarvisApi', { action: 'pairing_code', role: selected.role, name: selected.name }).then(() => setAdding(true));
                }}
                className="flex w-full items-center justify-center gap-2 rounded-[2px] border border-jarvis-accent/40 py-2 font-mono text-[10px] tracking-[0.14em] text-jarvis-accent"
              >
                <RefreshCw className="h-3 w-3" /> SHOW PAIRING INSTRUCTIONS
              </button>
            )}

            <div className="border-t border-jarvis-line pt-4">
              {confirmUnpair ? (
                <div className="space-y-2">
                  <p className="text-[12px] text-jarvis-danger">Unpair {selected.name}? Its token is revoked and its command history deleted.</p>
                  <div className="flex gap-2">
                    <Button onClick={unpair} className="rounded-[2px] bg-jarvis-danger font-mono text-[10px] text-jarvis-bg">
                      UNPAIR
                    </Button>
                    <Button variant="outline" onClick={() => setConfirmUnpair(false)} className="rounded-[2px] border-jarvis-line font-mono text-[10px]">
                      CANCEL
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmUnpair(true)}
                  className="flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-jarvis-danger/90 hover:text-jarvis-danger"
                >
                  <Trash2 className="h-3 w-3" /> UNPAIR AND REVOKE ACCESS
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      <PairDialog open={adding} onClose={() => setAdding(false)} onPaired={() => reload()} />
    </div>
  );
}