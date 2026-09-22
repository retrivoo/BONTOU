import { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { useProfile } from "@/lib/ProfileContext";
import { HealthProvider } from "@/lib/health/HealthContext";
import MeProfile from "@/components/me/MeProfile";
import FitnessDashboard from "@/components/health/FitnessDashboard";
import SportsSection from "@/components/health/SportsSection";
import HealthConnections from "@/components/health/HealthConnections";

function MeContent() {
  const { profile } = useProfile();
  const [goals, setGoals] = useState(null);

  const load = useCallback(async () => {
    try {
      const g = await base44.entities.Goal.filter({ status: "active" });
      setGoals(g || []);
    } catch {
      setGoals([]);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight">Me</h1>
        <p className="text-sm text-muted-foreground">Your BONTOU progress, fitness and connected health.</p>
      </div>
      <MeProfile profile={profile} goals={goals} />
      <FitnessDashboard />
      <SportsSection />
      <HealthConnections />
      <p className="text-xs text-muted-foreground leading-relaxed px-1">
        Health data is private. It never appears on the public leaderboard — only your BONTOU XP and level do.
      </p>
    </div>
  );
}

export default function Me() {
  return (
    <HealthProvider>
      <MeContent />
    </HealthProvider>
  );
}