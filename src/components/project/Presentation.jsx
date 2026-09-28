import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Play, Presentation as PresentIcon } from "lucide-react";
import { Image } from "@/components/ui/image";
import { IMAGES, CLASS_INFO, TEAM } from "@/lib/content";
import { INSTITUTIONS } from "@/lib/institutions";

/* شريحة: عنوان كبير + نقط + بطاقات اختيارية / ملاحظة أسفل */
const SLIDES = [
  {
    id: "cover",
    accent: "#0055A4",
    bg: IMAGES.school,
    kicker: "مشروع بحث · " + CLASS_INFO,
    title: ["دور المواطن", "في مؤسسات المجتمع والقانون"],
    points: [
      "علاقة المواطن بمجتمعه",
      "حقوق المواطن وواجباته",
      "مؤسسات الدولة التي تنظّم حياته",
    ],
    img: IMAGES.school,
    imgLabel: "المعهد — أوّل مؤسسة يؤطر حياة التلميذ",
  },
  {
    id: "s1",
    accent: "#0055A4",
    number: "01",
    title: "المواطن والمجتمع",
    lead: "العلاقة المتبادلة بين الفرد والجماعة، وما تعنيه فعليًّا كلمة «مواطن».",
    cards: [
      { t: "المواطن", d: "كل شخص يحمل الجنسية التونسية. له حقوق وعليه واجبات تجاه وطنه وتجاه الآخرين." },
      { t: "المجتمع", d: "مجموعة من الأشخاص تجمعهم قيم وقواعد ومصالح مشتركة، من العائلة إلى الوطن." },
      { t: "القيم المشتركة", d: "التضامن، الاحترام، التعاون والنظام، وهي صمغ العيش المشترك." },
    ],
  },
  {
    id: "s2",
    accent: "#E70013",
    number: "02",
    title: "حقوق المواطن",
    lead: "الحقوق التي يتمتّع بها المواطن التونسي على دستوره وقوانينه.",
    cards: [
      { t: "الحق في التعليم", d: "إجباري من سن السادسة إلى السادسة عشرة، ومجاني في المؤسسات العمومية." },
      { t: "المساواة", d: "متساوون في الحقوق والواجبات أمام القانون دون تمييز." },
      { t: "احترام الكرامة", d: "لكل إنسان الحق في أن يُعامَل باحترام دون إهانة أو اعتداء." },
      { t: "الحماية القانونية", d: "اللجوء إلى القضاء للدفاع عن الحق إذا تعرّض لأي اعتداء." },
    ],
  },
  {
    id: "s3",
    accent: "#FFD700",
    dark: true,
    number: "03",
    title: "الواجبات والقانون",
    lead: "الوجه الآخر للمواطنة: ما يُلتزم به المواطن تجاه بلده، ودور القانون في تنظيم ذلك.",
    cards: [
      { t: "ما هو القانون؟", d: "مجموعة قواعد ملزمة للجميع، تصدر عن السلطة التشريعية وتُنشر في الرائد الرسمي." },
      { t: "لماذا نحتاجه؟", d: "ينظّم الحياة، يحمي الحقوق، ويحقّق العدل والأمن." },
      { t: "واجبات المواطن", d: "احترام القانون واحترام الآخرين والمحافظة على الملك العمومي." },
    ],
  },
  {
    id: "s4",
    accent: "#1F7A5A",
    number: "04",
    title: "المواطن والمؤسسات",
    lead: "كل مؤسسة في خدمة المواطن، ولكل منها دور محدد.",
    cards: INSTITUTIONS.map((i) => ({ t: i.emoji + " " + i.name, d: i.role })),
  },
  {
    id: "conclusion",
    accent: "#0B2545",
    dark: true,
    number: "05",
    title: "الخلاصة",
    cards: [
      { t: "المواطن عضو فاعل", d: "لا مجرّد ساكن: يتعاون، يحترم، ويساهم في تحسين محيطه." },
      { t: "حقوق وواجبات", d: "لكل مواطن حقوق يضمنها القانون وعليه واجبات تحمي حقوق الآخرين." },
      { t: "المؤسسات في خدمة المواطن", d: "يساهم المواطن في نجاحها باحترامها والتفاعل الواعي معها." },
    ],
    team: TEAM.map((m) => m.name),
  },
];

