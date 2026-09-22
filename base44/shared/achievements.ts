// Achievement engine. Runs server-side after XP is awarded.
// Grants only achievements the user newly qualifies for (never duplicates).

export async function checkAndGrantAchievements(base44, userId, stats) {
  try {
    const achievements = await base44.asServiceRole.entities.Achievement.list();
    const granted = await base44.asServiceRole.entities.UserAchievement.filter({ user_id: userId });
    const grantedSlugs = new Set((granted || []).map((g) => g.slug));

    const qualifies = (a) => {
      const v = a.condition_value || 1;
      switch (a.condition_type) {
        case "first_quest":
        case "quests_completed":
          return (stats.quests_completed || 0) >= v;
        case "first_goal":
          return (stats.goals_count || 0) >= 1;
        case "growth_goals":
          return (stats.growth_goals_count || 0) >= v;
        case "level_reached":
          return (stats.level || 1) >= v;
        case "hard_quest":
          return !!stats.hard_quest_done;
        case "streak":
          return (stats.streak || 0) >= v;
        default:
          return false;
      }
    };

    const newlyUnlocked = [];
    for (const a of achievements) {
      if (grantedSlugs.has(a.slug)) continue;
      if (qualifies(a)) {
        await base44.asServiceRole.entities.UserAchievement.create({
          achievement_id: a.id,
          user_id: userId,
          slug: a.slug,
        });
        newlyUnlocked.push({ slug: a.slug, name: a.name, icon: a.icon, tier: a.tier });
      }
    }
    return newlyUnlocked;
  } catch (e) {
    return [];
  }
}