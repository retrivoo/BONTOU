import { createContext, useContext, useState, useCallback, useMemo } from "react";
import { HEALTH_PROVIDERS, getProvider } from "@/lib/health/providers";

const HealthCtx = createContext(null);
const NATIVE = typeof window !== "undefined" ? window.BONTOU_HEALTH : undefined;

// Health integration layer. Connects to a native bridge when present; otherwise
// surfaces honest "unavailable" results so the UI never fakes a connection.
export function HealthProvider({ children }) {
  const [connections, setConnections] = useState({}); // { [id]: { connected, categories, source } }
  const [metrics, setMetrics] = useState(null);
  const [workouts, setWorkouts] = useState([]);

  const loadMetrics = useCallback(async () => {
    if (!NATIVE?.getMetrics) { setMetrics({}); setWorkouts([]); return; }
    try {
      const res = await NATIVE.getMetrics();
      setMetrics(res?.metrics || {});
      setWorkouts(res?.workouts || []);
    } catch {
      setMetrics({}); setWorkouts([]);
    }
  }, []);

  const connect = useCallback(async (providerId, categories) => {
    const p = getProvider(providerId);
    if (!p) return { ok: false, reason: "unknown" };
    if (!p.available()) return { ok: false, reason: "unavailable" };
    try {
      const res = await NATIVE.connect({ provider: providerId, categories });
      if (res?.ok) {
        setConnections((c) => ({
          ...c,
          [providerId]: { connected: true, categories: res.categories || categories, source: p.name },
        }));
        await loadMetrics();
      }
      return res || { ok: true };
    } catch (e) {
      return { ok: false, reason: "error", message: String(e?.message || e) };
    }
  }, [loadMetrics]);

  const disconnect = useCallback((providerId) => {
    setConnections((c) => { const n = { ...c }; delete n[providerId]; return n; });
    if (NATIVE?.disconnect) { try { NATIVE.disconnect(providerId); } catch { /* ignore */ } }
    setMetrics({}); setWorkouts([]);
  }, []);

  const value = useMemo(() => ({
    providers: HEALTH_PROVIDERS.map((p) => ({ ...p, ...connections[p.id] })),
    connections, metrics, workouts,
    anyConnected: Object.values(connections).some((c) => c.connected),
    connect, disconnect, loadMetrics,
  }), [connections, metrics, workouts, connect, disconnect, loadMetrics]);

  return <HealthCtx.Provider value={value}>{children}</HealthCtx.Provider>;
}

export function useHealth() {
  const ctx = useContext(HealthCtx);
  if (!ctx) throw new Error("useHealth must be used within HealthProvider");
  return ctx;
}