import React, { useState, useEffect } from "react";
import {
  Smartphone,
  Apple,
  Download as DownloadIcon,
  ShieldCheck,
  Share,
  Home,
  CheckCircle2,
  Terminal,
  Zap,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";

// ─────────────────────────────────────────────────────────────
//  EDIT THESE to go live
// ─────────────────────────────────────────────────────────────
const APP_NAME = "BONTOU";
const APP_TAGLINE = "Install it directly — no store required.";
const APK_URL = "https://www.mediafire.com/file/dce917yt4zboo8l/BONTOUApk.apk/file"; // ← your APK's public download URL
const IOS_PWA_URL = "https://bontou.netlify.app";
const APP_VERSION = "1.0.0";
const APK_SIZE = "APK";
const LOGO_URL = "https://media.base44.com/images/public/6ac029a7552d7fad7564e145/995928c10_bontou-logo-512.png";
// ─────────────────────────────────────────────────────────────

// BONTOU brand palette
const TEAL = "#00a896";
const LIME = "#8eff00";
const NAVY = "#0a0f17";
const SUBTLE = "rgba(255,255,255,0.05)";

const androidSteps = [
  {
    icon: DownloadIcon,
    title: "Tap Download",
    body: "On your Android phone, tap the download button to grab the APK file.",
  },
  {
    icon: ShieldCheck,
    title: "Allow unknown sources",
    body: "Android asks once if it's okay to install from unknown sources. Tap Allow.",
  },
  {
    icon: CheckCircle2,
    title: "Tap Install — done",
    body: "The installer opens. Tap Install and wait a few seconds. The app is ready.",
  },
];

const iosSteps = [
  {
    icon: Terminal,
    title: "Open the web app",
    body: "On your iPhone, open the published web app link in Safari. (PWAs must be added from Safari, not Chrome.)",
  },
  {
    icon: Share,
    title: "Tap the Share button",
    body: "Tap the Share icon at the bottom of Safari (the square with the up arrow).",
  },
  {
    icon: Home,
    title: "Add to Home Screen",
    body: "Scroll down and tap “Add to Home Screen”, then tap Add. The app now appears like a native app.",
  },
];

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = (e) => setReduced(e.matches);
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);
  return reduced;
}

