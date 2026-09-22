import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Loader2 } from "lucide-react";
import DynamicIcon from "@/lib/icons";

const XP = { trivial: 20, easy: 40, medium: 70, hard: 110, extreme: 160 };

const TEMPLATES = [
  {
    title: "Get fit", type: "everyday", icon: "Dumbbell", color: "emerald", difficulty: "medium",
    quests: [
      { title: "Walk 20 minutes", difficulty: "easy", verification_level: "low", repeatable: true },
      { title: "10 push-ups", difficulty: "medium", verification_level: "low", repeatable: true },
      { title: "Stretch for 5 minutes", difficulty: "easy", verification_level: "low", repeatable: true },
    ],
  },
  {
    title: "Read more", type: "everyday", icon: "BookOpen", color: "sky", difficulty: "easy",
    quests: [
      { title: "Read 10 pages", difficulty: "easy", verification_level: "low", repeatable: true },
      { title: "Summarize one chapter", difficulty: "medium", verification_level: "medium", repeatable: false },
    ],
  },
  {
    title: "Learn to code", type: "growth", icon: "Code", color: "violet", difficulty: "hard",
    quests: [
      { title: "Finish one lesson", difficulty: "medium", verification_level: "low", repeatable: true },
      { title: "Build a tiny project", difficulty: "hard", verification_level: "medium", repeatable: false },
      { title: "Read one dev article", difficulty: "easy", verification_level: "low", repeatable: true },
    ],
  },
  {
    title: "Calm mind", type: "everyday", icon: "Heart", color: "amber", difficulty: "easy",
    quests: [
      { title: "5 minutes of breathing", difficulty: "easy", verification_level: "low", repeatable: true },
      { title: "Journal one line", difficulty: "easy", verification_level: "low", repeatable: true },
    ],
  },
  {
    title: "Drink water", type: "everyday", icon: "Droplets", color: "teal", difficulty: "easy",
    quests: [
      { title: "Drink a glass now", difficulty: "trivial", verification_level: "low", repeatable: true },
      { title: "Hit 2 liters today", difficulty: "easy", verification_level: "low", repeatable: true },
    ],
  },
];

export default function TemplatesSheet({ open, onOpenChange, onCreated }) {
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");

  const apply = async (tpl) => {
    setBusy(tpl.title);
    setError("");
    try {
      const goal = await base44.entities.Goal.create({
        title: tpl.title,
        type: tpl.type,
        description: "",
        icon: tpl.icon,
        color: tpl.color,
        difficulty: tpl.difficulty,
        status: "active",
        ai_generated: false,
        quests_total: tpl.quests.length,
        quests_completed: 0,
      });
      await base44.entities.Quest.bulkCreate(
        tpl.quests.map((q) => ({
          goal_id: goal.id,
          title: q.title,
          description: "",
          xp_reward: XP[q.difficulty] ?? 40,
          difficulty: q.difficulty,
          verification_level: q.verification_level,
          status: "active",
          source: "manual",
          repeatable: q.repeatable,
        }))
      );
      onCreated?.(goal);
      onOpenChange(false);
    } catch (err) {
      setError(err.message || "Could not apply that template.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <Sheet open={open} onOpenChange={(o) => (o ? null : onOpenChange(false))}>
      <SheetContent side="bottom" className="rounded-t-3xl p-0 max-h-[90vh] overflow-y-auto overscroll-contain">
        <SheetHeader className="px-5 pt-5 pb-2 text-left">
          <SheetTitle className="font-heading text-lg">Start from a template</SheetTitle>
          <SheetDescription>One tap adds the goal and its quests. Tweak them anytime.</SheetDescription>
        </SheetHeader>
        <div className="px-5 pb-8 pt-2 space-y-3">
          {TEMPLATES.map((tpl) => (
            <button
              key={tpl.title}
              disabled={!!busy}
              onClick={() => apply(tpl)}
              className="w-full text-left rounded-2xl border border-border p-4 hover:border-foreground/15 disabled:opacity-60 flex items-center gap-3"
            >
              <div className="shrink-0 w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                <DynamicIcon name={tpl.icon} className="w-5 h-5 text-emerald-700" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{tpl.title}</p>
                <p className="text-sm text-muted-foreground">
                  {tpl.quests.length} quests · {tpl.type === "growth" ? "Growth" : "Everyday"}
                </p>
              </div>
              {busy === tpl.title ? <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /> : null}
            </button>
          ))}
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
      </SheetContent>
    </Sheet>
  );
}