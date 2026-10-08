/** Front-end helpers for the JARVIS console. */

export const STATUS_META = {
  online: { label: 'PC ONLINE', symbol: '●', tone: 'ok', line: 'Connected to your PC' },
  waking: { label: 'WAKING PC', symbol: '◌', tone: 'warn', line: 'Waiting for Windows…' },
  shutting_down: { label: 'SHUTTING DOWN', symbol: '◌', tone: 'warn', line: 'Windows is shutting down…' },
  restarting: { label: 'RESTARTING', symbol: '◌', tone: 'warn', line: 'Waiting for Windows to come back…' },
  offline: { label: 'PC OFFLINE', symbol: '○', tone: 'dim', line: 'Your PC is not reachable' },
  connecting: { label: 'CONNECTING', symbol: '◌', tone: 'warn', line: 'Agent is reconnecting…' },
  unpaired: { label: 'NOT PAIRED', symbol: '⚠', tone: 'warn', line: 'Install the agent on this PC' },
  unknown: { label: 'UNKNOWN', symbol: '⚠', tone: 'warn', line: 'No status received yet' },
};

export const COMMAND_STATUS = {
  awaiting_confirmation: { label: 'REQUIRES CONFIRMATION', tone: 'warn' },
  pending: { label: 'SENT TO PC', tone: 'accent' },
  waiting_online: { label: 'WAITING FOR PC', tone: 'dim' },
  waking: { label: 'WAKING PC', tone: 'warn' },
  executing: { label: 'RUNNING', tone: 'accent' },
  success: { label: 'SUCCESS', tone: 'ok' },
  failed: { label: 'FAILED', tone: 'danger' },
  cancelled: { label: 'CANCELLED', tone: 'dim' },
  needs_relay: { label: 'NO RELAY ONLINE', tone: 'danger' },
};

export const TONE_TEXT = {
  ok: 'text-jarvis-ok',
  warn: 'text-jarvis-warn',
  danger: 'text-jarvis-danger',
  accent: 'text-jarvis-accent',
  dim: 'text-jarvis-dim',
};

export const TONE_DOT = {
  ok: 'bg-jarvis-ok',
  warn: 'bg-jarvis-warn',
  danger: 'bg-jarvis-danger',
  accent: 'bg-jarvis-accent',
  dim: 'bg-jarvis-dim',
};

export const WAKE_TIMEOUT_MS = 120000;

export function parseJson(value, fallback) {
  if (value === null || value === undefined || value === '') return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

/** Honest status: derived from the age of the last real heartbeat. */
export function liveStatus(device) {
  if (!device) return 'unknown';
  if (!device.paired) return 'unpaired';
  const base = device.status || 'unknown';
  if (base === 'waking') return 'waking';
  const seen = device.last_seen ? new Date(device.last_seen).getTime() : 0;
  const age = Date.now() - seen;
  if (seen && age < 45000) {
    if (base === 'shutting_down' || base === 'restarting') return base;
    return 'online';
  }
  return 'offline';
}

export function secondsAgo(date) {
  if (!date) return null;
  return Math.max(0, Math.round((Date.now() - new Date(date).getTime()) / 1000));
}

export function relativeTime(date) {
  const s = secondsAgo(date);
  if (s === null) return 'never';
  if (s < 10) return 'just now';
  if (s < 60) return s + 's ago';
  if (s < 3600) return Math.round(s / 60) + 'm ago';
  if (s < 86400) return Math.round(s / 3600) + 'h ago';
  return Math.round(s / 86400) + 'd ago';
}

export function clockTime(date) {
  if (!date) return '--:--';
  const d = new Date(date);
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

/** Agent entries look like "Name|C:\path\app.exe|args" (path and args optional). */
export function parseInstalledApps(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const raw of list) {
    const parts = String(raw || '').split('|');
    const name = (parts[0] || '').trim();
    const key = name.toLowerCase().replace(/\.exe$/, '');
    if (!name || seen.has(key)) continue;
    seen.add(key);
    out.push({ name, path: (parts[1] || '').trim(), args: parts.slice(2).join('|').trim() });
  }
  return out;
}

export const QUICK_ACTIONS = [
  { key: 'lock', action: 'lock_pc', label: 'LOCK', icon: 'Lock', danger: false },
  { key: 'wake', action: 'wake_pc', label: 'WAKE', icon: 'Power', danger: false },
  { key: 'restart', action: 'restart', label: 'RESTART', icon: 'RotateCw', danger: true },
  { key: 'shutdown', action: 'shutdown', label: 'SHUT DOWN', icon: 'PowerOff', danger: true },
];

export const DANGER_COPY = {
  shutdown: {
    title: 'CONFIRM SHUTDOWN',
    body: 'Are you sure you want to shut down your PC?',
    confirm: 'SHUT DOWN',
  },
  restart: {
    title: 'CONFIRM RESTART',
    body: 'Are you sure you want to restart your PC?',
    confirm: 'RESTART',
  },
  sleep_pc: {
    title: 'CONFIRM SLEEP',
    body: 'Put your PC to sleep?',
    confirm: 'SLEEP',
  },
};

export function actionLabel(action) {
  const map = {
    launch_application: 'Launch',
    close_application: 'Close',
    open_url: 'Open website',
    open_folder: 'Open folder',
    set_volume: 'Set volume',
    mute_volume: 'Mute',
    unmute_volume: 'Unmute',
    lock_pc: 'Lock PC',
    shutdown: 'Shut down PC',
    restart: 'Restart PC',
    sleep_pc: 'Sleep PC',
    get_system_status: 'System status',
    get_running_apps: 'Running applications',
    wake_pc: 'Wake PC',
    send_wol: 'Wake packet',
  };
  return map[action] || action;
}

export function stepSummary(step) {
  const label = step.label || step.target || '';
  const base = actionLabel(step.action);
  if (!label) return base;
  if (step.action === 'set_volume') return base + ' to ' + step.value + '%';
  if (step.action === 'wake_pc') return 'Wake PC';
  if (step.action === 'lock_pc' || step.action === 'shutdown' || step.action === 'restart' || step.action === 'sleep_pc') return label || base;
  return base + ' ' + label;
}

export const SUGGESTIONS = [
  'Wake my PC',
  "What's running on my PC?",
  'Open Discord',
  'Set volume to 30 percent',
  'Lock my PC',
];