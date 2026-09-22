import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";

// AI weekly recap: summarizes the user's last 7 days of completions and XP.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const since = new Date(Date.now() - 7 * 86400000).toISOString();
    const [completions, txns] = await Promise.all([
      base44.entities.Completion.filter({ user_id: user.id, created_date: { $gte: since } }),
      base44.entities.XPTransaction.filter({ user_id: user.id, created_date: { $gte: since } }),
    ]);

    const xpWeek = (txns || []).reduce((s, t) => s + (t.amount || 0), 0);
    const questCount = (completions || []).length;
    const titles = (completions || [])
      .slice(0, 20)
      .map((c) => c.evidence_text || "a quest")
      .join("; ");

    const prompt = `You are a warm, concise growth coach for Goalaso, a gamified goals app.
The user completed ${questCount} quest(s) and earned ${xpWeek} XP in the last 7 days.
Recent activity: ${titles || "no detail available"}.
Write a short weekly recap (2 sentences), one standout highlight (1 sentence), and one gentle nudge for next week (1 sentence). No emoji, no hype, no marketing words. Plain and human.`;

    const llm = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          recap: { type: "string" },
          highlight: { type: "string" },
          nudge: { type: "string" }
        },
        required: ["recap", "highlight", "nudge"]
      }
    });

    return Response.json({
      recap: llm.recap,
      highlight: llm.highlight,
      nudge: llm.nudge,
      xp_week: xpWeek,
      quests_week: questCount,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}