const slideVariants = {
  enter: (dir) => ({ x: dir > 0 ? "60%" : "-60%", opacity: 0, scale: 0.98 }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (dir) => ({ x: dir > 0 ? "-60%" : "60%", opacity: 0, scale: 0.98 }),
};

function Stagger({ children, delay = 0, className = "" }) {
  return (
    <motion.div
      initial="hidden" animate="show" exit="hidden"
      variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: delay } } }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Reveal({ children, ...rest }) {
  return (
    <motion.div
      variants={{ hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0 } }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

function CoverSlide({ s }) {
  return (
    <div className="relative h-full w-full bg-[#0055A4] overflow-hidden text-white">
      <div className="absolute inset-0 opacity-30">
        <Image src={s.bg} alt="" className="w-full h-full" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-br from-[#003A70]/80 via-[#0055A4]/70 to-[#0B2545]" />
      <Stagger className="relative h-full flex flex-col items-center justify-center text-center px-8" delay={0.1}>
        <Reveal>
          <span className="inline-flex items-center gap-2 text-sm bg-white/15 px-4 py-1.5 rounded-full">{s.kicker}</span>
        </Reveal>
        <Reveal>
          <h1 className="mt-6 font-heading font-black text-5xl md:text-8xl leading-[1.1] text-balance">
            {s.title[0]}
            <span className="block text-[#FFD700]">{s.title[1]}</span>
          </h1>
        </Reveal>
        <Stagger className="mt-8 grid gap-3 text-lg md:text-xl" delay={0.4}>
          {s.points.map((p, i) => (
            <Reveal key={i} className="flex items-center justify-center gap-3">
              <span className="w-2 h-2 rounded-full bg-[#FFD700]" /> {p}
            </Reveal>
          ))}
        </Stagger>
      </Stagger>
      <p className="absolute bottom-8 left-1/2 -translate-x-1/2 text-sm text-white/70">{s.imgLabel}</p>
    </div>
  );
}

function ContentSlide({ s }) {
  const dark = s.dark;
  return (
    <div
      className={`relative h-full w-full overflow-hidden flex items-center ${dark ? "bg-[#0B2545] text-white" : "bg-[#FBF6EE] text-[#0B2545]"}`}
    >
      <div className="absolute inset-0 zellige" style={{ opacity: dark ? 0.12 : 0.6 }} />
      <div className="relative max-w-5xl mx-auto px-8 md:px-12 w-full">
        <Stagger>
          <Reveal className="flex items-center gap-4">
            <span className="font-heading font-black text-6xl md:text-7xl" style={{ color: s.accent === "#FFD700" ? (dark ? "#FFD700" : "#C8643B") : s.accent }}>
              {s.number}
            </span>
            <span className="h-px w-20" style={{ backgroundColor: s.accent === "#FFD700" ? "#FFD700" : s.accent + "55" }} />
          </Reveal>
          <Reveal>
            <h2 className="mt-4 font-heading font-black text-4xl md:text-6xl">{s.title}</h2>
          </Reveal>
          <Reveal>
            <p className={`mt-3 text-xl md:text-2xl max-w-3xl ${dark ? "text-white/80" : "text-slate-600"}`}>{s.lead}</p>
          </Reveal>
        </Stagger>

        <Stagger className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5" delay={0.35}>
          {s.cards.map((c, i) => (
            <Reveal
              key={i}
              className={`rounded-2xl p-5 ${dark ? "bg-white/5 border border-white/10" : "bg-white border border-slate-100 shadow-sm"}`}
            >
              <p className="font-heading font-bold text-xl leading-snug">{c.t}</p>
              <p className={`mt-2 text-[15px] leading-relaxed ${dark ? "text-white/80" : "text-slate-600"}`}>{c.d}</p>
            </Reveal>
          ))}
        </Stagger>

        {s.team && (
          <Reveal className="mt-8 flex flex-wrap gap-3 justify-center">
            {s.team.map((name, i) => (
              <span key={i} className="rounded-full bg-white text-[#0B2545] font-bold px-4 py-1.5 text-sm">{name}</span>
            ))}
          </Reveal>
        )}
      </div>
    </div>
  );
}

export default function Presentation({ onClose }) {
  const [[index, dir], setState] = useState([0, 1]);
  const total = SLIDES.length;
  const s = SLIDES[index];

  const go = useCallback((n) => {
    setState(([cur]) => {
      const target = Math.max(0, Math.min(total - 1, cur + n));
      return [target, n > 0 ? 1 : -1];
    });
  }, [total]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === " " || e.key === "Enter") { e.preventDefault(); go(1); }
      else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black"
      dir="rtl"
    >
      <AnimatePresence mode="wait" custom={dir}>
        <motion.div
          key={index}
          custom={dir}
          variants={slideVariants}
          initial="enter" animate="center" exit="exit"
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="h-full w-full"
        >
          {index === 0 ? <CoverSlide s={s} /> : <ContentSlide s={s} />}
        </motion.div>
      </AnimatePresence>

      {/* شريط تحكم علوي */}
      <div className="absolute top-4 inset-x-4 flex items-center justify-between z-10">
        <button onClick={onClose} className="flex items-center gap-2 text-white/80 hover:text-white bg-white/10 backdrop-blur px-4 py-2 rounded-full text-sm font-bold transition">
          <X className="w-4 h-4" /> خروج
        </button>
        <span className="text-white/70 text-sm bg-white/10 backdrop-blur px-3 py-2 rounded-full font-bold">
          {index + 1} / {total}
        </span>
      </div>

      {/* أزرار تنقّل */}
      <div className="absolute bottom-6 inset-x-4 flex items-center justify-between z-10">
        <button
          onClick={() => go(-1)} disabled={index === 0}
          className="flex items-center gap-2 text-white bg-white/10 hover:bg-white/20 disabled:opacity-30 backdrop-blur px-5 py-3 rounded-full font-bold transition"
        >
          <ChevronRight className="w-5 h-5" /> السابق
        </button>
        {index < total - 1 ? (
          <button
            onClick={() => go(1)}
            className="flex items-center gap-2 text-[#0B2545] bg-[#FFD700] hover:bg-[#ffe33d] px-6 py-3 rounded-full font-bold shadow-lg transition"
          >
            التالي <ChevronLeft className="w-5 h-5" />
          </button>
        ) : (
          <button onClick={onClose} className="flex items-center gap-2 text-[#0B2545] bg-white hover:bg-slate-100 px-6 py-3 rounded-full font-bold shadow-lg transition">
            إنهاء العرض <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* تلميح */}
      {index < total - 1 && (
        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
          className="absolute bottom-24 left-1/2 -translate-x-1/2 text-white/50 text-xs flex items-center gap-1.5"
        >
          <Play className="w-3 h-3" /> اضغط مسافة أو السهم للتنقّل — Esc للخروج
        </motion.p>
      )}
    </motion.div>
  );
}