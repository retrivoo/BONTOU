import { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import DynamicIcon from "@/lib/icons";
import { HEALTH_CATEGORIES } from "@/lib/health/categories";

export default function PermissionSheet({ open, onOpenChange, provider, onConfirm }) {
  const [selected, setSelected] = useState({});
  useEffect(() => { setSelected({}); }, [provider?.id, open]);

  const cats = HEALTH_CATEGORIES.filter((c) => (provider?.supportedCategories || []).includes(c.id));
  const toggle = (id) => setSelected((s) => ({ ...s, [id]: !s[id] }));
  const chosen = cats.filter((c) => selected[c.id]).map((c) => c.id);
  const anyChosen = chosen.length > 0;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-3xl p-0 max-h-[80vh] overflow-y-auto overscroll-contain">
        <SheetHeader className="px-5 pt-5 pb-2 text-left">
          <SheetTitle className="font-heading text-lg">Connect {provider?.name}</SheetTitle>
          <SheetDescription>Choose what BONTOU may read. You can revoke access anytime. No data is shared until you allow it.</SheetDescription>
        </SheetHeader>
        <div className="px-3 pb-2 space-y-1">
          {cats.map((c) => (
            <div key={c.id} className="flex items-center gap-3 px-2 py-2.5 rounded-xl">
              <DynamicIcon name={c.icon} className="w-5 h-5 text-muted-foreground" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{c.label}</p>
                <p className="text-xs text-muted-foreground">{c.desc}</p>
              </div>
              <Switch checked={!!selected[c.id]} onCheckedChange={() => toggle(c.id)} aria-label={c.label} />
            </div>
          ))}
        </div>
        <div className="px-5 pb-6">
          <Button className="w-full h-11" onClick={() => onConfirm(chosen)} disabled={!anyChosen}>
            Allow access{anyChosen ? ` · ${chosen.length}` : ""}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}