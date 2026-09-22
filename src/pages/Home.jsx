import { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { useProfile } from "@/lib/ProfileContext";
import LevelHeader from "@/components/LevelHeader";
import QuestCard from "@/components/QuestCard";
import EmptyState from "@/components/EmptyState";
import CoachSheet from "@/components/CoachSheet";
import CompleteQuestSheet from "@/components/CompleteQuestSheet";
import { Button } from "@/components/ui/button";
import { Wand2, Target, Loader2, ChevronDown, Check } from "lucide-react";
import { Link } from "react-router-dom";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

const FILTER_OPTIONS = (goals) => [
  { value: "all", label: "All quests" },
  ...goals.map((g) => ({ value: `goal:${g.id}`, label: `Goal: ${g.title}` })),
  { value: "diff:easy", label: "Easy" },
  { value: "diff:medium", label: "Medium" },
  { value: "diff:hard", label: "Hard" },
  { value: "diff:extreme", label: "Extreme" },
  { value: "ver:low", label: "Self-report" },
  { value: "ver:medium", label: "Describe it" },
  { value: "ver:high", label: "Show proof" },
];

const filterLabel = (filter, goals) => FILTER_OPTIONS(goals).find((o) => o.value === filter)?.label || "Filter";

export default function Home() {
  const { profile, refresh } = useProfile();
  const [quests, setQuests] = useState(null);
  const [goals, setGoals] = useState([]);
  const [coachOpen, setCoachOpen] = useState(false);
  const [active, setActive] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const [q, g] = await Promise.all([
        base44.entities.Quest.filter({ status: "active" }, "-created_date", 50),
        base44.entities.Goal.filter({ status: "active" }),
      ]);
      setQuests(q || []);
      setGoals(g || []);
    } catch (e) {
      setQuests([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const goalMap = Object.fromEntries((goals || []).map((g) => [g.id, g]));

  const [filter, setFilter] = useState("all");
  const filtered = (quests || []).filter((q) => {
    if (filter === "all") return true;
    if (filter.startsWith("goal:")) return q.goal_id === filter.slice(5);
    if (filter.startsWith("diff:")) return q.difficulty === filter.slice(5);
    if (filter.startsWith("ver:")) return q.verification_level === filter.slice(4);
    return true;
  });

  const onSelect = (q) => {
    setActive(q);
    setSheetOpen(true);
  };
  const onDone = (info) => {
    if (info?.optimistic && info?.quest) {
      setQuests((qs) => (qs || []).filter((q) => q.id !== info.quest.id));
      refresh();
    } else if (info?.rollback && info?.quest) {
      setQuests((qs) => [info.quest, ...(qs || [])]);
    } else {
      load();
      refresh();
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight">BONTOU</h1>
        <p className="text-sm text-muted-foreground">Things you can take on today.</p>
      </div>

      <LevelHeader profile={profile} />

      <Button variant="outline" className="w-full h-11" onClick={() => setCoachOpen(true)}>
        <Wand2 className="w-4 h-4 mr-2 text-emerald-600" /> Ask the coach
      </Button>

      <div>
        <h2 className="font-heading text-base font-semibold mb-3">Opportunities</h2>
        {quests === null ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : quests.length === 0 ? (
          <EmptyState
            icon={Target}
            title="No quests yet"
            hint="Create a goal and AI will craft flexible quests, or ask the coach for a quick suggestion."
            action={
              <Link to="/goals">
                <Button className="h-11">Add a goal</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            <button
              onClick={() => setFilterOpen(true)}
              className="h-9 w-full bg-card rounded-md border border-input px-3 text-left text-sm flex items-center justify-between"
            >
              <span className="truncate">{filterLabel(filter, goals)}</span>
              <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 ml-2" />
            </button>
            <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
              <SheetContent side="bottom" className="rounded-t-3xl p-0 max-h-[80vh] overflow-y-auto overscroll-contain">
                <SheetHeader className="px-5 pt-5 pb-2 text-left">
                  <SheetTitle className="font-heading text-lg">Filter quests</SheetTitle>
                </SheetHeader>
                <div className="px-2 pb-6 pt-1">
                  {FILTER_OPTIONS(goals).map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => {
                        setFilter(opt.value);
                        setFilterOpen(false);
                      }}
                      className={`w-full text-left px-4 py-3 rounded-xl text-sm flex items-center justify-between ${
                        filter === opt.value ? "bg-muted font-medium" : "hover:bg-muted/60"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {filter === opt.value && <Check className="w-4 h-4 text-emerald-600" />}
                    </button>
                  ))}
                </div>
              </SheetContent>
            </Sheet>

            {filtered.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground py-8">No quests match this filter.</p>
            ) : (
              filtered.map((q) => (
                <QuestCard key={q.id} quest={q} goal={goalMap[q.goal_id]} onSelect={onSelect} />
              ))
            )}
          </div>
        )}
      </div>

      <CoachSheet open={coachOpen} onOpenChange={setCoachOpen} onNewQuest={(q) => setQuests((qs) => [q, ...(qs || [])])} />
      <CompleteQuestSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        quest={active}
        onDone={onDone}
      />
    </div>
  );
}