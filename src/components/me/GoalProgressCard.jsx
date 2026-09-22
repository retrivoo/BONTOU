import DynamicIcon from "@/lib/icons";
import { colorOf } from "@/lib/goalColors";

export default function GoalProgressCard({ goal }) {
  const c = colorOf(goal.color);
  const done = goal.quests_completed || 0;
  const total = goal.quests_total || 0;
  const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : null;
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-card border border-border p-3">
      <div className={`w-9 h-9 rounded-xl ${c.dot} text-white flex items-center justify-center shrink-0`}>
        <DynamicIcon name={goal.icon} className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{goal.title}</p>
        <p className="text-xs text-muted-foreground">
          {total > 0 ? `${done} / ${total} quests` : `${done} completed`}
        </p>
      </div>
      {pct !== null && <span className="text-xs font-semibold text-muted-foreground">{pct}%</span>}
    </div>
  );
}