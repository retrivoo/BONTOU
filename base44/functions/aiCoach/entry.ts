import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";
import { questXp } from "../../shared/xpSystem.ts";

// AI coach: recommends quests based on the user's situation. Never forces anything.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const context = (body.context || "").toString().trim();

    const goals = await base44.entities.Goal.filter({ status: "active" });
    const quests = await base44.entities.Quest.filter({ status: "active" }, "-created_date", 30);

    const recent = await base44.asServiceRole.entities.AIInteraction.filter({
      user_id: user.id,
      type: "coach",
    });
    const now = Date.now();
    const todayCount = recent.filter((r) => now - new Date(r.created_date).getTime() < 86400000).length;
    if (todayCount >= 30)
      return Response.json({ error: "You have used the coach a lot today. Try again later." }, { status: 429 });

    const goalSummary = goals.map((g) => `- ${g.title} (${g.type})`).join("\n") || "No goals yet.";
    const questSummary = quests.map((q) => `- ${q.title} [${q.difficulty}, +${q.xp_reward} XP]`).join("\n") || "No active quests.";

    const schema = {
      type: "object",
      properties: {
        message: { type: "string" },
        fresh_quest: {
          type: "object",
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            difficulty: { type: "string", enum: ["trivial", "easy", "medium", "hard", "extreme"] },
            verification_level: { type: "string", enum: ["low", "medium", "high"] },
            goal_title: { type: "string" },
          },
        },
      },
      required: ["message"],
    };

    const prompt = `You are Goalaso, a warm, direct, genuinely helpful coach inside a goal-tracking app. The user is always in control of their own time.

The user just said: "${context || "(nothing specific — they opened the coach without a question)"}"

Their goals:
${goalSummary}
Their active quests:
${questSummary}

Your job is to actually answer whatever the user said or asked. Be concrete and specific to their words, not vague or evasive.
- If they ask a question, answer it honestly and usefully in 2-4 sentences.
- If they describe a mood or situation (low energy, little time, unmotivated), acknowledge it in one short line, then give a real, practical suggestion tied to their actual goals and quests.
- If they want something to do, propose ONE fresh quest that fits. Include fresh_quest whenever it would help them move forward.
- Never schedule, set deadlines, or shame them. You can name specific quests or goals from the lists above.
- No em dashes. Plain, human, warm language. Do not use generic filler like "it is wonderful to hear from you".

Return JSON matching the schema: a "message" that directly responds to the user, and optionally a "fresh_quest".`;

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: schema,
    });

    let freshQuest = null;
    if (result.fresh_quest && result.fresh_quest.title) {
      const fq = result.fresh_quest;
      const matchGoal = goals.find((g) => g.title.toLowerCase() === (fq.goal_title || "").toLowerCase()) || goals[0];
      if (matchGoal) {
        freshQuest = await base44.entities.Quest.create({
          goal_id: matchGoal.id,
          title: fq.title,
          description: fq.description || "",
          xp_reward: questXp(fq.difficulty || "easy", fq.verification_level || "low"),
          difficulty: fq.difficulty || "easy",
          verification_level: fq.verification_level || "low",
          status: "active",
          source: "ai",
          repeatable: matchGoal.type === "everyday",
        });
        await base44.asServiceRole.entities.Goal.update(matchGoal.id, {
          quests_total: (matchGoal.quests_total || 0) + 1,
        });
      }
    }

    await base44.asServiceRole.entities.AIInteraction.create({
      user_id: user.id,
      type: "coach",
      input_summary: context.slice(0, 200),
      output_summary: (result.message || "").slice(0, 200),
    });

    return Response.json({ message: result.message, fresh_quest: freshQuest });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}