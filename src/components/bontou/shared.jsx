import { useState, useEffect } from "react";
import { motion } from "framer-motion";

// BONTOU brand palette
export const TEAL = "#00a896";
export const LIME = "#8eff00";
export const NAVY = "#0a0f17";
export const TEAL_SOFT = "#3ad3c0";

export function useReducedMotion() {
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

export function Glow({ className }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute rounded-full blur-[120px] ${className}`}
    />
  );
}

// Animated ambient orb that drifts slowly
export function DriftOrb({ className, duration = 14, delay = 0 }) {
  const reduced = useReducedMotion();
  if (reduced) return <Glow className={className} />;
  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none absolute rounded-full blur-[120px] ${className}`}
      animate={{ x: [0, 28, -18, 0], y: [0, -22, 14, 0], scale: [1, 1.08, 0.96, 1] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

export function FadeUp({ children, delay = 0, className, y = 26 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.08 } },
};

export const fadeUpItem = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

// Extract a YouTube video id from a watch / youtu.be / embed URL
export function youtubeId(url) {
  if (!url) return "";
  const m = url.match(/(?:youtu\.be\/|embed\/|v=)([\w-]{11})/);
  return m ? m[1] : "";
}