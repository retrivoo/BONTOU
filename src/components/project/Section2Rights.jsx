import React from "react";
import { motion } from "framer-motion";
import SectionHeading from "./SectionHeading";

const RIGHTS = [
  { color: "#0055A4", title: "الحق في التعليم", text: "التعليم إجباري في تونس من سن السادسة إلى السادسة عشرة، ومجاني في المؤسسات التربوية العمومية. وهو من أهم الحقوق التي يضمنها القانون." },
  { color: "#E70013", title: "المساواة", text: "المواطنون متساوون في الحقوق والواجبات أمام القانون دون تمييز على أساس الجنس أو اللون أو الأصل أو الدين." },
  { color: "#C8643B", title: "احترام الكرامة", text: "لكل إنسان الحق في أن يُعامَل باحترام، ولا يجوز إهانته أو الاعتداء عليه جسديًّا أو معنويًّا." },
  { color: "#1F7A5A", title: "الحماية القانونية", text: "يحمي القانون كل مواطن، ويمكنه اللجوء إلى القضاء للدفاع عن حقوقه إذا تعرّض لها أي اعتداء." },
];

export default function Section2Rights() {
  return (
    <section id="s2" className="py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-5">
        <SectionHeading number="02" kicker="المحور الثاني" title="حقوق المواطن" subtitle="الحقوق التي يتمتّع بها المواطن التونسي على دستوره وقوانينه، وهي وجهُ المواطنة الآخر." />
        <div className="grid sm:grid-cols-2 gap-5">
          {RIGHTS.map((r, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ delay: i * 0.1, duration: 0.6 }}
              className="rounded-2xl p-6 bg-white border border-slate-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
            >
              <span className="inline-block w-2 h-10 rounded-full" style={{ backgroundColor: r.color }} />
              <p className="mt-3 font-heading font-bold text-xl text-[#0B2545]">{r.title}</p>
              <p className="mt-3 text-slate-700 leading-relaxed">{r.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}