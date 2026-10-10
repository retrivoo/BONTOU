import React from "react";
import { motion } from "framer-motion";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { FadeUp, TEAL, LIME } from "./shared";

export default function PlatformSection({
  id, accent, icon: Icon, label, subtitle, steps, ctaLabel, ctaHref, ctaNote, badge,
}) {
  return (
    <section id={id} className="scroll-mt-24 py-14 md:py-20">
      <FadeUp>
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-7 backdrop-blur-sm md:p-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <motion.span
                whileHover={{ scale: 1.05 }}
                className="flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-xl"
                style={{ backgroundColor: accent, boxShadow: `0 12px 32px -10px ${accent}` }}
              >
                <Icon className="h-7 w-7" strokeWidth={2} />
              </motion.span>
              <div>
                <h2 className="font-heading text-2xl font-bold text-white md:text-3xl">{label}</h2>
                <p className="text-base text-white/50">{subtitle}</p>
              </div>
            </div>
            {badge}
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {steps.map((s, i) => {
              const StepIcon = s.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -4, borderColor: "rgba(255,255,255,0.2)" }}
                  className="group flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-md transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-lg"
                      style={{ backgroundColor: accent, boxShadow: `0 8px 24px -8px ${accent}` }}
                    >
                      <StepIcon className="h-5 w-5" strokeWidth={2.2} />
                    </span>
                    <span className="font-mono text-xs tracking-[0.2em] uppercase" style={{ color: accent === "#FFFFFF" ? "#8eff00" : accent }}>
                      Step {i + 1}
                    </span>
                  </div>
                  <h3 className="font-heading text-xl font-bold text-white">{s.title}</h3>
                  <p className="text-[1.05rem] leading-relaxed text-white/60">{s.body}</p>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <motion.a
              href={ctaHref}
              download={label.includes("Android")}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex h-14 items-center justify-center gap-2 rounded-md px-8 text-base font-semibold text-white shadow-lg transition-colors"
              style={{ backgroundColor: accent, color: accent === LIME ? "#0a0f17" : "#FFFFFF", boxShadow: `0 12px 32px -8px ${accent}` }}
            >
              <ArrowRight className="h-5 w-5" />
              {ctaLabel}
            </motion.a>
            <p className="font-mono text-sm text-white/40">{ctaNote}</p>
          </div>
        </div>
      </FadeUp>
    </section>
  );
}