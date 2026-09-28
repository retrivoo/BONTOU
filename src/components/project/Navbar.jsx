import React from "react";
import { motion } from "framer-motion";
import { Image } from "@/components/ui/image";
import { Presentation as PresentationIcon } from "lucide-react";
import { IMAGES, CLASS_INFO } from "@/lib/content";

export default function Navbar({ onPresent }) {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="sticky top-0 z-40 bg-[#0B2545]/90 backdrop-blur border-b border-white/10"
    >
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-lg overflow-hidden shadow">
            <Image src={IMAGES.school} alt="" className="w-full h-full" />
          </span>
          <span className="text-white font-heading font-bold text-lg hidden sm:block">مسار المواطنة</span>
        </button>
        <div className="flex items-center gap-3">
          <button
            onClick={onPresent}
            className="inline-flex items-center gap-2 bg-[#E70013] hover:bg-[#c90011] text-white font-bold px-4 py-2 rounded-full text-sm shadow-lg transition"
          >
            <PresentationIcon className="w-4 h-4" /> عرض المشروع
          </button>
          <nav className="hidden xl:flex items-center gap-1">
            {NAV_ITEMS.map((n) => (
              <button
                key={n}
                onClick={() => scrollTo(n)}
                className="text-sm text-white/80 hover:text-white px-3 py-2 rounded-full hover:bg-white/10 transition"
              >
                {n}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </motion.header>
  );
}

const NAV_ITEMS = ["عن المشروع", "المواطن والمجتمع", "حقوق المواطن", "الواجبات والقانون", "المواطن والمؤسسات", "الخلاصة", "المراجع"];