import React from "react";
import { motion } from "framer-motion";
import { Image } from "@/components/ui/image";
import { ChevronDown, Landmark } from "lucide-react";
import { IMAGES, CLASS_INFO } from "@/lib/content";

export default function Hero() {
  return (
    <section id="top" className="relative min-h-[88vh] flex items-center overflow-hidden bg-[#0055A4] text-white">
      <div className="absolute inset-0 opacity-25">
        <Image src={IMAGES.school} alt="واجهة معهد ثانوي تونسي" className="w-full h-full" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-[#003A70]/80 via-[#0055A4]/60 to-[#0B2545]" />

      <div className="relative max-w-6xl mx-auto px-5 py-20">
        <motion.span
          initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 text-sm bg-white/15 backdrop-blur px-4 py-1.5 rounded-full"
        >
          <Landmark className="w-4 h-4" /> مشروع بحث · {CLASS_INFO}
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 36 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.7 }}
          className="mt-6 font-heading font-black text-5xl md:text-7xl leading-[1.15] text-balance"
        >
          دور المواطن في
          <span className="block text-[#FFD700]">مؤسسات المجتمع والقانون</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4, duration: 0.7 }}
          className="mt-6 text-lg md:text-xl text-white/90 max-w-2xl leading-relaxed"
        >
          دراسة حول مفهوم المواطنة في تونس: علاقة المواطن بمجتمعه، وحقوقه وواجباته، ومؤسسات الدولة التي تنظم حياته اليومية.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="mt-10 flex flex-wrap gap-3"
        >
          <a href="#intro" className="bg-[#E70013] hover:bg-[#c90011] text-white font-bold px-7 py-3.5 rounded-full shadow-lg transition">
            اكتشف المشروع
          </a>
          <a href="#s1" className="bg-white/15 hover:bg-white/25 text-white font-bold px-7 py-3.5 rounded-full backdrop-blur transition">
            المحاور الأربعة
          </a>
        </motion.div>
      </div>

      <a href="#intro" className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/70 hover:text-white">
        <motion.span animate={{ y: [0, 8, 0] }} transition={{ duration: 1.8, repeat: Infinity }} className="block">
          <ChevronDown className="w-7 h-7" />
        </motion.span>
      </a>
    </section>
  );
}