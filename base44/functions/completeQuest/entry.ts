import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";
import { XP_CONFIG, questXp, levelFromXp } from "../../shared/xpSystem.ts";
import { checkAndGrantAchievements } from "../../shared/achievements.ts";

function isoWeek(d) {
  const date = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dayNum = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - dayNum + 3);
  const firstThursday = date.getTime();
  date.setUTCMonth(0, 1);
  if (date.getUTCDay() !== 4) {
    date.setUTCMonth(0, 1 + ((4 - date.getUTCDay()) + 7) % 7);
  }
  return date.getUTCFullYear() + "-W" + String(1 + Math.ceil((firstThursday - date.getTime()) / 604800000)).padStart(2, "0");
}

// The ONLY path that awards XP. Runs AI verification + anti-cheat, then writes
// XP via a transaction and updates the user's level server-side.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const questId = body.quest_id;
    const evidenceText = (body.evidence_text || "").toString().trim();
    const evidenceFileUrl = (body.evidence_file_url || "").toString().trim();
    if (!questId) return Response.json({ error: "Missing quest." }, { status: 400 });

    const quest = await base44.entities.Quest.get(questId);
    if (!quest) return Response.json({ error: "Quest not found." }, { status: 404 });
    if (quest.status === "completed")
      return Response.json({ error: "This quest is already completed." }, { status: 400 });

    // --- Anti-cheat: duplicate / rapid-fire submissions ---
    const prior = await base44.asServiceRole.entities.Completion.filter({
      user_id: user.id,
      quest_id: questId,
    });
    const now = Date.now();
    const dup = (prior || []).filter((c) => now - new Date(c.created_date).getTime() < XP_CONFIG.duplicateWindowMs);
    if (dup.length)
      return Response.json({ error: "You already logged this quest recently. Try a different one." }, { status: 429 });

    const allToday = await base44.asServiceRole.entities.Completion.filter({ user_id: user.id });
    const todayCount = (allToday || []).filter((c) => now - new Date(c.created_date).getTime() < 86400000).length;
    let overload = todayCount >= XP_CONFIG.dailyCompletionCap;

    // --- Profile ---
    let profile = (await base44.asServiceRole.entities.UserProfile.filter({ user_id: user.id }))[0];
    if (!profile) return Response.json({ error: "Profile missing. Reload the app." }, { status: 400 });

    // --- Verification ---
    let verificationStatus = "verified";
    let aiAnalysis = "";
    let aiConfidence = 1;
    let feedback = "Nice work.";

    const vlevel = quest.verification_level || "low";
    if (vlevel === "low") {
      verificationStatus = "verified";
    } else {
      if (!evidenceText && !evidenceFileUrl && vlevel !== "low") {
        return Response.json({
          error: "This quest needs a short note about what you did (or a photo).",
        }, { status: 400 });
      }
      const vSchema = {
        type: "object",
        properties: {
          status: { type: "string", enum: ["verified", "needs_more_evidence", "rejected", "suspicious"] },
          confidence: { type: "number" },
          analysis: { type: "string" },
          feedback: { type: "string" },
        },
        required: ["status", "feedback"],
      };
      const prompt = `You verify whether a user genuinely completed a quest. Be fair, not harsh.
Quest: "${quest.title}" — ${quest.description || ""}
User evidence (text): "${evidenceText || "(none)"}"
Photo evidence: ${evidenceFileUrl ? "provided" : "none"}

Decide:
- "verified": the evidence plausibly shows real effort.
- "needs_more_evidence": too vague to confirm. Ask for a bit more.
- "rejected": clearly unrelated or empty.
- "suspicious": looks copy-pasted, contradictory, or like XP farming.
confidence: 0 to 1.
feedback: one short, friendly sentence. No em dashes.
Return JSON matching the schema.`;
      const v = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: vSchema,
      });
      verificationStatus = v.status || "needs_more_evidence";
      aiAnalysis = v.analysis || "";
      aiConfidence = typeof v.confidence === "number" ? v.confidence : 0.6;
      feedback = v.feedback || "Thanks for logging this.";
    }

    if (overload) {
      verificationStatus = "suspicious";
      feedback = "That is a lot of completions today. Take a breather and come back later.";
    }

    // --- XP ---
    let xp = 0;
    if (verificationStatus === "verified") {
      xp = questXp(quest.difficulty, quest.verification_level);
      if (aiConfidence < XP_CONFIG.lowConfidenceThreshold)
        xp = Math.round(xp * XP_CONFIG.lowConfidenceScale);
    }

    // Prayer is tracked for completion only — never competitive XP.
    if (quest.tag === "prayer") {
      xp = 0;
      feedback = "Prayer logged.";
    }

    // --- Persist completion (server-side only) ---
    const completion = await base44.asServiceRole.entities.Completion.create({
      user_id: user.id,
      quest_id: questId,
      goal_id: quest.goal_id,
      evidence_text: evidenceText,
      evidence_file_url: evidenceFileUrl,
      verification_status: verificationStatus,
      xp_awarded: xp,
      ai_analysis: aiAnalysis,
      ai_confidence: aiConfidence,
      review_flagged: verificationStatus === "suspicious",
      feedback,
    });

    let leveledUp = false;
    let newLevel = profile.level || 1;
    let newAchievements = [];
    let streakFreezeUsed = false;

    if (xp > 0) {
      const txnId = crypto.randomUUID();
      await base44.asServiceRole.entities.XPTransaction.create({
        user_id: user.id,
        amount: xp,
        reason: "Quest: " + quest.title,
        quest_id: questId,
        completion_id: completion.id,
        verification_status: verificationStatus,
        transaction_id: txnId,
      });

      const newXp = (profile.xp_total || 0) + xp;
      const lvl = levelFromXp(newXp);
      leveledUp = lvl.level > (profile.level || 1);
      newLevel = lvl.level;

      const today = new Date().toISOString().slice(0, 10);
      let streak = profile.streak_days || 0;
      streakFreezeUsed = false;
      if (profile.last_active_date !== today) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        if (profile.last_active_date === yesterday) {
          streak = streak + 1;
        } else {
          // Missed more than a day. One free streak freeze per ISO week.
          const week = isoWeek(new Date());
          if (streak >= 2 && profile.last_freeze_week !== week) {
            streakFreezeUsed = true;
            await base44.asServiceRole.entities.UserProfile.update(profile.id, {
              last_freeze_week: week,
            });
          } else {
            streak = 1;
          }
        }
      }

      await base44.asServiceRole.entities.UserProfile.update(profile.id, {
        xp_total: newXp,
        level: lvl.level,
        xp_into_level: lvl.xpIntoLevel,
        xp_for_next: lvl.xpForNext,
        quests_completed: (profile.quests_completed || 0) + 1,
        streak_days: streak,
        last_active_date: today,
      });

      // Repeatable quests (everyday goals) stay active so they can be logged again later.
      if (!quest.repeatable) {
        await base44.entities.Quest.update(questId, {
          status: "completed",
          completed_at: new Date().toISOString(),
        });
      }

      // achievement stats
      const goals = await base44.entities.Goal.filter({});
      const growthGoalsCount = goals.filter((g) => g.type === "growth").length;
      const hardDone = ["hard", "extreme"].includes(quest.difficulty);
      newAchievements = await checkAndGrantAchievements(base44, user.id, {
        quests_completed: (profile.quests_completed || 0) + 1,
        level: lvl.level,
        goals_count: goals.length,
        growth_goals_count: growthGoalsCount,
        hard_quest_done: hardDone,
        streak,
      });
    }

    return Response.json({
      status: verificationStatus,
      xp_awarded: xp,
      leveled_up: leveledUp,
      new_level: newLevel,
      new_achievements: newAchievements,
      streak_freeze_used: streakFreezeUsed,
      feedback,
      completion,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}