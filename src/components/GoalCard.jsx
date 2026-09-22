import { Link } from "react-router-dom";
import DynamicIcon from "@/lib/icons";
import { colorOf } from "@/lib/goalColors";

export default function GoalCard({ goal }) {
  const color = colorOf(goal.color);
  return (
    <Link
      to={`/goals/${goal.id}`}
      className="block rounded-2xl border border-border bg-card p-4 active:scale-[0.99] transition-transform hover:border-foreground/15"
    >
      <div className="flex items-center gap-3">
        <div className={`shrink-0 w-11 h-11 rounded-xl ${color.soft} flex items-center justify-center`}>
          <DynamicIcon name={goal.icon || "Target"} className={`w-5 h-5 ${color.text}`} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-medium text-foreground truncate">{goal.title}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className={`text-[10px] font-semibold uppercase tracking-wide ${color.text}`}>
              {goal.type === "growth" ? "Growth" : "Everyday"}
            </span>
            {goal.quests_total > 0 && (
              <span className="text-[11px] text-muted-foreground">
                {goal.quests_completed || 0}/{goal.quests_total} quests
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}