import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";
import { seedStarterGoals } from "../../shared/seedGoals.ts";

// Ensures the authenticated user has a UserProfile, and seeds their personal
// starter goals once (new accounts, or existing accounts that were never seeded).
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    let profile = (await base44.asServiceRole.entities.UserProfile.filter({ user_id: user.id }))[0];

    if (!profile) {
      const baseName = (user.full_name || user.email || "player")
        .split("@")[0]
        .replace(/[^a-zA-Z0-9_]/g, "")
        .slice(0, 14) || "player";
      const username = `${baseName}${Math.floor(Math.random() * 900 + 100)}`;
      const today = new Date().toISOString().slice(0, 10);

      profile = await base44.asServiceRole.entities.UserProfile.create({
        user_id: user.id,
        username,
        avatar_color: "emerald",
        xp_total: 0,
        level: 1,
        xp_into_level: 0,
        xp_for_next: 120,
        goals_completed: 0,
        quests_completed: 0,
        streak_days: 0,
        leaderboard_opt_in: true,
        last_active_date: today,
        starter_seeded: false,
      });
    }

    // Seed the personal starter goals once. Runs as the user so goals/quests
    // are owned by them (RLS). Non-fatal: retries on the next load if it fails.
    if (!profile.starter_seeded) {
      try {
        await seedStarterGoals(base44);
        await base44.asServiceRole.entities.UserProfile.update(profile.id, {
          starter_seeded: true,
        });
        profile.starter_seeded = true;
      } catch (e) {
        console.error("Starter goal seeding failed:", e);
      }
    }

    return Response.json({ profile });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}