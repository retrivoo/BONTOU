import DynamicIcon from "@/lib/icons";
import { colorOf } from "@/lib/goalColors";

const DIFF = {
  trivial: { label: "Quick", cls: "bg-emerald-100 text-emerald-700" },
  easy: { label: "Easy", cls: "bg-emerald-100 text-emerald-700" },
  medium: { label: "Medium", cls: "bg-amber-100 text-amber-700" },
  hard: { label: "Hard", cls: "bg-rose-100 text-rose-700" },
  extreme: { label: "Extreme", cls: "bg-rose-100 text-rose-700" },
};

const VERIFY = { low: "Self-report", medium: "Describe it", high: "Show proof" };

export default function QuestCard({ quest, goal, onSelect }) {
  const color = colorOf(goal?.color);
  const diff = DIFF[quest.difficulty] || DIFF.medium;
  return (
    <button
      onClick={() => onSelect(quest)}
      className="w-full text-left rounded-2xl border border-border bg-card p-4 active:scale-[0.99] transition-transform hover:border-foreground/15"
    >
      <div className="flex items-start gap-3">
        <div className={`shrink-0 w-10 h-10 rounded-xl ${color.soft} flex items-center justify-center`}>
          <DynamicIcon name={goal?.icon || "Target"} className={`w-5 h-5 ${color.text}`} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-medium text-foreground leading-snug">{quest.title}</p>
          {quest.description && (
            <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">{quest.description}</p>
          )}
          <div className="flex items-center gap-2 mt-2.5">
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${diff.cls}`}>{diff.label}</span>
            <span className="text-[11px] text-muted-foreground">{VERIFY[quest.verification_level] || "Self-report"}</span>
            {quest.source === "ai" && (
              <span className="text-[11px] text-muted-foreground">AI</span>
            )}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-heading font-bold text-emerald-600">+{quest.xp_reward}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide">XP</p>
        </div>
      </div>
    </button>
  );
}