import React from "react";
import { motion } from "framer-motion";
import SectionHeading from "./SectionHeading";

const BLOCKS = [
  { title: "المواطن", text: "هو كل شخص يحمل الجنسية التونسية. له حقوق يتمتّع بها، وعليه واجبات تجاه وطنه وتجاه الآخرين. المواطنة تجمع بين الانتماء والمسؤولية." },
  { title: "المجتمع", text: "مجموعة من الأشخاص يعيشون في نطاق جغرافي واحد وتجمعهم قيم وقواعد ومصالح مشتركة. تبدأ من العائلة والأحياء وتصل إلى الوطن." },
  { title: "القيم المشتركة", text: "التضامن، الاحترام، التعاون، والنظام. هذه القيم تنسج شبكة العلاقات التي يقوم عليها المجتمع وتسهّل العيش المشترك." },
];

export default function Section1Community() {
  return (
    <section id="s1" className="py-20 md:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-5">
        <SectionHeading number="01" kicker="المحور الأول" title="المواطن والمجتمع" subtitle="العلاقة المتبادلة بين الفرد والجماعة، وما تعنيه فعليًا كلمة «مواطن»." />
        <div className="grid md:grid-cols-3 gap-5">
          {BLOCKS.map((b, i) => (
            <motion.article
              key={i}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ delay: i * 0.12, duration: 0.6 }}
              className="border-t-4 border-[#0055A4] bg-[#F7FAFF] rounded-2xl p-6 hover:bg-white hover:shadow-lg transition-all duration-300"
            >
              <p className="font-heading font-bold text-xl text-[#0B2545]">{b.title}</p>
              <p className="mt-3 text-slate-700 leading-relaxed">{b.text}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}