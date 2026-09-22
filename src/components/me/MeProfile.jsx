import { Loader2 } from "lucide-react";
import GoalProgressCard from "@/components/me/GoalProgressCard";

function Stat({ label, value }) {
  return (
    <div className="rounded-xl bg-white/10 py-2">
      <p className="font-heading text-lg font-bold">{value}</p>
      <p className="text-[11px] text-white/50">{label}</p>
    </div>
  );
}

export default function MeProfile({ profile, goals }) {
  if (!profile) {
    return <div className="flex justify-center py-6"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>;
  }
  return (
    <section className="space-y-4">
      <div className="rounded-3xl bg-slate-900 text-white p-5">
        <p className="text-xs uppercase tracking-wider text-emerald-400">Level {profile.level || 1}</p>
        <h2 className="font-heading text-xl font-bold">{profile.username || "You"}</h2>
        <div className="grid grid-cols-3 gap-2 mt-4 text-center">
          <Stat label="Total XP" value={(profile.xp_total || 0).toLocaleString()} />
          <Stat label="Goals done" value={profile.goals_completed || 0} />
          <Stat label="Quests done" value={profile.quests_completed || 0} />
        </div>
      </div>
      <div>
        <h3 className="font-heading text-base font-semibold mb-2">Progress by goal</h3>
        {goals === null ? (
          <div className="flex justify-center py-6"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
        ) : goals.length === 0 ? (
          <p className="text-sm text-muted-foreground">No active goals yet.</p>
        ) : (
          <div className="space-y-2">
            {goals.map((g) => <GoalProgressCard key={g.id} goal={g} />)}
          </div>
        )}
      </div>
    </section>
  );
}