function Glow({ className }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute rounded-full blur-[120px] ${className}`}
    />
  );
}

function StepCard({ step, index, accent, onLight }) {
  const Icon = step.icon;
  const labelColor = onLight ? "inherit" : accent;
  return (
    <div className="group relative flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-md transition-all duration-300 hover:border-white/20 hover:bg-white/[0.07]">
      <div className="relative flex items-center gap-3">
        <span
          className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-lg"
          style={{
            backgroundColor: accent,
            boxShadow: `0 8px 24px -8px ${accent}`,
          }}
        >
          <Icon className="h-5 w-5" strokeWidth={2.2} />
        </span>
        <span
          className="font-mono text-xs tracking-[0.2em] uppercase"
          style={{ color: labelColor }}
        >
          Step {index + 1}
        </span>
      </div>
      <h3 className="relative font-heading text-xl font-bold text-white">{step.title}</h3>
      <p className="relative text-[1.05rem] leading-relaxed text-white/60">{step.body}</p>
    </div>
  );
}

function PlatformSection({
  id,
  accent,
  icon: Icon,
  label,
  subtitle,
  steps,
  ctaLabel,
  ctaHref,
  ctaNote,
  badge,
}) {
  return (
    <section
      id={id}
      className="scroll-mt-24 rounded-3xl border border-white/10 bg-white/[0.03] p-7 backdrop-blur-sm md:p-10"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <span
            className="flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-xl"
            style={{
              backgroundColor: accent,
              boxShadow: `0 12px 32px -10px ${accent}`,
            }}
          >
            <Icon className="h-7 w-7" strokeWidth={2} />
          </span>
          <div>
            <h2 className="font-heading text-2xl font-bold text-white md:text-3xl">
              {label}
            </h2>
            <p className="text-base text-white/50">{subtitle}</p>
          </div>
        </div>
        {badge}
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {steps.map((s, i) => (
          <StepCard key={i} step={s} index={i} accent={accent} />
        ))}
      </div>

      <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <Button
          asChild
          size="lg"
          className="h-14 px-8 text-base font-semibold transition-transform active:scale-[0.98]"
          style={{
            backgroundColor: accent,
            color: "#FFFFFF",
            boxShadow: `0 12px 32px -8px ${accent}`,
          }}
        >
          <a href={ctaHref} download={label.includes("Android")} target="_blank" rel="noopener noreferrer">
            <DownloadIcon className="mr-2 h-5 w-5" />
            {ctaLabel}
          </a>
        </Button>
        <p className="font-mono text-sm text-white/40">{ctaNote}</p>
      </div>
    </section>
  );
}

export default function Download() {
  const [platform, setPlatform] = useState("android");
  const reduced = useReducedMotion();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0a0f17] text-white">
      {/* Ambient background — teal + lime glows on navy */}
      <Glow className="top-[-10%] left-[-5%] h-[420px] w-[420px] bg-[#00a896]/25" />
      <Glow className="top-[35%] right-[-10%] h-[480px] w-[480px] bg-[#8eff00]/15" />
      <Glow className="bottom-[-10%] left-[25%] h-[420px] w-[420px] bg-[#00a896]/20" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#0a0f17]/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl shadow-lg">
              <Image
                src={LOGO_URL}
                alt={`${APP_NAME} logo`}
                className="h-full w-full object-cover"
                fittingType="fill"
              />
            </span>
            <span className="font-heading text-lg font-bold tracking-tight">
              {APP_NAME}
            </span>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-white/50">
            v{APP_VERSION}
          </span>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl px-5 pb-24">
        {/* Hero */}
        <section className="py-16 md:py-24">
          <div className="grid items-center gap-12 md:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#00a896]/30 bg-[#00a896]/10 px-3 py-1 font-mono text-xs uppercase tracking-[0.25em] text-[#3ad3c0]">
                <span
                  className={`h-1.5 w-1.5 rounded-full bg-[#00a896] ${reduced ? "" : "animate-pulse"}`}
                />
                Direct install
              </span>
              <h1 className="mt-5 font-heading text-5xl font-bold leading-[1.05] md:text-6xl">
                Get{" "}
                <span className="bg-gradient-to-r from-[#00a896] via-[#3ad3c0] to-[#8eff00] bg-clip-text text-transparent">
                  {APP_NAME}
                </span>{" "}
                on your phone.
              </h1>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-white/60">
                {APP_TAGLINE} Pick your platform below — Android installs from
                the APK, iPhone uses the Add to Home Screen flow.
              </p>

              <div className="mt-9 flex flex-wrap gap-3">
                <Button
                  size="lg"
                  onClick={() => {
                    setPlatform("android");
                    document
                      .getElementById("android")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="h-14 px-7 text-base font-semibold"
                  style={{
                    backgroundColor: platform === "android" ? TEAL : SUBTLE,
                    color: "#FFFFFF",
                    border: platform === "android" ? "none" : "1px solid rgba(255,255,255,0.12)",
                    boxShadow: platform === "android" ? "0 12px 32px -8px #00a896" : "none",
                  }}
                >
                  <Smartphone className="mr-2 h-5 w-5" />
                  Android
                </Button>
                <Button
                  size="lg"
                  onClick={() => {
                    setPlatform("ios");
                    document
                      .getElementById("ios")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="h-14 px-7 text-base font-semibold"
                  style={{
                    backgroundColor: platform === "ios" ? LIME : SUBTLE,
                    color: platform === "ios" ? "#0a0f17" : "#FFFFFF",
                    border: platform === "ios" ? "none" : "1px solid rgba(255,255,255,0.12)",
                    boxShadow: platform === "ios" ? "0 12px 32px -8px #8eff00" : "none",
                  }}
                >
                  <Apple className="mr-2 h-5 w-5" />
                  iPhone
                </Button>
              </div>
            </div>

            <div className="relative flex items-center justify-center">
              <Glow className="top-1/2 left-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 bg-[#00a896]/35" />
              <Glow className="top-1/2 left-1/2 h-[200px] w-[200px] -translate-x-1/2 -translate-y-1/2 bg-[#8eff00]/25" />
              {LOGO_URL ? (
                <div className="relative aspect-square w-64 overflow-hidden rounded-3xl border border-white/10 shadow-2xl md:w-72">
                  <Image
                    src={LOGO_URL}
                    alt={`${APP_NAME} logo`}
                    className="h-full w-full object-cover"
                    fittingType="fill"
                  />
                </div>
              ) : (
                <div className="flex aspect-square w-64 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.02] md:w-72">
                  <Smartphone className="h-16 w-16 text-white/20" />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Android */}
        <PlatformSection
          id="android"
          accent={TEAL}
          icon={Smartphone}
          label="Android (APK)"
          subtitle="Fastest path — no Play Store needed."
          steps={androidSteps}
          ctaLabel="Download APK"
          ctaHref={APK_URL}
          ctaNote={`File: ${APP_NAME}.apk · ${APK_SIZE}`}
          badge={
            <span className="inline-flex items-center gap-2 rounded-full border border-[#00a896]/30 bg-[#00a896]/10 px-3 py-1 font-mono text-xs font-medium text-[#3ad3c0]">
              <ShieldCheck className="h-3.5 w-3.5" /> One-time permission
            </span>
          }
        />

        {/* iOS — lime accent, not white */}
        <div className="mt-7">
          <PlatformSection
            id="ios"
            accent={LIME}
            icon={Apple}
            label="iPhone (PWA)"
            subtitle="Add the web app to your Home Screen."
            steps={iosSteps}
            ctaLabel="Open web app"
            ctaHref={IOS_PWA_URL}
            ctaNote="Opens in Safari · works offline once added"
            badge={
              <span className="inline-flex items-center gap-2 rounded-full border border-[#8eff00]/30 bg-[#8eff00]/10 px-3 py-1 font-mono text-xs font-medium text-[#8eff00]">
                <Home className="h-3.5 w-3.5" /> Home Screen install
              </span>
            }
          />
        </div>

        {/* Help note */}
        <section className="mt-7 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm">
          <ArrowRight className="mt-0.5 h-5 w-5 shrink-0 text-[#3ad3c0]" />
          <p className="text-base leading-relaxed text-white/60">
            On Android, the “Allow install from unknown sources” prompt appears
            only the first time. On iPhone, use Safari — the Share menu's “Add
            to Home Screen” is what turns the web app into an app icon.
          </p>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/10">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-5 py-6 text-sm text-white/40 sm:flex-row">
          <span>© {new Date().getFullYear()} {APP_NAME}</span>
          <span className="font-mono text-xs">Direct-link install · no store required</span>
        </div>
      </footer>
    </div>
  );
}