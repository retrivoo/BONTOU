// Centralized, configurable XP & level system. Imported by backend functions only.
// The frontend never computes XP awards — only the server does, via completeQuest.

export const XP_CONFIG = {
  base: 120,
  growth: 1.35,
  difficultyBase: { trivial: 20, easy: 40, medium: 70, hard: 110, extreme: 160 },
  verificationMultiplier: { low: 1, medium: 1.6, high: 2.4 },
  maxQuestXp: 400,
  lowConfidenceThreshold: 0.5,
  lowConfidenceScale: 0.5,
  dailyCompletionCap: 15,
  duplicateWindowMs: 30 * 60 * 1000,
};

// XP required to advance FROM `level` TO `level + 1` (incremental, not cumulative).
export function xpForLevel(level) {
  return Math.floor(XP_CONFIG.base * Math.pow(level, XP_CONFIG.growth));
}

// Given total XP, returns current level + progress within it.
export function levelFromXp(totalXp) {
  let level = 1;
  let need = 0;
  while (totalXp >= need + xpForLevel(level)) {
    need += xpForLevel(level);
    level++;
  }
  return { level, xpIntoLevel: totalXp - need, xpForNext: xpForLevel(level) };
}

// Server-only XP reward for a quest, scaled by difficulty + verification level.
export function questXp(difficulty, verificationLevel) {
  const base = XP_CONFIG.difficultyBase[difficulty] ?? XP_CONFIG.difficultyBase.medium;
  const mult = XP_CONFIG.verificationMultiplier[verificationLevel] ?? 1;
  return Math.min(XP_CONFIG.maxQuestXp, Math.round(base * mult));
}