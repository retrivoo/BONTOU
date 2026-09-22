import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";

// Account deletion: removes all of the user's app data. Attempts to remove the
// auth account too. Idempotent — safe to call even if some data is already gone.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const userId = user.id;

    await base44.asServiceRole.entities.UserProfile.deleteMany({ user_id: userId });
    await base44.asServiceRole.entities.XPTransaction.deleteMany({ user_id: userId });
    await base44.asServiceRole.entities.Completion.deleteMany({ user_id: userId });
    await base44.asServiceRole.entities.UserAchievement.deleteMany({ user_id: userId });
    await base44.asServiceRole.entities.AIInteraction.deleteMany({ user_id: userId });

    // Goals + Quests are owned by the user (created_by_id). Delete via user scope.
    try {
      const goals = await base44.entities.Goal.filter({});
      for (const g of goals) await base44.entities.Goal.delete(g.id);
      const quests = await base44.entities.Quest.filter({});
      for (const q of quests) await base44.entities.Quest.delete(q.id);
    } catch (e) {
      // best effort
    }

    // Attempt to remove the auth account itself.
    let accountRemoved = false;
    try {
      await base44.asServiceRole.entities.User.delete(userId);
      accountRemoved = true;
    } catch (e) {
      accountRemoved = false;
    }

    return Response.json({ deleted: true, account_removed: accountRemoved });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}