// Starter personal goals seeded into every account so the app is never empty.
// Goals are flexible (no forced schedules). Fully editable later:
// add / edit / delete / pause / difficulty / XP / frequency.
import { questXp } from "./xpSystem.ts";

// xp_reward is informational on the quest; the server (completeQuest) computes
// the real award from difficulty + verification_level. We mirror it here so the
// UI shows the same number the user actually earns. Prayer is completion-only.
function rewardFor(q) {
  if (q.tag === "prayer") return 0;
  return questXp(q.difficulty, q.verification_level);
}

export const STARTER_GOALS = [
  // ---- FITNESS / PHYSIQUE ----
  {
    title: "Push workout",
    type: "everyday",
    icon: "Dumbbell",
    color: "emerald",
    difficulty: "medium",
    description:
      "Train chest, shoulders and triceps. Pick the gym or no-equipment version based on what you have today. Progress slowly, not every session.",
    quests: [
      {
        title: "Gym push workout",
        description:
          "Bench press 4x6-8, incline dumbbell press 3x8-12, overhead press 3x8, triceps pushdown 3x12. Rest 90s. Log your weights.",
        difficulty: "hard",
        verification_level: "low",
        repeatable: true,
        tag: "fitness",
      },
      {
        title: "No-equipment push workout",
        description:
          "Push-ups 4x8-15, diamond push-ups 3x6-12, pike push-ups 3x6-10. Rest 60s. Add reps or slow the tempo to progress.",
        difficulty: "medium",
        verification_level: "low",
        repeatable: true,
        tag: "fitness",
      },
    ],
  },
  {
    title: "Pull workout",
    type: "everyday",
    icon: "Dumbbell",
    color: "emerald",
    difficulty: "medium",
    description:
      "Back and biceps. Gym uses rows, pull-downs and curls; no-equipment uses bodyweight rows and pull-up work.",
    quests: [
      {
        title: "Gym pull workout",
        description:
          "Pull-ups or lat pulldown 4x6-10, barbell row 3x8, seated cable row 3x10, biceps curls 3x12. Rest 90s.",
        difficulty: "hard",
        verification_level: "low",
        repeatable: true,
        tag: "fitness",
      },
      {
        title: "No-equipment pull workout",
        description:
          "Doorway or bodyweight rows 4x8-12, towel curls 3x12, Superman holds 3x30s. Rest 60s.",
        difficulty: "medium",
        verification_level: "low",
        repeatable: true,
        tag: "fitness",
      },
    ],
  },
  {
    title: "Leg workout",
    type: "everyday",
    icon: "Dumbbell",
    color: "emerald",
    difficulty: "medium",
    description:
      "Quads, hamstrings and glutes. Aim for progressive overload over weeks, not every single session.",
    quests: [
      {
        title: "Gym leg workout",
        description:
          "Squats 4x6-8, Romanian deadlift 3x8, leg press 3x10, calf raises 3x15. Rest 120s.",
        difficulty: "hard",
        verification_level: "low",
        repeatable: true,
        tag: "fitness",
      },
      {
        title: "No-equipment leg workout",
        description:
          "Bodyweight squats 4x15-25, Bulgarian split squats 3x10, lunges 3x12, glute bridges 3x15, calf raises 3x20. Rest 60s.",
        difficulty: "medium",
        verification_level: "low",
        repeatable: true,
        tag: "fitness",
      },
    ],
  },
  {
    title: "Core session",
    type: "everyday",
    icon: "Dumbbell",
    color: "emerald",
    difficulty: "easy",
    description: "A short, focused core workout. Keep it honest, not endless reps.",
    quests: [
      {
        title: "Core circuit",
        description:
          "Plank 3x40s, leg raises 3x12, bicycle crunches 3x20, side plank 2x30s each side. Rest 45s.",
        difficulty: "easy",
        verification_level: "low",
        repeatable: true,
        tag: "fitness",
      },
    ],
  },
  {
    title: "No-equipment workout",
    type: "everyday",
    icon: "Dumbbell",
    color: "emerald",
    difficulty: "medium",
    description:
      "A full-body session for days you can't reach a gym. Use it when travelling or short on time.",
    quests: [
      {
        title: "Bodyweight full-body session",
        description:
          "Push-ups 3x12, squats 3x20, lunges 3x12, plank 3x45s, pike push-ups 3x8. Rest 60s. Move with control.",
        difficulty: "medium",
        verification_level: "low",
        repeatable: true,
        tag: "fitness",
      },
    ],
  },
  {
    title: "Track workout progression",
    type: "growth",
    icon: "TrendingUp",
    color: "emerald",
    difficulty: "easy",
    description:
      "Progressive overload beats repeating the same workout forever. Log a small, honest improvement.",
    quests: [
      {
        title: "Log a small improvement",
        description:
          "Note one lift or bodyweight move where you added weight, reps, or better form compared to last time.",
        difficulty: "easy",
        verification_level: "low",
        repeatable: true,
        tag: "fitness",
      },
    ],
  },

  // ---- ROMANIAN ----
  {
    title: "Practice Romanian",
    type: "everyday",
    icon: "Languages",
    color: "sky",
    difficulty: "easy",
    description:
      "A flexible, game-like Romanian routine. Mix vocabulary, speaking, listening, reading, grammar and writing. Review old words often instead of only adding new ones. Practical topics: greetings, introducing yourself, family, numbers, food, shopping, transport, directions, home, work, travel, everyday conversations.",
    quests: [
      {
        title: "Learn 10 new Romanian words",
        description:
          "Pick a topic (greetings, food, numbers, family, shopping, directions). Learn 10 words and use 3 of them in a sentence.",
        difficulty: "easy",
        verification_level: "low",
        repeatable: true,
        tag: "romanian",
      },
      {
        title: "Speak 3 everyday sentences",
        description:
          "Say three useful Romanian sentences out loud (introducing yourself, ordering food, asking for directions).",
        difficulty: "easy",
        verification_level: "low",
        repeatable: true,
        tag: "romanian",
      },
      {
        title: "Listen and identify words",
        description:
          "Listen to a short Romanian clip (song, podcast, video) and note 5 words you understood.",
        difficulty: "medium",
        verification_level: "low",
        repeatable: true,
        tag: "romanian",
      },
      {
        title: "Read a short Romanian text",
        description: "Read a short passage and summarise the meaning in one sentence.",
        difficulty: "medium",
        verification_level: "low",
        repeatable: true,
        tag: "romanian",
      },
      {
        title: "Write 3 Romanian sentences",
        description: "Write three short sentences about your day in Romanian.",
        difficulty: "medium",
        verification_level: "medium",
        repeatable: true,
        tag: "romanian",
      },
      {
        title: "Review 20 learned words",
        description:
          "Revisit words from previous sessions instead of adding new ones. Reinforce what you already know.",
        difficulty: "easy",
        verification_level: "low",
        repeatable: true,
        tag: "romanian",
      },
    ],
  },

  // ---- PRAYER (completion only, no competitive XP) ----
  {
    title: "Fajr",
    type: "everyday",
    icon: "Sunrise",
    color: "amber",
    difficulty: "easy",
    description:
      "Track whether you completed the Fajr prayer. No fixed times; your local prayer schedule applies.",
    quests: [
      {
        title: "Complete Fajr",
        description: "Mark Fajr as completed for today.",
        difficulty: "easy",
        verification_level: "low",
        repeatable: true,
        tag: "prayer",
      },
    ],
  },
  {
    title: "Dhuhr",
    type: "everyday",
    icon: "Sun",
    color: "amber",
    difficulty: "easy",
    description: "Track whether you completed the Dhuhr prayer.",
    quests: [
      {
        title: "Complete Dhuhr",
        description: "Mark Dhuhr as completed for today.",
        difficulty: "easy",
        verification_level: "low",
        repeatable: true,
        tag: "prayer",
      },
    ],
  },
  {
    title: "Asr",
    type: "everyday",
    icon: "Sun",
    color: "amber",
    difficulty: "easy",
    description: "Track whether you completed the Asr prayer.",
    quests: [
      {
        title: "Complete Asr",
        description: "Mark Asr as completed for today.",
        difficulty: "easy",
        verification_level: "low",
        repeatable: true,
        tag: "prayer",
      },
    ],
  },
  {
    title: "Maghrib",
    type: "everyday",
    icon: "Sunset",
    color: "amber",
    difficulty: "easy",
    description: "Track whether you completed the Maghrib prayer.",
    quests: [
      {
        title: "Complete Maghrib",
        description: "Mark Maghrib as completed for today.",
        difficulty: "easy",
        verification_level: "low",
        repeatable: true,
        tag: "prayer",
      },
    ],
  },
  {
    title: "Isha",
    type: "everyday",
    icon: "Moon",
    color: "amber",
    difficulty: "easy",
    description: "Track whether you completed the Isha prayer.",
    quests: [
      {
        title: "Complete Isha",
        description: "Mark Isha as completed for today.",
        difficulty: "easy",
        verification_level: "low",
        repeatable: true,
        tag: "prayer",
      },
    ],
  },

  // ---- READING / MINDSET / INTELLIGENCE ----
  {
    title: "Read regularly",
    type: "everyday",
    icon: "BookOpen",
    color: "indigo",
    difficulty: "easy",
    description:
      "Build discipline, mindset and critical thinking through reading. Suggested books: Atomic Habits (James Clear), The 7 Habits of Highly Effective People (Stephen Covey), Deep Work (Cal Newport), Meditations (Marcus Aurelius), Man's Search for Meaning (Viktor Frankl), Thinking, Fast and Slow (Daniel Kahneman), How to Win Friends and Influence People (Dale Carnegie), The Psychology of Money (Morgan Housel). Choose one and read at your own pace.",
    quests: [
      {
        title: "Read for 15 minutes",
        description: "Read any book you're currently working on for 15 focused minutes.",
        difficulty: "easy",
        verification_level: "low",
        repeatable: true,
        tag: "reading",
      },
      {
        title: "Read one chapter",
        description: "Finish one chapter of your current book.",
        difficulty: "medium",
        verification_level: "low",
        repeatable: true,
        tag: "reading",
      },
      {
        title: "Write down one useful idea",
        description: "Note one idea from your reading you want to remember or apply.",
        difficulty: "easy",
        verification_level: "low",
        repeatable: true,
        tag: "reading",
      },
      {
        title: "Review reading notes",
        description: "Revisit notes from previous reading sessions to reinforce them.",
        difficulty: "easy",
        verification_level: "low",
        repeatable: true,
        tag: "reading",
      },
      {
        title: "Finish a book",
        description: "Complete a book you've been reading and choose the next one.",
        difficulty: "hard",
        verification_level: "low",
        repeatable: false,
        tag: "reading",
      },
    ],
  },

  // ---- PIANO (phone / laptop, no physical piano needed) ----
  {
    title: "Practice piano",
    type: "everyday",
    icon: "Music",
    color: "rose",
    difficulty: "easy",
    description:
      "Learn piano using a free virtual piano app on your phone or laptop. No physical instrument required. Work through the basics at your own pace and practice regularly.",
    quests: [
      {
        title: "Learn basic notes",
        description: "Practice naming and finding C, D, E, F, G, A, B on a virtual keyboard.",
        difficulty: "easy",
        verification_level: "low",
        repeatable: true,
        tag: "piano",
      },
      {
        title: "Learn the keyboard layout",
        description: "Study the pattern of white and black keys across the keyboard.",
        difficulty: "easy",
        verification_level: "low",
        repeatable: true,
        tag: "piano",
      },
      {
        title: "Learn simple chords",
        description: "Practice C, G and F major chords on a virtual piano.",
        difficulty: "medium",
        verification_level: "low",
        repeatable: true,
        tag: "piano",
      },
      {
        title: "Practice rhythm",
        description: "Clap or play a simple rhythm pattern keeping steady time.",
        difficulty: "easy",
        verification_level: "low",
        repeatable: true,
        tag: "piano",
      },
      {
        title: "Practice finger independence",
        description: "Run a basic 5-finger exercise (1-2-3-4-5 up and down) on the virtual keyboard.",
        difficulty: "medium",
        verification_level: "low",
        repeatable: true,
        tag: "piano",
      },
      {
        title: "Learn a simple melody",
        description: "Pick a short, simple melody and play it slowly from memory.",
        difficulty: "medium",
        verification_level: "low",
        repeatable: true,
        tag: "piano",
      },
      {
        title: "Practice scales",
        description: "Play the C major scale up and down with correct fingering.",
        difficulty: "medium",
        verification_level: "low",
        repeatable: true,
        tag: "piano",
      },
      {
        title: "Learn a chord progression",
        description: "Practice a I-V-vi-IV progression in C major.",
        difficulty: "hard",
        verification_level: "low",
        repeatable: true,
        tag: "piano",
      },
      {
        title: "Play a simple song",
        description: "Learn one easy song start to finish on a virtual piano.",
        difficulty: "hard",
        verification_level: "low",
        repeatable: false,
        tag: "piano",
      },
      {
        title: "Practice sight reading",
        description: "Read and play a short beginner piece from notation.",
        difficulty: "medium",
        verification_level: "low",
        repeatable: true,
        tag: "piano",
      },
    ],
  },
];

// Seed the starter goals + quests for a user. Runs as the user (respects RLS,
// created_by_id = user). Called from ensureProfile once per account.
export async function seedStarterGoals(base44) {
  const goals = await Promise.all(
    STARTER_GOALS.map((g) =>
      base44.entities.Goal.create({
        title: g.title,
        type: g.type,
        description: g.description,
        icon: g.icon,
        color: g.color,
        difficulty: g.difficulty,
        status: "active",
        ai_generated: false,
        quests_total: g.quests.length,
        quests_completed: 0,
      })
    )
  );

  await Promise.all(
    goals.map((goal, i) => {
      const quests = STARTER_GOALS[i].quests.map((q) => ({
        goal_id: goal.id,
        title: q.title,
        description: q.description,
        xp_reward: rewardFor(q),
        difficulty: q.difficulty,
        verification_level: q.verification_level,
        status: "active",
        source: "manual",
        repeatable: q.repeatable,
        tag: q.tag,
      }));
      return base44.entities.Quest.bulkCreate(quests);
    })
  );
}