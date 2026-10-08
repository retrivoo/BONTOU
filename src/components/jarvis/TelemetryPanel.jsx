import React from 'react';
import { parseJson } from '@/lib/jarvis';

function Stat({ label, value, sub, bar }) {
  return (
    <div className="border-jarvis-line/70 px-3 py-2.5">
      <p className="hud-label">{label}</p>
      <p className="mt-1 font-mono text-[13px] text-jarvis-ink">{value || '—'}</p>
      {sub && <p className="mt-0.5 truncate font-mono text-[9px] text-jarvis-dim">{sub}</p>}
      {bar !== undefined && bar !== null && (
        <div className="mt-2 h-[3px] w-full overflow-hidden bg-jarvis-line">
          <div className="h-full bg-jarvis-accent/70" style={{ width: Math.max(0, Math.min(100, bar)) + '%' }} />
        </div>
      )}
    </div>
  );
}

export default function TelemetryPanel({ device }) {
  const t = parseJson(device?.telemetry_json, {});
  const adapters = parseJson(device?.adapters_json, []);
  const adapterList = Array.isArray(adapters) ? adapters : [];
  const ethernet = adapterList.find((a) => String(a.media || '').toLowerCase().includes('802.3')) || adapterList[0];

  const haveAnything = Boolean(device?.telemetry_json);

  return (
    <section className="hud-panel overflow-hidden">
      <div className="flex items-center justify-between border-b border-jarvis-line px-4 py-2">
        <span className="hud-label">Telemetry</span>
        <span className="font-mono text-[10px] tracking-[0.12em] text-jarvis-dim">
          {ethernet ? (ethernet.media || 'ETHERNET').toUpperCase() : haveAnything ? 'LINK UNKNOWN' : 'NO AGENT DATA'}
        </span>
      </div>

      {!haveAnything ? (
        <p className="px-4 py-4 text-[12px] leading-relaxed text-jarvis-dim">
          No telemetry yet — install the agent on this PC and it will report its real hardware state here.
        </p>
      ) : (
        <div className="grid grid-cols-2 divide-x divide-y divide-jarvis-line/70 sm:grid-cols-3">
          <Stat label="CPU" value={t.cpu_percent !== undefined ? Math.round(t.cpu_percent) + '%' : '—'} sub={t.cpu_name} bar={t.cpu_percent} />
          <Stat
            label="Memory"
            value={t.ram_total_gb ? Number(t.ram_used_gb).toFixed(1) + ' / ' + Number(t.ram_total_gb).toFixed(1) + ' GB' : '—'}
            sub={t.ram_total_gb ? Math.round((t.ram_used_gb / t.ram_total_gb) * 100) + '% used' : undefined}
            bar={t.ram_total_gb ? (t.ram_used_gb / t.ram_total_gb) * 100 : undefined}
          />
          <Stat label="GPU" value={t.gpu_percent !== undefined ? Math.round(t.gpu_percent) + '%' : t.gpu_name || '—'} sub={t.gpu_percent !== undefined ? t.gpu_name : undefined} bar={t.gpu_percent} />
          <Stat
            label="Storage"
            value={t.disk_total_gb ? Number(t.disk_free_gb).toFixed(0) + ' GB free' : '—'}
            sub={t.disk_total_gb ? 'of ' + Number(t.disk_total_gb).toFixed(0) + ' GB' : undefined}
            bar={t.disk_total_gb ? 100 - (t.disk_free_gb / t.disk_total_gb) * 100 : undefined}
          />
          <Stat label="Battery" value={t.battery_percent !== undefined ? Math.round(t.battery_percent) + '%' : 'AC power'} bar={t.battery_percent} />
          <Stat label="Audio" value={t.volume_percent !== undefined ? (t.muted ? 'MUTED' : Math.round(t.volume_percent) + '%') : '—'} bar={t.volume_percent} />
          <Stat label="Temperature" value={t.cpu_temp_c !== undefined ? Math.round(t.cpu_temp_c) + '°C' : '—'} sub={t.cpu_temp_c === undefined ? 'not exposed by this PC' : undefined} />
          <Stat label="Uptime" value={t.uptime_minutes !== undefined ? Math.floor(t.uptime_minutes / 60) + 'h ' + (t.uptime_minutes % 60) + 'm' : '—'} />
          <Stat label="Wake-on-LAN" value={device?.wol_ready ? 'READY' : 'NOT SET'} sub={device?.mac_address || 'no MAC reported'} />
        </div>
      )}
    </section>
  );
}