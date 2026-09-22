import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";
import { questXp } from "../../shared/xpSystem.ts";

// AI generates a Growth Goal broken into smaller, flexible quests.
// No schedules, no fixed times. The user decides when to do each quest.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const idea = (body.idea || "").toString().trim();
    if (!idea || idea.length < 2)
      return Response.json({ error: "Describe the goal you have in mind." }, { status: 400 });

    const recent = await base44.asServiceRole.entities.AIInteraction.filter({
      user_id: user.id,
      type: "goal_gen",
    });
    const now = Date.now();
    const todayCount = recent.filter((r) => now - new Date(r.created_date).getTime() < 86400000).length;
    if (todayCount >= 25)
      return Response.json({ error: "You have generated a lot of goals today. Try again tomorrow." }, { status: 429 });

    const schema = {
      type: "object",
      properties: {
        title: { type: "string" },
        description: { type: "string" },
        icon: { type: "string" },
        difficulty: { type: "string", enum: ["easy", "medium", "hard"] },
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
      required: ["title", "description", "quests"],
    };

    const prompt = `You are Goalaso, a goal coach that turns ambitions into flexible, game-like quests.
A user wants to work on this goal: "${idea}".

Create ONE Growth Goal with 3 to 5 small quests. Rules:
- NEVER assign times, schedules, wake-up times, or routines. The user chooses when.
- Each quest must be a concrete, interesting challenge the user can do in their own time, not "study for 30 minutes".
- Make quests varied and specific to the goal. Avoid generic filler.
- verification_level: "low" for quick self-reported wins, "medium" when the user should describe what they did, "high" for bigger challenges that deserve real evidence.
- difficulty: trivial/easy/medium/hard/extreme matching the effort.
- icon: a single lucide-react icon name (e.g. "BookOpen", "Dumbbell", "Music", "Code", "Palette", "Languages").
- Keep titles short (max 6 words). Descriptions one sentence, no em dashes.

Return JSON matching the schema.`;

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: schema,
    });

    const goalData = {
      title: result.title || idea,
      type: "growth",
      description: result.description || "",
      icon: result.icon || "Target",
      color: "indigo",
      difficulty: result.difficulty || "medium",
      status: "active",
      ai_generated: true,
      quests_total: (result.quests || []).length,
      quests_completed: 0,
    };
    const goal = await base44.entities.Goal.create(goalData);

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
        tag: q.tag || "",
      }))
    );

    await base44.asServiceRole.entities.AIInteraction.create({
      user_id: user.id,
      type: "goal_gen",
      input_summary: idea.slice(0, 200),
      output_summary: `${goal.title}: ${quests.length} quests`,
    });

    return Response.json({ goal, quests });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}