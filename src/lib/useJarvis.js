import { useCallback, useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { liveStatus } from '@/lib/jarvis';

const ACTIVE_KEY = 'jarvis.activeDevice';

/**
 * Devices for the signed-in user, kept live by realtime subscriptions so the
 * console flips between OFFLINE / WAKING / ONLINE the moment the PC reports in.
 */
export function useJarvisDevices() {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState(() => localStorage.getItem(ACTIVE_KEY) || '');

  const load = useCallback(async () => {
    const rows = await base44.entities.Device.list('-created_date', 100);
    setDevices(rows || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const unsubscribe = base44.entities.Device.subscribe(() => load());
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [load]);

  const pcs = devices.filter((d) => (d.role || 'pc') === 'pc');
  const relays = devices.filter((d) => d.role === 'relay');
  // Prefer a device that is really reachable; an unpaired placeholder should
  // never become the console's default.
  const active =
    devices.find((d) => d.id === activeId) ||
    pcs.find((d) => d.paired && liveStatus(d) === 'online') ||
    pcs.find((d) => d.paired) ||
    pcs[0] ||
    devices[0] ||
    null;

  const setActive = useCallback((id) => {
    localStorage.setItem(ACTIVE_KEY, id);
    setActiveId(id);
  }, []);

  return { devices, pcs, relays, active, setActive, loading, reload: load };
}

/** Live command feed for one device. */
export function useCommands(deviceId, limit = 12) {
  const [commands, setCommands] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!deviceId) {
      setCommands([]);
      setLoading(false);
      return;
    }
    const rows = await base44.entities.Command.filter({ device_id: deviceId }, '-created_date', limit);
    setCommands(rows || []);
    setLoading(false);
  }, [deviceId, limit]);

  useEffect(() => {
    setLoading(true);
    load();
    const unsubscribe = base44.entities.Command.subscribe(() => load());
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [load]);

  return { commands, loading, reload: load };
}

/** Live registry (applications / folders / websites) for one device. */
export function useRegistry(deviceId) {
  const [targets, setTargets] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!deviceId) {
      setTargets([]);
      setLoading(false);
      return;
    }
    const rows = await base44.entities.AppTarget.filter({ device_id: deviceId }, 'name', 200);
    setTargets(rows || []);
    setLoading(false);
  }, [deviceId]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  return { targets, loading, reload: load };
}