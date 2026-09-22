import { useHealth } from "@/lib/health/HealthContext";
import { HEALTH_CATEGORIES } from "@/lib/health/categories";
import MetricCard from "@/components/health/MetricCard";
import EmptyState from "@/components/EmptyState";
import { Activity } from "lucide-react";

export default function FitnessDashboard() {
  const { metrics, anyConnected } = useHealth();
  const hasData = anyConnected && metrics && (metrics.today || metrics.week);
  if (!hasData) {
    return (
      <section className="space-y-2">
        <h2 className="font-heading text-base font-semibold">Fitness</h2>
        <EmptyState
          icon={Activity}
          title="No activity data yet"
          hint="Connect a health service to see steps, distance, calories, heart rate and workouts — using only real imported data."
        />
      </section>
    );
  }
  const today = metrics.today || {};
  const todayCats = HEALTH_CATEGORIES.filter((c) => today[c.id]);
  return (
    <section className="space-y-3">
      <h2 className="font-heading text-base font-semibold">Fitness</h2>
      <div>
        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Today</p>
        <div className="grid grid-cols-2 gap-2">
          {todayCats.length ? todayCats.map((c) => (
            <MetricCard key={c.id} label={c.label} value={today[c.id].value} unit={today[c.id].unit} source={today[c.id].source} />
          )) : <p className="text-sm text-muted-foreground">No data for today yet.</p>}
        </div>
      </div>
      <WeekSummary metrics={metrics} />
    </section>
  );
}

function WeekSummary({ metrics }) {
  const week = metrics.week || {};
  if (!week.steps && !week.workouts && !week.distance) return null;
  return (
    <div>
      <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2 mt-1">This week</p>
      <div className="grid grid-cols-3 gap-2">
        <MetricCard label="Steps" value={week.steps?.value} unit={week.steps?.unit} source={week.steps?.source} />
        <MetricCard label="Workouts" value={week.workouts?.value} source={week.workouts?.source} />
        <MetricCard label="Distance" value={week.distance?.value} unit={week.distance?.unit} source={week.distance?.source} />
      </div>
    </div>
  );
}