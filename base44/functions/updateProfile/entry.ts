import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";

// Updates editable profile fields (username, avatar color, leaderboard opt-in).
// All writes go through the service role; clients cannot edit their own XP/level.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const updates = {};
    if (typeof body.username === "string") {
      const u = body.username.trim().replace(/[^a-zA-Z0-9_]/g, "").slice(0, 20);
      if (u.length < 2) return Response.json({ error: "Username must be at least 2 characters." }, { status: 400 });
      updates.username = u;
    }
    if (typeof body.avatar_color === "string") updates.avatar_color = body.avatar_color;
    if (typeof body.leaderboard_opt_in === "boolean") updates.leaderboard_opt_in = body.leaderboard_opt_in;
    if (typeof body.avatar_url === "string") updates.avatar_url = body.avatar_url || null;

    const profile = (await base44.asServiceRole.entities.UserProfile.filter({ user_id: user.id }))[0];
    if (!profile) return Response.json({ error: "Profile missing." }, { status: 400 });

    const updated = await base44.asServiceRole.entities.UserProfile.update(profile.id, updates);
    return Response.json({ profile: updated });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}