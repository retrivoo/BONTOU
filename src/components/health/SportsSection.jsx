import { useHealth } from "@/lib/health/HealthContext";
import EmptyState from "@/components/EmptyState";
import { Footprints, Bike, Waves, Dumbbell, Move, Trophy } from "lucide-react";

const SPORTS = [
  { id: "running", label: "Running", Icon: Footprints },
  { id: "walking", label: "Walking", Icon: Move },
  { id: "cycling", label: "Cycling", Icon: Bike },
  { id: "swimming", label: "Swimming", Icon: Waves },
  { id: "gym", label: "Gym", Icon: Dumbbell },
  { id: "strength", label: "Strength", Icon: Trophy },
];

export default function SportsSection() {
  const { workouts } = useHealth();
  return (
    <section className="space-y-3">
      <div>
        <h2 className="font-heading text-base font-semibold">Sports & activities</h2>
        <p className="text-xs text-muted-foreground">Supported activity types.</p>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {SPORTS.map((s) => (
          <div key={s.id} className="rounded-2xl bg-card border border-border p-3 flex flex-col items-center gap-1.5">
            <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center">
              <s.Icon className="w-5 h-5 text-foreground" />
            </div>
            <span className="text-xs font-medium">{s.label}</span>
          </div>
        ))}
      </div>
      <div>
        <h3 className="text-sm font-semibold mb-2">Imported sessions</h3>
        {(!workouts || workouts.length === 0) ? (
          <EmptyState
            icon={Dumbbell}
            title="No imported workouts"
            hint="Workouts detected from a connected health platform appear here with distance, duration, pace, calories and heart rate where available."
          />
        ) : (
          <div className="space-y-2">
            {workouts.map((w) => (
              <div key={w.id} className="rounded-2xl bg-card border border-border p-3 text-sm">
                <p className="font-medium">{w.type || "Workout"}</p>
                <p className="text-xs text-muted-foreground">{w.source}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}