// Literal Tailwind class strings per goal color. Kept literal so the build
// purge keeps them. Never build these dynamically.
export const GOAL_COLORS = {
  emerald: { soft: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500", ring: "ring-emerald-200", grad: "from-emerald-500 to-teal-500" },
  indigo: { soft: "bg-indigo-50", text: "text-indigo-700", dot: "bg-indigo-500", ring: "ring-indigo-200", grad: "from-indigo-500 to-blue-500" },
  amber: { soft: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500", ring: "ring-amber-200", grad: "from-amber-500 to-orange-500" },
  rose: { soft: "bg-rose-50", text: "text-rose-700", dot: "bg-rose-500", ring: "ring-rose-200", grad: "from-rose-500 to-pink-500" },
  sky: { soft: "bg-sky-50", text: "text-sky-700", dot: "bg-sky-500", ring: "ring-sky-200", grad: "from-sky-500 to-cyan-500" },
  violet: { soft: "bg-violet-50", text: "text-violet-700", dot: "bg-violet-500", ring: "ring-violet-200", grad: "from-violet-500 to-purple-500" },
  orange: { soft: "bg-orange-50", text: "text-orange-700", dot: "bg-orange-500", ring: "ring-orange-200", grad: "from-orange-500 to-red-500" },
  teal: { soft: "bg-teal-50", text: "text-teal-700", dot: "bg-teal-500", ring: "ring-teal-200", grad: "from-teal-500 to-emerald-500" },
};

export const COLOR_KEYS = Object.keys(GOAL_COLORS);

export function colorOf(name) {
  return GOAL_COLORS[name] || GOAL_COLORS.emerald;
}

export const AVATAR_COLORS = COLOR_KEYS;