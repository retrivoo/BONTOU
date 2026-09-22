import { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import GoalCard from "@/components/GoalCard";
import EmptyState from "@/components/EmptyState";
import CreateGoalSheet from "@/components/CreateGoalSheet";
import { Button } from "@/components/ui/button";
import { Plus, Target, Loader2, LayoutGrid } from "lucide-react";
import TemplatesSheet from "@/components/TemplatesSheet";

export default function Goals() {
  const [goals, setGoals] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const g = await base44.entities.Goal.filter({ status: "active" }, "-created_date");
      setGoals(g || []);
    } catch (e) {
      setGoals([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onCreated = (goal) => {
    if (goal) setGoals((gs) => [goal, ...(gs || [])]);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">Goals</h1>
          <p className="text-sm text-muted-foreground">Your own pace. Your own time.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="rounded-full h-10 w-10" aria-label="Goal templates" onClick={() => setTemplatesOpen(true)}>
            <LayoutGrid className="w-5 h-5" />
          </Button>
          <Button size="icon" className="rounded-full h-10 w-10" aria-label="New goal" onClick={() => setCreateOpen(true)}>
            <Plus className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {goals === null ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No goals yet"
          hint="Add an everyday goal or let AI build a growth goal with flexible quests."
          action={<Button className="h-11" onClick={() => setCreateOpen(true)}>New goal</Button>}
        />
      ) : (
        <div className="space-y-3">
          {goals.map((g) => (
            <GoalCard key={g.id} goal={g} />
          ))}
        </div>
      )}

      <CreateGoalSheet open={createOpen} onOpenChange={setCreateOpen} onCreated={onCreated} />
      <TemplatesSheet open={templatesOpen} onOpenChange={setTemplatesOpen} onCreated={onCreated} />
    </div>
  );
}