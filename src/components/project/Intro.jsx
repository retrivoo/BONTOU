import React from "react";
import { motion } from "framer-motion";
import { ScrollText, Users, Trophy } from "lucide-react";

export default function Intro() {
  return (
    <section id="intro" className="py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-5">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: 60 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.7 }}
          >
            <p className="text-[#E70013] font-bold">ما هذا المشروع؟</p>
            <h2 className="mt-2 font-heading font-black text-4xl md:text-5xl text-[#0B2545]">حول المواطنة في تونس</h2>
            <p className="mt-5 text-slate-700 text-lg leading-relaxed">
              المواطنة ليست مجرد حمل وثيقة، بل علاقة متبادلة بين الفرد ووطنه. في هذا المشروع نتناول مفهوم المواطنة من أربعة محاور،
              انطلاقًا من علاقة المواطن بمجتمعه وانتهاءً بالمؤسسات التي تؤطّر حياته اليومية.
            </p>
            <p className="mt-4 text-slate-600 text-lg leading-relaxed">
              هدفنا أن نفهم الدور الذي يُنتظر من كل مواطن تونسي أن يؤدّيه: حقوق يتمتّع بها، وواجبات يلتزم بها، ومؤسسات يتعامل معها بوعي وفعالية.
            </p>
          </motion.div>

          <div className="grid gap-4">
            {[
              { icon: Users, title: "منظور اجتماعي", text: "العلاقة بين المواطن والمجتمع وقيم العيش المشترك." },
              { icon: ScrollText, title: "منظور قانوني", text: "الحقوق التي يضمنها القانون والواجبات التي تفرضها المواطنة." },
              { icon: Trophy, title: "منظور مؤسسي", text: "دور المؤسسات العمومية في خدمة المواطن وتأطير حياته." },
            ].map((c, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ delay: i * 0.12, duration: 0.6 }}
                className="flex gap-4 bg-white rounded-2xl p-5 shadow-sm border border-slate-100"
              >
                <span className="shrink-0 w-12 h-12 rounded-xl bg-[#0055A4] text-white grid place-items-center">
                  <c.icon className="w-6 h-6" />
                </span>
                <div>
                  <p className="font-heading font-bold text-lg text-[#0B2545]">{c.title}</p>
                  <p className="text-slate-600">{c.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}