import React, { useMemo, useState } from 'react';
import { Globe, FolderOpen, Gamepad2, Loader2, Plus, Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useJarvisDevices, useRegistry } from '@/lib/useJarvis';
import { parseInstalledApps } from '@/lib/jarvis';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

const KINDS = [
  { key: 'application', label: 'APPLICATIONS', icon: Gamepad2, placeholder: 'Valorant', targetLabel: 'Executable path or Start-menu name' },
  { key: 'folder', label: 'FOLDERS', icon: FolderOpen, placeholder: 'Downloads', targetLabel: 'Folder path, e.g. C:\\Users\\me\\Downloads' },
  { key: 'website', label: 'WEBSITES', icon: Globe, placeholder: 'YouTube', targetLabel: 'https://youtube.com' },
];

const EMPTY = { id: '', name: '', target: '', args: '', aliases: '', close_names: '' };

export default function Library() {
  const { active, loading } = useJarvisDevices();
  const { targets, reload } = useRegistry(active?.device_id);
  const [kind, setKind] = useState('application');
  const [form, setForm] = useState(EMPTY);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');

  const current = KINDS.find((k) => k.key === kind);
  const items = targets.filter((t) => t.kind === kind);
  const installed = useMemo(() => {
    const list = parseInstalledApps(active?.installed_apps);
    const q = query.trim().toLowerCase();
    const filtered = q ? list.filter((a) => a.name.toLowerCase().includes(q)) : list;
    return filtered.slice(0, 8);
  }, [active?.installed_apps, query]);

  const openNew = (preset) => {
    setForm({ ...EMPTY, ...preset });
    setQuery('');
    setOpen(true);
  };

  const save = async () => {
    if (!active || !form.name.trim() || !form.target.trim()) return;
    setBusy(true);
    const payload = {
      owner_email: active.owner_email,
      device_id: active.device_id,
      kind,
      name: form.name.trim(),
      target: form.target.trim(),
      args: form.args.trim(),
      aliases: form.aliases ? form.aliases.split(',').map((s) => s.trim()).filter(Boolean) : [],
      close_names: form.close_names ? form.close_names.split(',').map((s) => s.trim()).filter(Boolean) : [],
      enabled: true,
    };
    try {
      if (form.id) await base44.entities.AppTarget.update(form.id, payload);
      else await base44.entities.AppTarget.create(payload);
      setOpen(false);
      setForm(EMPTY);
      reload();
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (item) => {
    await base44.entities.AppTarget.update(item.id, { enabled: item.enabled === false });
    reload();
  };

  const remove = async (item) => {
    await base44.entities.AppTarget.delete(item.id);
    reload();
  };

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
        <h1 className="font-mono text-[13px] tracking-[0.24em] text-jarvis-ink">LIBRARY</h1>
        <p className="mt-1 text-[11px] leading-relaxed text-jarvis-dim">
          Approved targets for {active?.name || 'your PC'}. JARVIS can only open things listed here or resolve an
          installed app by its Start-menu name — never an arbitrary command.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {KINDS.map((k) => (
          <button
            key={k.key}
            type="button"
            onClick={() => setKind(k.key)}
            className={`flex flex-col items-center gap-1.5 rounded-[2px] border py-2.5 font-mono text-[9px] tracking-[0.12em] transition-colors ${
              kind === k.key ? 'border-jarvis-accent/60 text-jarvis-accent' : 'border-jarvis-line text-jarvis-dim hover:text-jarvis-ink'
            }`}
          >
            <k.icon className="h-3.5 w-3.5" />
            {k.label}
          </button>
        ))}
      </div>

      <div className="flex justify-end">
        <Button onClick={() => openNew()} className="rounded-[2px] bg-jarvis-accent font-mono text-[10px] tracking-[0.14em] text-jarvis-bg hover:bg-jarvis-accent/85">
          <Plus className="mr-1 h-3.5 w-3.5" /> ADD TARGET
        </Button>
      </div>

      <section className="hud-panel overflow-hidden">
        {items.length === 0 ? (
          <p className="px-4 py-5 text-[12px] text-jarvis-dim">
            Nothing registered yet. Add an application so you can say “open {current.placeholder.toLowerCase()}”.
          </p>
        ) : (
          <ul className="divide-y divide-jarvis-line/70">
            {items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <button type="button" onClick={() => openNew({ id: item.id, name: item.name, target: item.target, args: item.args, aliases: (item.aliases || []).join(', '), close_names: (item.close_names || []).join(', ') })} className="min-w-0 flex-1 text-left">
                  <p className="truncate text-[13px] text-jarvis-ink">{item.name}</p>
                  <p className="mt-0.5 truncate font-mono text-[10px] text-jarvis-dim">{item.target || item.name}</p>
                </button>
                <div className="flex shrink-0 items-center gap-2">
                  <Switch checked={item.enabled !== false} onCheckedChange={() => toggle(item)} />
                  <button type="button" onClick={() => remove(item)} className="grid h-7 w-7 place-items-center rounded-[2px] border border-jarvis-line text-jarvis-dim hover:border-jarvis-danger/50 hover:text-jarvis-danger">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md rounded-[2px] border-jarvis-line bg-jarvis-panel">
          <DialogHeader>
            <DialogTitle className="font-mono text-[12px] tracking-[0.2em] text-jarvis-ink">
              {form.id ? 'EDIT' : 'ADD'} {current.label.slice(0, -1)}
            </DialogTitle>
            <DialogDescription className="text-[12px] text-jarvis-dim">{current.targetLabel}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="hud-label">Friendly name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={current.placeholder} className="rounded-[2px] border-jarvis-line bg-jarvis-raise/60 font-mono text-[12px]" />
            </div>
            <div className="space-y-1.5">
              <Label className="hud-label">Target</Label>
              <Input value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} placeholder={current.targetLabel} className="rounded-[2px] border-jarvis-line bg-jarvis-raise/60 font-mono text-[12px]" />
            </div>
            {kind === 'application' && (
              <>
                <div className="space-y-1.5">
                  <Label className="hud-label">Launch arguments (optional)</Label>
                  <Input value={form.args} onChange={(e) => setForm({ ...form, args: e.target.value })} className="rounded-[2px] border-jarvis-line bg-jarvis-raise/60 font-mono text-[12px]" />
                </div>
                <div className="space-y-1.5">
                  <Label className="hud-label">Process names for “close” (comma separated)</Label>
                  <Input value={form.close_names} onChange={(e) => setForm({ ...form, close_names: e.target.value })} placeholder="Discord" className="rounded-[2px] border-jarvis-line bg-jarvis-raise/60 font-mono text-[12px]" />
                </div>
                <div className="space-y-2">
                  <Label className="hud-label">Installed on this PC — tap to use</Label>
                  <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search installed apps…" className="rounded-[2px] border-jarvis-line bg-jarvis-raise/60 font-mono text-[12px]" />
                  <div className="flex flex-wrap gap-1.5">
                    {installed.map((app) => (
                      <button
                        key={app.name}
                        type="button"
                        title={app.path || app.name}
                        onClick={() => setForm((f) => ({ ...f, name: f.name || app.name, target: app.path || app.name, args: f.args || app.args }))}
                        className="rounded-[2px] border border-jarvis-line px-2 py-1 font-mono text-[10px] text-jarvis-dim hover:border-jarvis-accent/40 hover:text-jarvis-accent"
                      >
                        {app.name}
                      </button>
                    ))}
                    {!installed.length && <p className="font-mono text-[10px] text-jarvis-dim">No app list reported yet.</p>}
                  </div>
                </div>
              </>
            )}
            <div className="space-y-1.5">
              <Label className="hud-label">Aliases (comma separated)</Label>
              <Input value={form.aliases} onChange={(e) => setForm({ ...form, aliases: e.target.value })} placeholder="valorant, riot client" className="rounded-[2px] border-jarvis-line bg-jarvis-raise/60 font-mono text-[12px]" />
            </div>
            <Button onClick={save} disabled={busy || !form.name || !form.target} className="w-full rounded-[2px] bg-jarvis-accent font-mono text-[10px] tracking-[0.16em] text-jarvis-bg">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'SAVE TARGET'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}