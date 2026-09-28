import React from "react";
import { motion } from "framer-motion";
import { Image } from "@/components/ui/image";
import SectionHeading from "./SectionHeading";
import { INSTITUTIONS } from "@/lib/institutions";
import { IMAGES } from "@/lib/content";

export default function Section4Institutions() {
  return (
    <section id="s4" className="py-20 md:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-5">
        <SectionHeading number="04" kicker="المحور الرابع" title="المواطن والمؤسسات" subtitle="المؤسسات العمومية هي التي تنظم حياة المواطن وتلبّي حاجاته اليومية. لكل منها دور محدد." />

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.7 }}
          className="relative rounded-3xl overflow-hidden aspect-[16/6] shadow-xl mb-8"
        >
          <Image src={IMAGES.institutions} alt="خريطة مصغّرة لمدينة بها بلدية وأمن ومحكمة ومعهد" className="w-full h-full" />
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {INSTITUTIONS.map((inst, i) => (
            <motion.div
              key={inst.id}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ delay: i * 0.1, duration: 0.6 }}
              className="rounded-2xl bg-[#F7FAFF] p-6 border-t-4 hover:bg-white hover:shadow-lg transition-all duration-300"
              style={{ borderColor: inst.color }}
            >
              <span className="text-3xl">{inst.emoji}</span>
              <p className="mt-2 font-heading font-bold text-xl" style={{ color: inst.color }}>{inst.name}</p>
              <p className="mt-2 text-slate-700 leading-relaxed text-[15px]">{inst.role}</p>
              <p className="mt-3 pt-3 border-t border-slate-200 text-sm text-slate-500">
                <span className="font-bold text-slate-700">متى نتعامل معها؟ </span>{inst.when}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}