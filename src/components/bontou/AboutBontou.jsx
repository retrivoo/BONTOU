import React from "react";
import { motion } from "framer-motion";
import {
  Target, Sparkles, CalendarCheck, TrendingUp, Gift, Bot,
  BarChart3, Monitor, UserCheck, ArrowRight,
} from "lucide-react";
import { FadeUp, stagger, fadeUpItem, TEAL, LIME, TEAL_SOFT } from "./shared";

const features = [
  { icon: Target, title: "Goals", body: "Create, track, and manage as many goals as you want — fitness, study, work, side projects, anything." },
  { icon: Sparkles, title: "AI Goals", tag: "new in v7", body: "Type an idea in plain words like “get fit” or “learn guitar” and the AI builds a full goal with quests for you — no manual setup." },
  { icon: CalendarCheck, title: "Daily Quests", body: "A fresh daily challenge — the Goalaso Of The Day — pulled from your goals to keep you moving." },
  { icon: TrendingUp, title: "XP & Leveling", body: "Every completed quest gives XP. The more you do and the better you verify it, the more you earn. Levels get harder as you climb." },
  { icon: Gift, title: "Rewards & Cosmetics", body: "Leveling up unlocks things that personalize your profile." },
  { icon: Bot, title: "AI Coach", body: "An in-app assistant that helps you stay on track and gives guidance." },
  { icon: BarChart3, title: "Progress Tracking", body: "See your streaks, history, and how far you've come." },
  { icon: Monitor, title: "JARVIS", tag: "new in v7", body: "Control your Windows PC straight from your phone (see below)." },
  { icon: UserCheck, title: "Accounts", body: "Sign in to keep your data synced across your phone and the web." },
];

const loop = [
  { label: "Add goals", icon: Target },
  { label: "Daily quest", icon: CalendarCheck },
  { label: "Earn XP", icon: TrendingUp },
  { label: "Level up", icon: Sparkles },
  { label: "Unlock rewards", icon: Gift },
];

export default function AboutBontou({ appName }) {
  return (
    <section className="py-14 md:py-20">
      <FadeUp>
        <h2 className="font-heading text-3xl font-bold md:text-4xl">What {appName} is</h2>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-white/60">
          {appName} is a gamified goal and habit tracker. Instead of a boring
          to-do list, it turns your real-life goals into a game you level up in.
          You set goals, do them, earn XP, climb levels, and unlock rewards. It
          works as a phone app (Android) and as a website.
        </p>
      </FadeUp>

      {/* The main loop */}
      <FadeUp delay={0.1}>
        <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm">
          <p className="mb-5 font-mono text-xs uppercase tracking-[0.25em] text-[#3ad3c0]">
            The main loop — how a normal day works
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {loop.map((s, i) => {
              const Icon = s.icon;
              return (
                <React.Fragment key={i}>
                  <motion.div
                    whileHover={{ y: -3 }}
                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3"
                  >
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-white"
                      style={{ backgroundColor: i % 2 === 0 ? TEAL : LIME, color: i % 2 === 0 ? "#fff" : "#0a0f17" }}
                    >
                      <Icon className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                    <span className="text-sm font-medium text-white/90">{s.label}</span>
                  </motion.div>
                  {i < loop.length - 1 && <ArrowRight className="h-4 w-4 shrink-0 text-white/30" />}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </FadeUp>

      {/* Features grid */}
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {features.map((f, i) => {
          const Icon = f.icon;
          return (
            <motion.div
              key={i}
              variants={fadeUpItem}
              whileHover={{ y: -4, borderColor: "rgba(255,255,255,0.2)" }}
              className="group relative flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md transition-colors"
            >
              <div className="flex items-center justify-between">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-lg"
                  style={{ backgroundColor: TEAL, boxShadow: "0 8px 24px -8px #00a896" }}
                >
                  <Icon className="h-5 w-5" strokeWidth={2.2} />
                </span>
                {f.tag && (
                  <span className="rounded-full border border-[#8eff00]/30 bg-[#8eff00]/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#8eff00]">
                    {f.tag}
                  </span>
                )}
              </div>
              <h3 className="font-heading text-lg font-bold text-white">{f.title}</h3>
              <p className="text-sm leading-relaxed text-white/55">{f.body}</p>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}