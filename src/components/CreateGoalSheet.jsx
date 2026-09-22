import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Sparkles, Plus } from "lucide-react";
import DynamicIcon, { ICON_CHOICES } from "@/lib/icons";
import { COLOR_KEYS, colorOf } from "@/lib/goalColors";

export default function CreateGoalSheet({ open, onOpenChange, onCreated }) {
  const [mode, setMode] = useState(null); // null | "everyday" | "growth"
  const [title, setTitle] = useState("");
  const [icon, setIcon] = useState("Target");
  const [color, setColor] = useState("emerald");
  const [difficulty, setDifficulty] = useState("medium");
  const [idea, setIdea] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const close = () => {
    setMode(null);
    setTitle("");
    setIdea("");
    setError("");
    onOpenChange(false);
  };

  const createEveryday = async () => {
    if (title.trim().length < 2) {
      setError("Give your goal a name.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const goal = await base44.entities.Goal.create({
        title: title.trim(),
        type: "everyday",
        description: "",
        icon,
        color,
        difficulty,
        status: "active",
        ai_generated: false,
        quests_total: 0,
        quests_completed: 0,
      });
      onCreated?.(goal);
      close();
    } catch (err) {
      setError(err.message || "Could not create the goal.");
    } finally {
      setLoading(false);
    }
  };

  const generateGrowth = async () => {
    if (idea.trim().length < 2) {
      setError("Describe what you want to work toward.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await base44.functions.invoke("generateGoal", { idea: idea.trim() });
      onCreated?.(res.data.goal, res.data.quests);
      close();
    } catch (err) {
      setError(err.response?.data?.error || err.message || "AI could not build that goal. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={(o) => (o ? null : close())}>
      <SheetContent side="bottom" className="rounded-t-3xl p-0 max-h-[92vh] overflow-y-auto overscroll-contain">
        <SheetHeader className="px-5 pt-5 pb-2 text-left">
          <SheetTitle className="font-heading text-lg">New goal</SheetTitle>
          <SheetDescription>Pick how you want to play. No schedules, just opportunities.</SheetDescription>
        </SheetHeader>

        <div className="px-5 pb-8 pt-2">
          {!mode && (
            <div className="grid grid-cols-1 gap-3">
              <button
                onClick={() => setMode("everyday")}
                className="text-left rounded-2xl border border-border p-4 hover:border-foreground/15"
              >
                <p className="font-medium">Everyday goal</p>
                <p className="text-sm text-muted-foreground mt-0.5">Something you want to repeat, like gym or reading. You choose when.</p>
              </button>
              <button
                onClick={() => setMode("growth")}
                className="text-left rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 hover:border-emerald-300"
              >
                <p className="font-medium flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600" /> Growth goal
                </p>
                <p className="text-sm text-muted-foreground mt-0.5">A bigger ambition. AI breaks it into flexible quests for you.</p>
              </button>
            </div>
          )}

          {mode === "everyday" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="g-title">Name</Label>
                <Input id="g-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Gym, Read, Pray..." />
              </div>
              <div className="space-y-2">
                <Label>Icon</Label>
                <div className="flex flex-wrap gap-2">
                  {ICON_CHOICES.slice(0, 16).map((ic) => (
                    <button
                      key={ic}
                      onClick={() => setIcon(ic)}
                      className={`w-11 h-11 rounded-lg flex items-center justify-center border ${
                        icon === ic ? "border-foreground bg-foreground text-background" : "border-border"
                      }`}
                    >
                      <DynamicIcon name={ic} className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Color</Label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_KEYS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className={`w-11 h-11 rounded-full ${colorOf(c).dot} ${color === c ? "ring-2 ring-offset-2 ring-foreground" : ""}`}
                    />
                  ))}
                </div>
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button className="w-full h-12 font-medium" onClick={createEveryday} disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                Create goal
              </Button>
            </div>
          )}

          {mode === "growth" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="g-idea">What do you want to work toward?</Label>
                <Textarea
                  id="g-idea"
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  placeholder="Learn Spanish, get into drawing, build a small app..."
                  rows={3}
                  className="resize-none"
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button className="w-full h-12 font-medium" onClick={generateGrowth} disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Building quests...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" /> Generate goal & quests
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}