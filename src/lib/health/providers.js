// Modular health-provider registry. Each adapter exposes a uniform interface so
// BONTOU never couples to one manufacturer. A native BONTOU build injects
// window.BONTOU_HEALTH = { platform, providers?, connect(), getMetrics(), disconnect() }
// to make a provider connect for real. In the web/PWA runtime there is no bridge,
// so available() returns false and the UI honestly shows "Not available here" —
// nothing is faked.
const NATIVE = typeof window !== "undefined" ? window.BONTOU_HEALTH : undefined;

const ALL = ["steps", "distance", "calories", "active_minutes", "heart_rate", "sleep", "workouts", "weight"];

export const HEALTH_PROVIDERS = [
  {
    id: "apple_health",
    name: "Apple Health",
    platforms: ["iOS"],
    desc: "HealthKit on iPhone. Steps, workouts, heart rate, sleep and more.",
    supportedCategories: ALL,
    available: () => NATIVE?.platform === "ios" && typeof NATIVE.connect === "function",
  },
  {
    id: "health_connect",
    name: "Android Health Connect",
    platforms: ["Android"],
    desc: "Google's on-device health-data hub (Android 14+) and supported wearables.",
    supportedCategories: ALL,
    available: () => NATIVE?.platform === "android" && typeof NATIVE.connect === "function",
  },
  {
    id: "honor_health",
    name: "Honor Health",
    platforms: ["Android", "iOS"],
    desc: "Honor wearables. Honor does not expose a public third-party API for every metric — where unsupported, use Health Connect instead.",
    supportedCategories: ["steps", "distance", "calories", "heart_rate", "sleep", "workouts"],
    available: () => Array.isArray(NATIVE?.providers) && NATIVE.providers.includes("honor_health"),
  },
  {
    id: "samsung_health",
    name: "Samsung Health",
    platforms: ["Android"],
    desc: "Galaxy Watch / Samsung Health. On modern Samsung devices data is exposed through Health Connect.",
    supportedCategories: ["steps", "distance", "calories", "heart_rate", "sleep", "workouts"],
    available: () => Array.isArray(NATIVE?.providers) && NATIVE.providers.includes("samsung_health"),
  },
  {
    id: "wearable",
    name: "Generic wearable / tracker",
    platforms: ["Android", "iOS"],
    desc: "Any compatible fitness tracker whose data reaches Health Connect or HealthKit.",
    supportedCategories: ["steps", "distance", "calories", "heart_rate", "sleep", "workouts"],
    available: () => Array.isArray(NATIVE?.providers) && NATIVE.providers.includes("wearable"),
  },
];

export const getProvider = (id) => HEALTH_PROVIDERS.find((p) => p.id === id);