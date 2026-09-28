import React from "react";
import { motion } from "framer-motion";
import { TEAM, CLASS_INFO } from "@/lib/content";

const POINTS = [
  { n: "01", text: "المواطن عضو فاعل في مجتمعه: يتعاون مع الآخرين، يحترمهم، ويساهم في تحسين محيطه لا مجرّد ساكن فيه." },
  { n: "02", text: "لكل مواطن حقوق يضمنها الدستور والقانون، وعليه واجبات تحمي حقوق الآخرين وتخدم الصالح العام." },
  { n: "03", text: "المؤسسات العمومية في خدمة المواطن، والمواطن يساهم في نجاحها باحترامها والتفاعل الواعي معها." },
];

export default function Conclusion() {
  return (
    <section id="conclusion" className="py-20 md:py-28 bg-[#0055A4] text-white">
      <div className="max-w-6xl mx-auto px-5">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.6 }} className="mb-10 text-center">
          <p className="text-[#FFD700] font-bold">خاتمة المشروع</p>
          <h2 className="mt-2 font-heading font-black text-4xl md:text-5xl">الخلاصة</h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-5">
          {POINTS.map((p, i) => (
            <motion.div
              key={p.n}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ delay: i * 0.12, duration: 0.6 }}
              className="rounded-2xl bg-white/5 border border-white/10 p-6"
            >
              <span className="font-heading font-black text-3xl text-[#FFD700]/80">{p.n}</span>
              <p className="mt-3 text-white/90 text-lg leading-relaxed">{p.text}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.6 }}
          className="mt-12 rounded-2xl bg-white text-[#0B2545] p-6 text-center"
        >
          <p className="text-sm text-slate-500">أنجز هذا المشروع كلٌّ من التلاميذ</p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            {TEAM.map((m, i) => (
              <span key={i} className="inline-flex items-center gap-2 font-bold">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: m.color }} />
                {m.name}
              </span>
            ))}
          </div>
          <p className="mt-3 text-[#0055A4] font-bold">{CLASS_INFO}</p>
        </motion.div>
      </div>
    </section>
  );
}