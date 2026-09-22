import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import DynamicIcon from "@/lib/icons";
import { colorOf } from "@/lib/goalColors";
import QuestCard from "@/components/QuestCard";
import EmptyState from "@/components/EmptyState";
import CompleteQuestSheet from "@/components/CompleteQuestSheet";
import CreateQuestSheet from "@/components/CreateQuestSheet";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, Sparkles, Trash2, CheckCircle2, Plus } from "lucide-react";
import { useProfile } from "@/lib/ProfileContext";

export default function GoalDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refresh } = useProfile();
  const [goal, setGoal] = useState(null);
  const [quests, setQuests] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [active, setActive] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const g = await base44.entities.Goal.get(id);
      setGoal(g);
      const q = await base44.entities.Quest.filter({ goal_id: id }, "-created_date");
      setQuests(q || []);
    } catch (e) {
      setGoal(null);
      setQuests([]);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const generateMore = async () => {
    setLoadingMore(true);
    try {
      await base44.functions.invoke("generateQuest", { goal_id: id, count: 3 });
      await load();
    } catch (err) {
      alert(err.response?.data?.error || "Could not generate quests right now.");
    } finally {
      setLoadingMore(false);
    }
  };

  const removeGoal = async () => {
    if (!confirm("Delete this goal and its quests?")) return;
    try {
      const qs = quests || [];
      for (const q of qs) await base44.entities.Quest.delete(q.id);
      await base44.entities.Goal.delete(id);
      navigate("/goals");
    } catch (e) {
      alert("Could not delete the goal.");
    }
  };

  const color = colorOf(goal?.color);
  const activeQuests = (quests || []).filter((q) => q.status === "active");
  const doneQuests = (quests || []).filter((q) => q.status === "completed");

  if (!goal) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Link to="/goals" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4 mr-1" /> Goals
        </Link>
        <button onClick={removeGoal} aria-label="Delete goal" className="text-muted-foreground hover:text-destructive">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className={`rounded-3xl ${color.soft} p-5`}>
        <div className={`w-12 h-12 rounded-2xl bg-white flex items-center justify-center mb-3`}>
          <DynamicIcon name={goal.icon || "Target"} className={`w-6 h-6 ${color.text}`} />
        </div>
        <h1 className="font-heading text-2xl font-bold">{goal.title}</h1>
        {goal.description && <p className="text-sm text-muted-foreground mt-1.5">{goal.description}</p>}
        <div className="flex items-center gap-3 mt-3 text-sm">
          <span className={`font-semibold ${color.text}`}>{goal.type === "growth" ? "Growth" : "Everyday"}</span>
          {goal.quests_total > 0 && (
            <span className="text-muted-foreground">{goal.quests_completed || 0} of {goal.quests_total} done</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" className="h-11" onClick={generateMore} disabled={loadingMore}>
          {loadingMore ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2 text-emerald-600" />}
          Generate
        </Button>
        <Button variant="outline" className="h-11" onClick={() => setCreateOpen(true)}>
          <Plus className="w-4 h-4 mr-2" /> Add quest
        </Button>
      </div>

      <div>
        <h2 className="font-heading text-base font-semibold mb-3">Quests</h2>
        {quests === null ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : activeQuests.length === 0 && doneQuests.length === 0 ? (
          <EmptyState icon={Sparkles} title="No quests yet" hint="Generate a few flexible quests to get started." />
        ) : (
          <div className="space-y-3">
            {activeQuests.map((q) => (
              <QuestCard key={q.id} quest={q} goal={goal} onSelect={(qq) => { setActive(qq); setSheetOpen(true); }} />
            ))}
            {doneQuests.length > 0 && (
              <div className="pt-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Completed</p>
                <div className="space-y-2">
                  {doneQuests.map((q) => (
                    <div key={q.id} className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 opacity-70">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span className="text-sm line-through text-muted-foreground">{q.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <CompleteQuestSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        quest={active}
        onDone={() => { load(); refresh(); }}
      />
      <CreateQuestSheet open={createOpen} onOpenChange={setCreateOpen} goal={goal} onCreated={load} />
    </div>
  );
}