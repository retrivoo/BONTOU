import React from "react";
import { motion } from "framer-motion";
import { Smartphone, Apple, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { DriftOrb, useReducedMotion, TEAL, LIME, TEAL_SOFT } from "./shared";
import ScrollDown from "./ScrollDown";

export default function Hero({ appName, tagline, logoUrl, platform, setPlatform, scrollTo }) {
  const reduced = useReducedMotion();

  return (
    <section className="relative py-16 md:py-24">
      <div className="grid items-center gap-12 md:grid-cols-2">
        <div>
          <motion.span
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-[#00a896]/30 bg-[#00a896]/10 px-3 py-1 font-mono text-xs uppercase tracking-[0.25em] text-[#3ad3c0]"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full bg-[#00a896] ${reduced ? "" : "animate-pulse"}`}
            />
            Direct install
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 font-heading text-5xl font-bold leading-[1.05] md:text-6xl"
          >
            Get{" "}
            <span className="bg-gradient-to-r from-[#00a896] via-[#3ad3c0] to-[#8eff00] bg-clip-text text-transparent">
              {appName}
            </span>{" "}
            on your phone.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-md text-lg leading-relaxed text-white/60"
          >
            {tagline} Pick your platform below — Android installs from the APK,
            iPhone uses the Add to Home Screen flow.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 flex flex-wrap gap-3"
          >
            <Button
              size="lg"
              onClick={() => { setPlatform("android"); scrollTo("android"); }}
              className="h-14 px-7 text-base font-semibold"
              style={{
                backgroundColor: platform === "android" ? TEAL : "rgba(255,255,255,0.05)",
                color: "#FFFFFF",
                border: platform === "android" ? "none" : "1px solid rgba(255,255,255,0.12)",
                boxShadow: platform === "android" ? "0 12px 32px -8px #00a896" : "none",
              }}
            >
              <Smartphone className="mr-2 h-5 w-5" /> Android
            </Button>
            <Button
              size="lg"
              onClick={() => { setPlatform("ios"); scrollTo("ios"); }}
              className="h-14 px-7 text-base font-semibold"
              style={{
                backgroundColor: platform === "ios" ? LIME : "rgba(255,255,255,0.05)",
                color: platform === "ios" ? "#0a0f17" : "#FFFFFF",
                border: platform === "ios" ? "none" : "1px solid rgba(255,255,255,0.12)",
                boxShadow: platform === "ios" ? "0 12px 32px -8px #8eff00" : "none",
              }}
            >
              <Apple className="mr-2 h-5 w-5" /> iPhone
            </Button>
          </motion.div>
        </div>

        <div className="relative flex items-center justify-center">
          <DriftOrb className="top-1/2 left-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 bg-[#00a896]/35" duration={13} />
          <DriftOrb className="top-1/2 left-1/2 h-[220px] w-[220px] -translate-x-1/2 -translate-y-1/2 bg-[#8eff00]/25" duration={16} delay={1.5} />
          {logoUrl ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <motion.div
                animate={reduced ? {} : { y: [0, -12, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                className="relative aspect-square w-64 overflow-hidden rounded-3xl border border-white/10 shadow-2xl md:w-72"
              >
                <Image src={logoUrl} alt={`${appName} logo`} className="h-full w-full object-cover" fittingType="fill" />
              </motion.div>
              <motion.div
                aria-hidden
                animate={reduced ? {} : { opacity: [0.4, 0.8, 0.4] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -inset-3 -z-10 rounded-[2rem] bg-gradient-to-tr from-[#00a896]/30 to-[#8eff00]/30 blur-2xl"
              />
            </motion.div>
          ) : (
            <div className="flex aspect-square w-64 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.02] md:w-72">
              <Zap className="h-16 w-16 text-white/20" />
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-center md:mt-4">
        <ScrollDown targetId="android" />
      </div>
    </section>
  );
}