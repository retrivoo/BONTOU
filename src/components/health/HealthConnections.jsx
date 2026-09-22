import { useState } from "react";
import { useHealth } from "@/lib/health/HealthContext";
import { Button } from "@/components/ui/button";
import PermissionSheet from "@/components/health/PermissionSheet";
import { ShieldCheck, Watch, Smartphone, Apple, Unplug, Info } from "lucide-react";
import { categoryLabel } from "@/lib/health/categories";

function ProviderIcon({ id }) {
  if (id === "apple_health") return <Apple className="w-4 h-4" />;
  if (id === "health_connect") return <Smartphone className="w-4 h-4" />;
  return <Watch className="w-4 h-4" />;
}

function StatusBadge({ connected, available }) {
  if (connected) return <span className="text-[11px] font-semibold text-emerald-600 inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" />Connected</span>;
  if (available) return <span className="text-[11px] font-semibold text-muted-foreground">Not connected</span>;
  return <span className="text-[11px] font-semibold text-muted-foreground/70">Not available here</span>;
}

export default function HealthConnections() {
  const { providers, connect, disconnect } = useHealth();
  const [pending, setPending] = useState(null);
  const anyAvailable = providers.some((p) => p.available());

  const onConfirm = async (categories) => {
    const p = pending;
    setPending(null);
    await connect(p.id, categories);
  };

  return (
    <section className="space-y-3">
      <div>
        <h2 className="font-heading text-base font-semibold">Health connections</h2>
        <p className="text-xs text-muted-foreground">Connect a platform to import real activity data. You choose what to share.</p>
      </div>
      {!anyAvailable && (
        <div className="flex gap-2 rounded-2xl bg-muted p-3 text-xs text-muted-foreground">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <p>Health connections need the BONTOU mobile app — HealthKit on iPhone or Health Connect on Android. They aren't available in this web preview, so no health data is shown as real.</p>
        </div>
      )}
      <div className="space-y-2">
        {providers.map((p) => (
          <div key={p.id} className="rounded-2xl bg-card border border-border p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <ProviderIcon id={p.id} />
                  <p className="text-sm font-semibold">{p.name}</p>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{p.desc}</p>
                <p className="text-[11px] text-muted-foreground mt-1">{p.platforms.join(" · ")}</p>
              </div>
              <StatusBadge connected={p.connected} available={p.available()} />
            </div>
            <div className="mt-3">
              {p.connected ? (
                <Button variant="outline" size="sm" onClick={() => disconnect(p.id)} aria-label={`Disconnect ${p.name}`}>
                  <Unplug className="w-4 h-4 mr-2" />Disconnect
                </Button>
              ) : (
                <Button size="sm" onClick={() => setPending(p)} disabled={!p.available()}>Connect</Button>
              )}
            </div>
            {p.connected && p.categories?.length > 0 && (
              <p className="text-[11px] text-muted-foreground mt-2">Sharing: {p.categories.map(categoryLabel).join(", ")}</p>
            )}
          </div>
        ))}
      </div>
      <PermissionSheet open={!!pending} onOpenChange={(o) => !o && setPending(null)} provider={pending} onConfirm={onConfirm} />
    </section>
  );
}