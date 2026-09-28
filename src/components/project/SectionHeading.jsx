import React from "react";
import { motion } from "framer-motion";

export default function SectionHeading({ number, kicker, title, subtitle, color = "#0055A4" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.6 }}
      className="mb-10"
    >
      <div className="flex items-center gap-3">
        <span className="font-heading font-black text-4xl md:text-5xl" style={{ color }}>{number}</span>
        <span className="h-px flex-1 max-w-24" style={{ backgroundColor: color + "40" }} />
        <span className="text-sm font-bold" style={{ color }}>{kicker}</span>
      </div>
      <h2 className="mt-4 font-heading font-black text-3xl md:text-5xl text-[#0B2545] max-w-3xl">{title}</h2>
      {subtitle && <p className="mt-3 text-slate-600 text-lg max-w-2xl">{subtitle}</p>}
    </motion.div>
  );
}