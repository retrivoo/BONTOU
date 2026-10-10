import React from "react";
import { motion } from "framer-motion";
import {
  Monitor, Power, Globe, Lock, MoonStar, RotateCcw, VolumeX, Activity, Cpu,
} from "lucide-react";
import { FadeUp, stagger, fadeUpItem, TEAL, LIME } from "./shared";

const caps = [
  { icon: Activity, label: "Open apps", desc: "Discord, Spotify, anything" },
  { icon: Globe, label: "Open websites", desc: "Launch URLs instantly" },
  { icon: Lock, label: "Lock screen", desc: "Lock your PC remotely" },
  { icon: MoonStar, label: "Sleep", desc: "Put the PC to sleep" },
  { icon: Power, label: "Shut down", desc: "Power off the PC" },
  { icon: RotateCcw, label: "Restart", desc: "Reboot the PC" },
  { icon: VolumeX, label: "Mute / Unmute", desc: "Toggle audio" },
  { icon: Cpu, label: "Status", desc: "Read a quick PC status" },
];

export default function AboutJarvis({ appName }) {
  return (
    <section className="py-14 md:py-20">
      <FadeUp>
        <div className="flex items-center gap-3">
          <span
            className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-xl"
            style={{ background: `linear-gradient(135deg, ${TEAL}, ${LIME})`, boxShadow: "0 12px 32px -10px #00a896" }}
          >
            <Monitor className="h-6 w-6" strokeWidth={2} />
          </span>
          <div>
            <h2 className="font-heading text-3xl font-bold md:text-4xl">What JARVIS is</h2>
            <p className="text-base text-white/50">A feature inside {appName} — new in v7</p>
          </div>
        </div>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/60">
          JARVIS is a feature inside {appName} that lets you control your
          Windows PC from your phone. You can tell it to open apps (like Discord
          or Spotify), open websites, lock the screen, put the PC to sleep, shut
          it down, restart it, mute/unmute, or read a quick status.
        </p>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/45">
          It only works if a small helper program is running on the PC — that's
          the JARVIS agent you can download below.
        </p>
      </FadeUp>

      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
      >
        {caps.map((c, i) => {
          const Icon = c.icon;
          return (
            <motion.div
              key={i}
              variants={fadeUpItem}
              whileHover={{ y: -3 }}
              className="flex flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-md"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg text-white" style={{ backgroundColor: TEAL }}>
                <Icon className="h-4 w-4" strokeWidth={2.2} />
              </span>
              <span className="text-sm font-semibold text-white">{c.label}</span>
              <span className="text-xs text-white/45">{c.desc}</span>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}