import React from "react";
import { motion } from "framer-motion";
import { Youtube, Instagram, Music2 } from "lucide-react";
import { FadeUp, TEAL, LIME } from "./shared";

const socials = [
  {
    key: "youtube",
    label: "Subscribe",
    handle: "@BONTOUAPP",
    href: "https://www.youtube.com/@BONTOUAPP",
    icon: Youtube,
    color: "#FF0000",
    glow: "rgba(255,0,0,0.45)",
  },
  {
    key: "instagram",
    label: "Follow",
    handle: "@bontou.app",
    href: "https://www.instagram.com/bontou.app/",
    icon: Instagram,
    gradient: "linear-gradient(135deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5)",
    glow: "rgba(214,41,118,0.45)",
  },
  {
    key: "tiktok",
    label: "Follow",
    handle: "@bontou.app",
    href: "https://www.tiktok.com/@bontou.app",
    icon: Music2,
    color: "#00f5ea",
    color2: "#ff0050",
    glow: "rgba(0,245,234,0.4)",
  },
];

export default function SocialFollow({ appName }) {
  return (
    <section className="py-14 md:py-20">
      <FadeUp>
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-7 text-center backdrop-blur-sm md:p-12">
          <h2 className="font-heading text-3xl font-bold text-white md:text-4xl">
            Follow{" "}
            <span className="bg-gradient-to-r from-[#00a896] via-[#3ad3c0] to-[#8eff00] bg-clip-text text-transparent">
              {appName}
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-md text-base text-white/55">
            Stay in the loop — new features, tips, and updates land on our socials first.
          </p>

          <div className="mt-8 flex flex-wrap items-stretch justify-center gap-4">
            {socials.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.a
                  key={s.key}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.5, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -5, scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="group relative flex w-40 flex-col items-center gap-3 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-md"
                  style={{ boxShadow: `0 10px 30px -14px ${s.glow}` }}
                >
                  {/* Icon badge */}
                  <span
                    className="flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-lg"
                    style={{
                      background: s.gradient || s.color,
                      color: s.key === "tiktok" ? "#0a0f17" : "#fff",
                    }}
                  >
                    <Icon className="h-7 w-7" strokeWidth={2.2} />
                  </span>

                  <div className="flex flex-col items-center gap-0.5">
                    <span className="font-heading text-base font-bold text-white">{s.label}</span>
                    <span className="font-mono text-xs text-white/45">{s.handle}</span>
                  </div>

                  {/* hover sheen */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                  />
                </motion.a>
              );
            })}
          </div>
        </div>
      </FadeUp>
    </section>
  );
}