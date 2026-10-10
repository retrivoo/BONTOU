import React from "react";
import { motion } from "framer-motion";
import {
  Monitor, Download as DownloadIcon, Terminal, PlayCircle, Wifi, CheckCircle2, Youtube, ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FadeUp, stagger, fadeUpItem, TEAL, LIME, youtubeId } from "./shared";

const setupSteps = [
  { icon: DownloadIcon, title: "Download the helper", body: "On your Windows PC, download the JARVIS agent zip file using the button below." },
  { icon: Terminal, title: "Extract & run", body: "Unzip the file and run the JARVIS agent program. It only takes a few seconds to start." },
  { icon: Wifi, title: "Keep it running", body: "Leave the agent running in the background — it listens for commands coming from your phone." },
  { icon: CheckCircle2, title: "Control from BONTOU", body: "Open BONTOU on your phone, use the JARVIS feature, and control your PC remotely." },
];

export default function JarvisSection({ appName, jarvisUrl, tutorialUrl }) {
  const ytId = youtubeId(tutorialUrl);

  return (
    <section id="jarvis" className="scroll-mt-24 py-14 md:py-20">
      <FadeUp>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <span
              className="flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-xl"
              style={{ background: `linear-gradient(135deg, ${TEAL}, ${LIME})`, boxShadow: "0 12px 32px -10px #00a896" }}
            >
              <Monitor className="h-7 w-7" strokeWidth={2} />
            </span>
            <div>
              <h2 className="font-heading text-2xl font-bold text-white md:text-3xl">Download JARVIS</h2>
              <p className="text-base text-white/50">The PC helper that lets {appName} control your Windows computer.</p>
            </div>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#8eff00]/30 bg-[#8eff00]/10 px-3 py-1 font-mono text-xs font-medium text-[#8eff00]">
            <Monitor className="h-3.5 w-3.5" /> Windows · v7
          </span>
        </div>
      </FadeUp>

      {/* Download CTA */}
      <FadeUp delay={0.08}>
        <div className="mt-7 rounded-3xl border border-white/10 bg-white/[0.03] p-7 backdrop-blur-sm md:p-10">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <Button
              asChild
              size="lg"
              className="h-14 px-8 text-base font-semibold transition-transform active:scale-[0.98]"
              style={{
                background: `linear-gradient(135deg, ${TEAL}, ${LIME})`,
                color: "#0a0f17",
                boxShadow: "0 12px 32px -8px #00a896",
              }}
            >
              <a href={jarvisUrl} target="_blank" rel="noopener noreferrer">
                <DownloadIcon className="mr-2 h-5 w-5" />
                Download JARVIS agent (.zip)
              </a>
            </Button>
            <p className="font-mono text-sm text-white/40">File: jarvis-agent-ready.zip · Windows</p>
          </div>

          {/* Setup steps */}
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-80px" }}
              className="contents"
            >
              {setupSteps.map((s, i) => {
                const Icon = s.icon;
                return (
                  <motion.div
                    key={i}
                    variants={fadeUpItem}
                    className="group flex gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md transition-colors hover:border-white/20"
                  >
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-lg"
                      style={{ background: `linear-gradient(135deg, ${TEAL}, ${LIME})`, boxShadow: "0 8px 24px -8px #00a896" }}
                    >
                      <Icon className="h-5 w-5" strokeWidth={2.2} />
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#3ad3c0]">Step {i + 1}</span>
                      </div>
                      <h3 className="mt-1 font-heading text-lg font-bold text-white">{s.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-white/55">{s.body}</p>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </div>
      </FadeUp>

      {/* Tutorial video */}
      <FadeUp delay={0.12}>
        <div className="mt-7 rounded-3xl border border-white/10 bg-white/[0.03] p-7 backdrop-blur-sm md:p-10">
          <div className="flex items-center gap-3">
            <PlayCircle className="h-6 w-6 text-[#8eff00]" />
            <h3 className="font-heading text-xl font-bold text-white md:text-2xl">Setup tutorial</h3>
          </div>
          <p className="mt-2 text-base text-white/55">
            Watch how to install and connect the JARVIS agent to {appName}.
          </p>

          <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-black/40">
            {ytId ? (
              <div className="aspect-video w-full">
                <iframe
                  className="h-full w-full"
                  src={`https://www.youtube.com/embed/${ytId}`}
                  title="JARVIS setup tutorial"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 text-center">
                <Youtube className="h-12 w-12 text-white/25" />
                <p className="text-white/50">Tutorial video coming soon</p>
                <p className="font-mono text-xs text-white/30">The YouTube link will be added here</p>
              </div>
            )}
          </div>

          {!ytId && tutorialUrl && (
            <a
              href={tutorialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm text-[#3ad3c0] hover:underline"
            >
              Open tutorial on YouTube <ArrowRight className="h-4 w-4" />
            </a>
          )}
        </div>
      </FadeUp>
    </section>
  );
}