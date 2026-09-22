import { Flame, Snowflake } from "lucide-react";
import XpBar from "@/components/XpBar";

function isoWeek(d) {
  const date = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dayNum = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - dayNum + 3);
  const firstThursday = date.getTime();
  date.setUTCMonth(0, 1);
  if (date.getUTCDay() !== 4) date.setUTCMonth(0, 1 + ((4 - date.getUTCDay()) + 7) % 7);
  return date.getUTCFullYear() + "-W" + String(1 + Math.ceil((firstThursday - date.getTime()) / 604800000)).padStart(2, "0");
}

export default function LevelHeader({ profile }) {
  if (!profile) return null;
  const into = profile.xp_into_level || 0;
  const next = profile.xp_for_next || 120;
  return (
    <div className="rounded-3xl bg-slate-900 text-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">Level {profile.level || 1}</p>
          <p className="font-heading text-3xl font-bold mt-0.5">
            {into.toLocaleString()} <span className="text-white/40 text-lg font-medium">/ {next.toLocaleString()} XP</span>
          </p>
          <p className="text-xs text-white/50 mt-1">{(profile.xp_total || 0).toLocaleString()} XP total</p>
        </div>
        <div className="flex items-center gap-1.5">
          {(profile.streak_days || 0) > 0 && (
            <div className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
              <Flame className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-semibold">{profile.streak_days}</span>
            </div>
          )}
          {profile.last_freeze_week !== isoWeek(new Date()) && (
            <div className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1.5" title="Streak freeze ready this week">
              <Snowflake className="w-4 h-4 text-sky-300" />
            </div>
          )}
        </div>
      </div>
      <XpBar into={into} total={next} className="mt-4 bg-white/15" />
    </div>
  );
}