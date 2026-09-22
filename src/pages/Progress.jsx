import { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { useProfile } from "@/lib/ProfileContext";
import LevelHeader from "@/components/LevelHeader";
import EmptyState from "@/components/EmptyState";
import DynamicIcon from "@/lib/icons";
import { Trophy, Loader2, Lock, Sparkles } from "lucide-react";

const TIER = {
  bronze: "bg-amber-100 text-amber-700 border-amber-200",
  silver: "bg-slate-100 text-slate-600 border-slate-200",
  gold: "bg-yellow-100 text-yellow-700 border-yellow-200",
  platinum: "bg-cyan-50 text-cyan-700 border-cyan-200",
};

export default function Progress() {
  const { profile } = useProfile();
  const [achievements, setAchievements] = useState(null);
  const [granted, setGranted] = useState([]);

  const load = useCallback(async () => {
    try {
      const [all, mine] = await Promise.all([
        base44.entities.Achievement.list(),
        base44.entities.UserAchievement.filter({}),
      ]);
      setAchievements(all || []);
      setGranted((mine || []).map((g) => g.slug));
    } catch (e) {
      setAchievements([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const unlocked = (achievements || []).filter((a) => granted.includes(a.slug));
  const locked = (achievements || []).filter((a) => !granted.includes(a.slug));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight">Progress</h1>
        <p className="text-sm text-muted-foreground">Your growth at a glance.</p>
      </div>

      <LevelHeader profile={profile} />

      <div className="grid grid-cols-2 gap-3">
        <Stat label="Total XP" value={(profile?.xp_total || 0).toLocaleString()} />
        <Stat label="Quests done" value={profile?.quests_completed || 0} />
        <Stat label="Streak" value={`${profile?.streak_days || 0}d`} />
        <Stat label="Achievements" value={`${unlocked.length}/${(achievements || []).length}`} />
      </div>

      <RecapCard />

      <div>
        <h2 className="font-heading text-base font-semibold mb-3">Achievements</h2>
        {achievements === null ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : achievements.length === 0 ? (
          <EmptyState icon={Trophy} title="No achievements yet" hint="Complete quests to start unlocking milestones." />
        ) : (
          <div className="space-y-4">
            {unlocked.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {unlocked.map((a) => (
                  <AchievementTile key={a.id} a={a} unlocked />
                ))}
              </div>
            )}
            {locked.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Locked</p>
                <div className="grid grid-cols-2 gap-3">
                  {locked.map((a) => (
                    <AchievementTile key={a.id} a={a} unlocked={false} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function RecapCard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await base44.functions.invoke("weeklyRecap", {});
      setData(res.data);
    } catch (e) {
      setError(e.response?.data?.error || "Could not generate recap.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="font-heading text-base font-semibold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-500" /> Weekly recap
        </h2>
        {!data && !loading && (
          <button onClick={generate} className="text-xs font-medium text-emerald-600">Generate</button>
        )}
      </div>
      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
          <Loader2 className="w-4 h-4 animate-spin" /> Summarizing your week...
        </div>
      ) : data ? (
        <div className="space-y-2 text-sm">
          <div className="flex gap-3 text-xs text-muted-foreground">
            <span>{data.quests_week} quests</span><span>·</span><span>{data.xp_week} XP</span>
          </div>
          <p>{data.recap}</p>
          <p className="text-emerald-700">{data.highlight}</p>
          <p className="text-muted-foreground">{data.nudge}</p>
          <button onClick={generate} className="text-xs font-medium text-emerald-600 mt-1">Regenerate</button>
        </div>
      ) : error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : (
        <p className="text-sm text-muted-foreground">Get an AI summary of your last 7 days.</p>
      )}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <p className="font-heading text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}

function AchievementTile({ a, unlocked }) {
  return (
    <div className={`rounded-2xl border p-4 ${unlocked ? TIER[a.tier] || TIER.bronze : "border-border bg-muted/40"}`}>
      <div className="flex items-center justify-between">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${unlocked ? "bg-white/60" : "bg-muted"}`}>
          {unlocked ? (
            <DynamicIcon name={a.icon || "Trophy"} className="w-5 h-5" />
          ) : (
            <Lock className="w-4 h-4 text-muted-foreground" />
          )}
        </div>
      </div>
      <p className={`font-medium text-sm mt-2.5 ${unlocked ? "" : "text-muted-foreground"}`}>{a.name}</p>
      <p className={`text-xs mt-0.5 ${unlocked ? "opacity-80" : "text-muted-foreground"}`}>{a.description}</p>
    </div>
  );
}