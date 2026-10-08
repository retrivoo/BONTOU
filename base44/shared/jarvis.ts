/**
 * Shared JARVIS logic used by the phone-facing API function and the agent-facing
 * endpoint. The action catalog is the single source of truth: the AI may only
 * ever propose actions listed here, and the Windows agent only executes the
 * actions it knows about. No raw shell access is possible by design.
 */

export type JarvisStep = {
  action: string;
  target?: string | null;
  value?: string | number | null;
};

export const ACTIONS: Record<string, any> = {
  launch_application: {
    label: "Launch application",
    hint: "Open an approved application. target = its friendly name or executable.",
    targetKind: "app",
    risk: "safe",
    byAgent: true,
    aiSelectable: true,
  },
  close_application: {
    label: "Close application",
    hint: "Close a running approved application. target = registered application name.",
    targetKind: "app",
    risk: "safe",
    byAgent: true,
    aiSelectable: true,
  },
  open_url: {
    label: "Open website",
    hint: "Open a website in the default browser. target/value = full https URL.",
    targetKind: "url",
    risk: "safe",
    byAgent: true,
    aiSelectable: true,
  },
  open_folder: {
    label: "Open folder",
    hint: "Open an approved folder on the PC. target = registered folder name.",
    targetKind: "folder",
    risk: "safe",
    byAgent: true,
    aiSelectable: true,
  },
  set_volume: {
    label: "Set volume",
    hint: "Set the PC master volume. value = integer 0-100 (percent).",
    risk: "safe",
    byAgent: true,
    aiSelectable: true,
  },
  mute_volume: { label: "Mute PC", hint: "Mute the PC audio.", risk: "safe", byAgent: true, aiSelectable: true },
  unmute_volume: { label: "Unmute PC", hint: "Unmute the PC audio.", risk: "safe", byAgent: true, aiSelectable: true },
  lock_pc: { label: "Lock PC", hint: "Lock the Windows session immediately.", risk: "safe", byAgent: true, aiSelectable: true },
  sleep_pc: { label: "Sleep PC", hint: "Put the PC to sleep.", risk: "danger", byAgent: true, aiSelectable: true },
  shutdown: { label: "Shut down PC", hint: "Shut the PC down fully. Requires confirmation.", risk: "danger", byAgent: true, aiSelectable: true },
  restart: { label: "Restart PC", hint: "Restart the PC. Requires confirmation.", risk: "danger", byAgent: true, aiSelectable: true },
  get_system_status: {
    label: "System status",
    hint: "Answer questions about CPU, RAM, GPU, storage, battery, OS or volume.",
    risk: "safe",
    byAgent: false,
    aiSelectable: true,
  },
  get_running_apps: { label: "Running applications", hint: "List the applications currently running.", risk: "safe", byAgent: false, aiSelectable: true },
  wake_pc: {
    label: "Wake PC",
    hint: "Power the PC on from fully off/sleep using Wake-on-LAN via the home relay.",
    risk: "safe",
    byAgent: false,
    aiSelectable: true,
  },
  send_wol: {
    label: "Send wake packet",
    hint: "Internal action executed by the home relay device only.",
    risk: "safe",
    byAgent: true,
    aiSelectable: false,
  },
};

export const DANGEROUS = new Set(["shutdown", "restart", "sleep_pc"]);

export function isDangerous(action: string) {
  return DANGEROUS.has(action);
}

export function actionLabel(action: string) {
  return ACTIONS[action]?.label || action;
}

/** SHA-256 hex digest — used to store agent tokens as hashes only. */
export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(String(input));
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Unambiguous alphabet pairing code, e.g. 7K4M9QX2. */
export function randomCode(length = 8): string {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < length; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}

