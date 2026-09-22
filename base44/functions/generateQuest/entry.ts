import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";
import { questXp } from "../../shared/xpSystem.ts";

// AI generates fresh quests for an existing goal. Respects freedom: no schedules.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const goalId = body.goal_id;
    const count = Math.min(5, Math.max(1, body.count || 3));
    if (!goalId) return Response.json({ error: "Missing goal." }, { status: 400 });

    const goal = await base44.entities.Goal.get(goalId);
    if (!goal) return Response.json({ error: "Goal not found." }, { status: 404 });

    const recent = await base44.asServiceRole.entities.AIInteraction.filter({
      user_id: user.id,
      type: "quest_gen",
    });
    const now = Date.now();
    const todayCount = recent.filter((r) => now - new Date(r.created_date).getTime() < 86400000).length;
    if (todayCount >= 40)
      return Response.json({ error: "Slow down on quest generation for today." }, { status: 429 });

    const schema = {
      type: "object",
      properties: {
        quests: {
          type: "array",
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              description: { type: "string" },
              difficulty: { type: "string", enum: ["trivial", "easy", "medium", "hard", "extreme"] },
              verification_level: { type: "string", enum: ["low", "medium", "high"] },
              tag: { type: "string" },
            },
            required: ["title", "description", "difficulty", "verification_level"],
          },
        },
      },
      required: ["quests"],
    };

    const prompt = `You are Goalaso. Generate ${count} fresh, interesting quests for this goal.
Goal: "${goal.title}" — ${goal.description || "no description"}.
Rules:
- No times, schedules, or routines. The user chooses when.
- Each quest is a concrete challenge, not "practice for 30 minutes".
- Vary difficulty and verification level. Mix easy wins with harder ones.
- Titles max 6 words. Descriptions one sentence, no em dashes.
Return JSON matching the schema.`;

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: schema,
    });

    const repeatable = goal.type === "everyday";
    const quests = await base44.entities.Quest.bulkCreate(
      (result.quests || []).map((q) => ({
        goal_id: goal.id,
        title: q.title,
        description: q.description,
        xp_reward: questXp(q.difficulty, q.verification_level),
        difficulty: q.difficulty || "medium",
        verification_level: q.verification_level || "low",
        status: "active",
        source: "ai",
        repeatable,
        tag: q.tag || "",
      }))
    );

    await base44.asServiceRole.entities.Goal.update(goal.id, {
      quests_total: (goal.quests_total || 0) + quests.length,
    });

    await base44.asServiceRole.entities.AIInteraction.create({
      user_id: user.id,
      type: "quest_gen",
      input_summary: goal.title.slice(0, 120),
      output_summary: `${quests.length} quests`,
    });

    return Response.json({ quests });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}