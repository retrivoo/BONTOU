// Health metric categories the user can grant per provider.
// `icon` keys must exist in src/lib/icons.jsx DynamicIcon MAP.
export const HEALTH_CATEGORIES = [
  { id: "steps", label: "Steps", icon: "Footprints", desc: "Daily step count", unit: "steps" },
  { id: "distance", label: "Distance", icon: "Route", desc: "Walking & running distance", unit: "km" },
  { id: "calories", label: "Active calories", icon: "Flame", desc: "Calories burned", unit: "kcal" },
  { id: "active_minutes", label: "Active minutes", icon: "Activity", desc: "Time spent active", unit: "min" },
  { id: "heart_rate", label: "Heart rate", icon: "Heart", desc: "Heart rate readings", unit: "bpm" },
  { id: "sleep", label: "Sleep", icon: "Moon", desc: "Sleep sessions", unit: "h" },
  { id: "workouts", label: "Workouts", icon: "Dumbbell", desc: "Exercise sessions" },
  { id: "weight", label: "Weight", icon: "Scale", desc: "Body weight", unit: "kg" },
];

export const categoryLabel = (id) => HEALTH_CATEGORIES.find((c) => c.id === id)?.label || id;