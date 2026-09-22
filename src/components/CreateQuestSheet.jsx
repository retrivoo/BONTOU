import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Plus } from "lucide-react";
import { questXpClient } from "@/lib/xpClient";

const DIFFS = [
  { v: "trivial", label: "Quick" },
  { v: "easy", label: "Easy" },
  { v: "medium", label: "Medium" },
  { v: "hard", label: "Hard" },
  { v: "extreme", label: "Extreme" },
];
const VERIFY = [
  { v: "low", label: "Self-report" },
  { v: "medium", label: "Describe it" },
  { v: "high", label: "Show proof" },
];

export default function CreateQuestSheet({ open, onOpenChange, goal, onCreated }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState("easy");
  const [verify, setVerify] = useState("low");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const close = () => {
    setTitle("");
    setDescription("");
    setError("");
    onOpenChange(false);
  };

  const create = async () => {
    if (title.trim().length < 2) {
      setError("Give the quest a name.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await base44.entities.Quest.create({
        goal_id: goal.id,
        title: title.trim(),
        description: description.trim(),
        xp_reward: questXpClient(difficulty, verify),
        difficulty,
        verification_level: verify,
        status: "active",
        source: "manual",
        repeatable: goal.type === "everyday",
      });
      await base44.entities.Goal.update(goal.id, { quests_total: (goal.quests_total || 0) + 1 });
      onCreated?.();
      close();
    } catch (err) {
      setError(err.message || "Could not add the quest.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={(o) => (o ? null : close())}>
      <SheetContent side="bottom" className="rounded-t-3xl p-0 max-h-[90vh] overflow-y-auto overscroll-contain">
        <SheetHeader className="px-5 pt-5 pb-2 text-left">
          <SheetTitle className="font-heading text-lg">Add a quest</SheetTitle>
          <SheetDescription>A small challenge for this goal. You decide when to do it.</SheetDescription>
        </SheetHeader>
        <div className="px-5 pb-8 pt-2 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="q-title">What is it</Label>
            <Input id="q-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Go for a run, read a chapter..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="q-desc">Details (optional)</Label>
            <Textarea id="q-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="resize-none" />
          </div>
          <div className="space-y-2">
            <Label>Difficulty</Label>
            <div className="flex flex-wrap gap-2">
              {DIFFS.map((d) => (
                <button
                  key={d.v}
                  onClick={() => setDifficulty(d.v)}
                  className={`text-xs font-medium rounded-full px-3 py-1.5 border ${difficulty === d.v ? "border-foreground bg-foreground text-background" : "border-border"}`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Verification</Label>
            <div className="flex flex-wrap gap-2">
              {VERIFY.map((v) => (
                <button
                  key={v.v}
                  onClick={() => setVerify(v.v)}
                  className={`text-xs font-medium rounded-full px-3 py-1.5 border ${verify === v.v ? "border-foreground bg-foreground text-background" : "border-border"}`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button className="w-full h-12 font-medium" onClick={create} disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
            Add quest (+{questXpClient(difficulty, verify)} XP)
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}