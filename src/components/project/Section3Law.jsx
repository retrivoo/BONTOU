import React from "react";
import { motion } from "framer-motion";
import SectionHeading from "./SectionHeading";

const BLOCKS = [
  { tag: "التعريف", title: "ما هو القانون؟", text: "مجموعة قواعد ملزمة للجميع تنظّم العلاقات بين الناس. تصدر عن السلطة التشريعية وتُنشر في الرائد الرسمي للجمهورية التونسية." },
  { tag: "الغاية", title: "لماذا نحتاج القانون؟", text: "القوانين تنظّم الحياة الاجتماعية وتحمي الحقوق وتحقّق العدل والأمن، وتضع حدودًا واضحة لكل سلوك." },
  { tag: "الالتزام", title: "واجبات المواطن", text: "احترام القانون، واحترام حقوق الآخرين، والمحافظة على الممتلكات العمومية، والتحمّل الفردي لمسؤولية الأخطاء." },
];

export default function Section3Law() {
  return (
    <section id="s3" className="py-20 md:py-28 bg-[#0B2545] text-white">
      <div className="max-w-6xl mx-auto px-5">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.6 }} className="mb-10">
          <div className="flex items-center gap-3">
            <span className="font-heading font-black text-4xl md:text-5xl text-[#FFD700]">03</span>
            <span className="h-px flex-1 max-w-24 bg-white/20" />
            <span className="text-sm font-bold text-[#FFD700]">المحور الثالث</span>
          </div>
          <h2 className="mt-4 font-heading font-black text-3xl md:text-5xl">الواجبات والقانون</h2>
          <p className="mt-3 text-white/85 text-lg max-w-2xl">الوجه الآخر للمواطنة: ما يُلتزم به المواطن تجاه بلده، ودور القانون في تنظيم هذه الالتزامات.</p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-5">
          {BLOCKS.map((b, i) => (
            <motion.article
              key={i}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ delay: i * 0.12, duration: 0.6 }}
              className="rounded-2xl bg-white/5 border border-white/10 p-6 hover:bg-white/10 transition-all duration-300"
            >
              <p className="text-sm font-bold text-[#FFD700]">{b.tag}</p>
              <p className="mt-2 font-heading font-bold text-xl">{b.title}</p>
              <p className="mt-3 text-white/85 leading-relaxed">{b.text}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}