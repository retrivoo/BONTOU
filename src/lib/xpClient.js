// Client-side mirror of the server XP formula, used ONLY to preview XP values
// in the UI before the server awards them. The server is the source of truth.
export const XP_CONFIG = {
  base: 120,
  growth: 1.35,
  difficultyBase: { trivial: 20, easy: 40, medium: 70, hard: 110, extreme: 160 },
  verificationMultiplier: { low: 1, medium: 1.6, high: 2.4 },
  maxQuestXp: 400,
};

export function questXpClient(difficulty, verificationLevel) {
  const base = XP_CONFIG.difficultyBase[difficulty] ?? XP_CONFIG.difficultyBase.medium;
  const mult = XP_CONFIG.verificationMultiplier[verificationLevel] ?? 1;
  return Math.min(XP_CONFIG.maxQuestXp, Math.round(base * mult));
}