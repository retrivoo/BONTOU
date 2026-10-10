import React, { useState } from "react";
import { Smartphone, Apple, Download as DownloadIcon, ShieldCheck, Share, Home, CheckCircle2, Terminal, ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { DriftOrb, FadeUp, TEAL, LIME, TEAL_SOFT } from "@/components/bontou/shared";
import Hero from "@/components/bontou/Hero";
import AboutBontou from "@/components/bontou/AboutBontou";
import AboutJarvis from "@/components/bontou/AboutJarvis";
import PlatformSection from "@/components/bontou/PlatformSection";
import JarvisSection from "@/components/bontou/JarvisSection";
import ScrollDown from "@/components/bontou/ScrollDown";
import SocialFollow from "@/components/bontou/SocialFollow";

// ─────────────────────────────────────────────────────────────
//  EDIT THESE to go live
// ─────────────────────────────────────────────────────────────
const APP_NAME = "BONTOU";
const APP_TAGLINE = "Install it directly — no store required.";
const APK_URL = "https://www.mediafire.com/file/yothg74yiev6b30/BONTOU.apk/file";
const IOS_PWA_URL = "https://bontou.netlify.app";
const JARVIS_URL = "https://www.mediafire.com/file/c6gjvyvnu1efvdf/jarvis-agent-ready.zip/file";
const JARVIS_TUTORIAL_YT = "https://youtu.be/8ogtpIGbte8?si=E6ncHOZhFCJqvuxt";
const APP_VERSION = "1.0.0";
const APK_SIZE = "APK";
const LOGO_URL = "https://media.base44.com/images/public/6ac029a7552d7fad7564e145/995928c10_bontou-logo-512.png";
// ─────────────────────────────────────────────────────────────

const androidSteps = [
  { icon: DownloadIcon, title: "Tap Download", body: "On your Android phone, tap the download button to grab the APK file." },
  { icon: ShieldCheck, title: "Allow unknown sources", body: "Android asks once if it's okay to install from unknown sources. Tap Allow." },
  { icon: CheckCircle2, title: "Tap Install — done", body: "The installer opens. Tap Install and wait a few seconds. The app is ready." },
];

const iosSteps = [
  { icon: Terminal, title: "Open the web app", body: "On your iPhone, open the published web app link in Safari. (PWAs must be added from Safari, not Chrome.)" },
  { icon: Share, title: "Tap the Share button", body: "Tap the Share icon at the bottom of Safari (the square with the up arrow)." },
  { icon: Home, title: "Add to Home Screen", body: "Scroll down and tap “Add to Home Screen”, then tap Add. The app now appears like a native app." },
];

export default function Download() {
  const [platform, setPlatform] = useState("android");

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0a0f17] text-white">
      {/* Ambient animated background */}
      <DriftOrb className="top-[-10%] left-[-5%] h-[420px] w-[420px] bg-[#00a896]/25" duration={15} />
      <DriftOrb className="top-[35%] right-[-10%] h-[480px] w-[480px] bg-[#8eff00]/15" duration={18} delay={2} />
      <DriftOrb className="bottom-[-10%] left-[25%] h-[420px] w-[420px] bg-[#00a896]/20" duration={20} delay={4} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#0a0f17]/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl shadow-lg">
              <Image src={LOGO_URL} alt={`${APP_NAME} logo`} className="h-full w-full object-cover" fittingType="fill" />
            </span>
            <span className="font-heading text-lg font-bold tracking-tight">{APP_NAME}</span>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-white/50">
            v{APP_VERSION}
          </span>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl px-5 pb-24">
        <Hero
          appName={APP_NAME}
          tagline={APP_TAGLINE}
          logoUrl={LOGO_URL}
          platform={platform}
          setPlatform={setPlatform}
          scrollTo={scrollTo}
        />

        <AboutBontou appName={APP_NAME} />
        <AboutJarvis appName={APP_NAME} />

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

        <JarvisSection appName={APP_NAME} jarvisUrl={JARVIS_URL} tutorialUrl={JARVIS_TUTORIAL_YT} />

        <SocialFollow appName={APP_NAME} />

        {/* Help note */}
        <FadeUp>
          <section className="mt-7 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm">
            <ArrowRight className="mt-0.5 h-5 w-5 shrink-0 text-[#3ad3c0]" />
            <p className="text-base leading-relaxed text-white/60">
              On Android, the “Allow install from unknown sources” prompt appears
              only the first time. On iPhone, use Safari — the Share menu's “Add
              to Home Screen” is what turns the web app into an app icon. For
              JARVIS, keep the helper running on your PC so your phone can reach it.
            </p>
          </section>
        </FadeUp>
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