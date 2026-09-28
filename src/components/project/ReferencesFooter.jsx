import React from "react";
import { motion } from "framer-motion";
import { BookOpen, ExternalLink } from "lucide-react";
import { TEAM, CLASS_INFO } from "@/lib/content";
import SectionHeading from "./SectionHeading";

const REFS = [
  { title: "دستور الجمهورية التونسية (2022)", note: "الرائد الرسمي للجمهورية التونسية", url: "http://www.iort.gov.tn" },
  { title: "القانون التوجيهي للتربية والتعليم المدرسي عدد 80 لسنة 2002", note: "حول إجبارية ومجانية التعليم", url: "http://www.iort.gov.tn" },
  { title: "وزارة التربية التونسية", note: "الموقع الرسمي", url: "http://www.education.gov.tn" },
  { title: "بوابة الجماعات المحلية", note: "دور البلديات وخدماتها", url: "http://www.collectiviteslocales.gov.tn" },
  { title: "وزارة الداخلية", note: "دور الأمن في حماية المواطن", url: "http://www.interieur.gov.tn" },
  { title: "كتاب التربية المدنية — السنة الأولى ثانوي", note: "المركز الوطني البيداغوجي", url: "http://www.cnp.com.tn" },
];

export default function ReferencesFooter() {
  return (
    <>
      <section id="refs" className="py-20 md:py-28">
        <div className="max-w-6xl mx-auto px-5">
          <SectionHeading number="05" kicker="المراجع والمصادر" title="المراجع" subtitle="المصادر الرسمية التي اعتمدناها في إعداد هذه الدراسة." color="#E70013" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {REFS.map((r, i) => (
              <motion.a
                key={i}
                href={r.url} target="_blank" rel="noopener noreferrer"
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ delay: i * 0.08, duration: 0.5 }}
                className="group flex gap-3 bg-white rounded-2xl p-4 border border-slate-100 hover:border-[#E70013] hover:shadow-lg transition-all duration-300"
              >
                <span className="shrink-0 w-10 h-14 rounded-md bg-[#E70013] grid place-items-center shadow group-hover:-rotate-6 transition-transform">
                  <BookOpen className="w-5 h-5 text-white" />
                </span>
                <span className="flex-1">
                  <span className="block font-bold text-slate-800 leading-snug">{r.title}</span>
                  <span className="text-sm text-slate-500 flex items-center gap-1 mt-1">{r.note} <ExternalLink className="w-3 h-3" /></span>
                </span>
              </motion.a>
            ))}
          </div>
        </div>
      </section>
      <footer className="bg-[#0B2545] text-white py-10">
        <div className="max-w-6xl mx-auto px-5 text-center">
          <p className="font-heading font-bold text-lg">مسار المواطنة</p>
          <p className="mt-2 text-white/70 text-sm">مشروع بحث في التربية المدنية — السنة الأولى ثانوي</p>
          <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-white/60">
            {TEAM.map((m, i) => (
              <span key={i}>{m.name}</span>
            ))}
          </div>
        </div>
      </footer>
    </>
  );
}