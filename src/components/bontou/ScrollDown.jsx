import React from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useReducedMotion, TEAL } from "./shared";

/**
 * Smooth scroll-down indicator inspired by the uploaded motion-graphics clip.
 * A glassy pill with a bouncing chevron + animated "scroll" label. Clicking it
 * smooth-scrolls to the first content section.
 */
export default function ScrollDown({ targetId = "android" }) {
  const reduced = useReducedMotion();

  const handleClick = () => {
    document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      aria-label="Scroll down"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.96 }}
      className="group relative mt-12 flex flex-col items-center gap-2 outline-none"
    >
      <span className="font-mono text-[10px] uppercase tracking-[0.35em] text-white/45 transition-colors group-hover:text-white/70">
        Scroll
      </span>

      {/* Glassy mouse outline */}
      <span className="relative flex h-9 w-6 items-start justify-center rounded-full border border-white/25 bg-white/[0.03] backdrop-blur-sm">
        <motion.span
          className="mt-1.5 h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: TEAL }}
          animate={reduced ? {} : { y: [0, 10, 0], opacity: [1, 0.3, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
      </span>

      {/* Bouncing chevron */}
      <motion.span
        animate={reduced ? {} : { y: [0, 5, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <ChevronDown className="h-4 w-4 text-white/40 transition-colors group-hover:text-[#3ad3c0]" />
      </motion.span>
    </motion.button>
  );
}