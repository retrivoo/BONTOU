import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";

// Real global leaderboard from UserProfile records. No fake users, no fake XP.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const friendsOnly = !!body.friends_only;

    let profiles = await base44.asServiceRole.entities.UserProfile.filter(
      { leaderboard_opt_in: true },
      "-xp_total",
      100
    );

    if (friendsOnly) {
      const myFriends = await base44.asServiceRole.entities.Friend.filter({ created_by_id: user.id });
      const ids = new Set((myFriends || []).map((f) => f.friend_user_id));
      ids.add(user.id);
      profiles = (profiles || []).filter((p) => ids.has(p.user_id));
    }

    const ranked = (profiles || []).map((p, i) => ({
      rank: i + 1,
      username: p.username,
      level: p.level || 1,
      xp_total: p.xp_total || 0,
      avatar_color: p.avatar_color || "emerald",
      avatar_url: p.avatar_url || null,
      is_you: p.user_id === user.id,
    }));

    let myRank = null;
    const me = ranked.find((r) => r.is_you);
    if (me) myRank = me.rank;
    else {
      const myProfile = (await base44.asServiceRole.entities.UserProfile.filter({ user_id: user.id }))[0];
      if (myProfile) {
        const above = (profiles || []).filter((p) => (p.xp_total || 0) > (myProfile.xp_total || 0)).length;
        myRank = above + 1;
      }
    }

    return Response.json({ leaderboard: ranked, my_rank: myRank });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}