export function randomToken(length = 48): string {
  const bytes = new Uint8Array(length / 2);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function parseJson(value: any, fallback: any) {
  if (value === null || value === undefined || value === "") return fallback;
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function nowIso() {
  return new Date().toISOString();
}

export function trim(value: any, max: number): string {
  if (value === null || value === undefined) return "";
  return String(value).slice(0, max);
}

/** Keeps only actions the AI is allowed to propose, and normalises the shape. */
export function normalizeAiSteps(raw: any): JarvisStep[] {
  if (!Array.isArray(raw)) return [];
  const out: JarvisStep[] = [];
  for (const item of raw) {
    if (!item) continue;
    const action = typeof item === "string" ? item : item.action;
    if (!action || !ACTIONS[action] || !ACTIONS[action].aiSelectable) continue;
    const target = item.target === undefined || item.target === null ? null : trim(item.target, 400);
    let value = item.value === undefined || item.value === null ? null : item.value;
    if (typeof value === "string") value = trim(value, 400);
    out.push({ action: String(action), target, value: value === "" ? null : value });
    if (out.length >= 6) break;
  }
  return out;
}

/** Best-effort match of an AI/typed target against the approved registry. */
export function findRegistryMatch(target: string | null | undefined, registry: any[], kind?: string) {
  const needle = trim(target, 200).toLowerCase().trim();
  if (!needle) return null;
  const pool = registry.filter((r) => (kind ? r.kind === kind : true) && r.enabled !== false);
  const names = (r: any) => [r.name, ...(r.aliases || [])].map((n: string) => String(n).toLowerCase());
  let match = pool.find((r) => names(r).some((n: string) => n === needle));
  if (!match) match = pool.find((r) => names(r).some((n: string) => n.includes(needle) || needle.includes(n)));
  return match || null;
}

/**
 * The agent reports what is really installed on the PC as "Name|Path|Args"
 * (path/args optional), so a spoken name can be resolved to a real executable.
 */
export function parseInstalled(entry: any) {
  const parts = trim(entry, 500).split("|");
  return {
    name: (parts[0] || "").trim(),
    path: (parts[1] || "").trim(),
    args: parts.slice(2).join("|").trim(),
  };
}

/** Loose name key: "Discord.exe", "discord" and "Discord" are the same app. */
export function normalizeAppName(value: any) {
  return String(value || "")
    .toLowerCase()
    .replace(/\.exe$/, "")
    .replace(/[^a-z0-9]+/g, "");
}

/** Deduplicated installed apps for one device, preferring entries with a path. */
export function installedApps(device: any): { name: string; path: string; args: string }[] {
  const list = Array.isArray(device?.installed_apps) ? device.installed_apps : [];
  const byKey = new Map<string, { name: string; path: string; args: string }>();
  for (const entry of list) {
    const app = parseInstalled(entry);
    const key = normalizeAppName(app.name);
    if (!key) continue;
    const prev = byKey.get(key);
    if (!prev) byKey.set(key, app);
    else if (app.path && !prev.path) byKey.set(key, app);
  }
  return Array.from(byKey.values());
}

/** Match a spoken/typed name against what that PC really reports as installed. */
export function findInstalledMatch(target: any, installed: any[]) {
  const needle = normalizeAppName(target);
  if (!needle) return null;
  const pool = (installed || []).filter((a) => a && a.name);
  const exact = pool.find((a) => normalizeAppName(a.name) === needle);
  if (exact) return exact;
  const partial = pool.filter((a) => {
    const n = normalizeAppName(a.name);
    return n.includes(needle) || needle.includes(n);
  });
  return partial.sort((a, b) => (b.path ? 1 : 0) - (a.path ? 1 : 0))[0] || null;
}

export function baseName(value: any) {
  const clean = trim(value, 400);
  const parts = clean.split(/[\\/]/);
  return (parts[parts.length - 1] || clean).replace(/\.exe$/i, "");
}

export function looksLikePath(value: any) {
  const clean = trim(value, 400);
  return /^[a-z]:[\\/]/i.test(clean) || clean.includes("\\");
}

/**
 * Turns approved actions into executable steps. Hand-approved targets win, then
 * whatever the PC reported as installed (with its real executable path), and if
 * the PC says the app is not there we say so instead of queueing a silent failure.
 */
export function resolveSteps(steps: any[], registry: any[], installed: any[], deviceName: string) {
  return steps.map((s: any) => {
    const def = ACTIONS[s.action];
    const step: any = { action: s.action, target: s.target, value: s.value, label: def?.label || s.action };
    if (!def) {
      step.error = "That action is not available.";
      return step;
    }
    const kind = def.targetKind;
    if (kind === "app" || kind === "folder") {
      const wanted = kind === "app" ? "application" : "folder";
      const match = findRegistryMatch(s.target, registry, wanted);
      if (match) {
        step.target = match.target || match.name;
        step.name = match.name;
        step.label = match.name;
        step.args = match.args || "";
        step.close_names = match.close_names || [];
        step.registered = true;
      } else if (wanted === "application") {
        const found = findInstalledMatch(s.target, installed);
        if (found) {
          step.name = found.name;
          step.label = found.name;
          if (s.action === "close_application") {
            step.close_names = [found.path ? baseName(found.path) : found.name];
          } else {
            step.target = found.path || found.name;
            step.args = found.args || "";
            step.installed = true;
          }
        } else if (s.action === "launch_application" && looksLikePath(s.target)) {
          step.target = trim(s.target, 400);
          step.label = baseName(s.target);
        } else if (s.action === "close_application") {
          step.label = trim(s.target, 120) || def.label;
          step.close_names = [trim(s.target, 120)];
        } else if (installed.length) {
          step.label = trim(s.target, 120) || def.label;
          step.error =
            'I could not find "' + trim(s.target, 80) + '" installed on ' + deviceName +
            ". Use the exact name from Quick commands, or approve it in the Library tab.";
        } else {
          step.label = trim(s.target, 120) || "application";
          step.target = step.label;
          step.registered = false;
        }
      } else {
        step.error =
          'No approved ' + wanted + ' matches "' + trim(s.target, 80) + '". Add it in the Library tab first.';
      }
    }
    if (s.action === "open_url") {
      let url = trim(s.target || s.value, 400);
      if (!/^https?:\/\//i.test(url)) url = "https://" + url.replace(/^\/+/, "");
      step.target = url;
      step.label = url.replace(/^https?:\/\//i, "").split("/")[0];
    }
    if (s.action === "set_volume") {
      const n = parseInt(String(s.value ?? s.target ?? ""), 10);
      if (isNaN(n)) step.error = "Tell me a volume between 0 and 100.";
      else step.value = Math.max(0, Math.min(100, n));
    }
    return step;
  });
}

/** Human-readable answer for the info-style actions, from real agent telemetry. */
export function describeTelemetry(device: any, telemetry: any, what: "status" | "running") {
  const age = device.last_seen ? Math.max(0, Math.round((Date.now() - new Date(device.last_seen).getTime()) / 1000)) : null;
  const fresh = age !== null ? ` (read ${age}s ago)` : "";
  if (what === "running") {
    const apps = Array.isArray(telemetry?.running_apps) ? telemetry.running_apps : [];
    if (!apps.length) return "No user-facing applications are running right now.";
    return "Currently running" + fresh + ": " + apps.join(", ") + ".";
  }
  const bits: string[] = [];
  if (telemetry?.cpu_name) bits.push(`CPU ${telemetry.cpu_name}`);
  if (telemetry?.cpu_percent !== undefined && telemetry?.cpu_percent !== null) bits.push(`CPU load ${Math.round(Number(telemetry.cpu_percent))}%`);
  if (telemetry?.ram_total_gb) bits.push(`RAM ${Number(telemetry.ram_used_gb || 0).toFixed(1)} / ${Number(telemetry.ram_total_gb).toFixed(1)} GB`);
  if (telemetry?.gpu_name) bits.push(`GPU ${telemetry.gpu_name}${telemetry.gpu_percent !== undefined && telemetry.gpu_percent !== null ? ` at ${Math.round(Number(telemetry.gpu_percent))}%` : ""}`);
  if (telemetry?.cpu_temp_c !== undefined && telemetry?.cpu_temp_c !== null) bits.push(`temp ${Math.round(Number(telemetry.cpu_temp_c))}C`);
  if (telemetry?.disk_total_gb) bits.push(`storage ${Number(telemetry.disk_free_gb || 0).toFixed(0)} GB free of ${Number(telemetry.disk_total_gb).toFixed(0)} GB`);
  if (telemetry?.battery_percent !== undefined && telemetry?.battery_percent !== null) bits.push(`battery ${Math.round(Number(telemetry.battery_percent))}%`);
  if (telemetry?.volume_percent !== undefined && telemetry?.volume_percent !== null) bits.push(`volume ${Math.round(Number(telemetry.volume_percent))}%`);
  if (device.os_version) bits.push(device.os_version);
  if (!bits.length) return "I have no telemetry from that PC yet.";
  return bits.join(" · ") + fresh + ".";
}

/** Short factual state line so "turn the volume down" can be resolved to a number. */
export function stateSummary(t: any) {
  if (!t) return "no telemetry yet";
  const bits: string[] = [];
  if (t.volume_percent !== undefined && t.volume_percent !== null) bits.push(`volume ${Math.round(Number(t.volume_percent))}%${t.muted ? " (muted)" : ""}`);
  if (t.cpu_percent !== undefined && t.cpu_percent !== null) bits.push(`cpu ${Math.round(Number(t.cpu_percent))}%`);
  if (t.ram_used_gb) bits.push(`ram ${Number(t.ram_used_gb).toFixed(1)}GB used`);
  if (Array.isArray(t.running_apps) && t.running_apps.length) bits.push(`running: ${t.running_apps.slice(0, 8).join(", ")}`);
  return bits.length ? bits.join(", ") : "no telemetry yet";
}

export function buildInterpreterPrompt(text: string, device: any, registry: any[]) {
  const allowed = Object.entries(ACTIONS)
    .filter(([, v]) => v.aiSelectable)
    .map(([key, v]) => `- ${key}: ${v.hint}`)
    .join("\n");

  const lines = (kind: string) =>
    registry
      .filter((r) => r.kind === kind && r.enabled !== false)
      .slice(0, 60)
      .map((r) => r.name)
      .join(", ") || "none registered yet";

  const installedNames =
    installedApps(device)
      .slice(0, 80)
      .map((a) => a.name)
      .join(", ") || "not reported yet";

  return [
    "You are JARVIS, the interpretation layer for a remote Windows PC assistant.",
    "You convert one natural-language request into a short sequence of approved actions.",
    "",
    "ALLOWED ACTIONS (never invent any other action, never output shell/CMD/PowerShell/script content):",
    allowed,
    "",
    `TARGET PC: ${device.name} (${device.os_version || "Windows"}) — status: ${device.status}`,
    `CURRENT STATE: ${stateSummary(device.telemetry)}`,
    `REGISTERED APPLICATIONS: ${lines("application")}`,
    `REGISTERED FOLDERS: ${lines("folder")}`,
    `REGISTERED WEBSITES: ${lines("website")}`,
    `INSTALLED ON THE PC: ${installedNames}`,
    "",
    "RULES:",
    "1. Only use the allowed actions above. If the request cannot be expressed with them, set understood=false.",
    "2. For launch_application / close_application / open_folder use the registered name when one matches, otherwise pass the exact name as written in INSTALLED ON THE PC when it is listed there.",
    "3. To open a website the user did not register (e.g. 'go to youtube'), use open_url with the full https URL.",
    "4. 'open X' where X is a game or program means launch_application. 'go to X' / 'open X.com' means open_url.",
    "5. Multi-step requests ('wake my PC and open Valorant') become an ordered list of steps; put wake_pc first.",
    "6. Questions about CPU/RAM/GPU/disk/battery/OS/volume/running apps use get_system_status or get_running_apps.",
    "7. Never add a confirmation step yourself — the server decides confirmation.",
    "8. reply: one short sentence in the user's language, spoken aloud, e.g. \"Opening Valorant.\"",
    "",
    'User said: "' + text + '"',
  ].join("\n");
}

export const INTERPRETER_SCHEMA = {
  type: "object",
  properties: {
    understood: { type: "boolean" },
    reply: { type: "string" },
    steps: {
      type: "array",
      items: {
        type: "object",
        properties: {
          action: { type: "string" },
          target: { type: "string" },
          value: { type: "string" },
        },
        required: ["action"],
      },
    },
  },
  required: ["understood", "reply", "steps"],
};

/** Derived, honest device status from the last real heartbeat. */
export function liveStatus(device: any, staleMs = 45000) {
  if (!device) return "unknown";
  if (!device.paired) return "unpaired";
  const base = device.status || "unknown";
  if (base === "waking") return "waking";
  const seen = device.last_seen ? new Date(device.last_seen).getTime() : 0;
  const age = Date.now() - seen;
  if (seen && age < staleMs) {
    if (base === "shutting_down" || base === "restarting") return base;
    return "online";
  }
  return "offline";
}