import { useState, useRef, useEffect } from "react";
import { Home, Target, BarChart3, Trophy, User, ChevronLeft, Activity } from "lucide-react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import PullToRefresh from "@/components/PullToRefresh";

const TABS = [
  { to: "/", label: "Home", icon: Home },
  { to: "/goals", label: "Goals", icon: Target },
  { to: "/me", label: "Me", icon: Activity },
  { to: "/progress", label: "Progress", icon: BarChart3 },
  { to: "/leaderboard", label: "Ranks", icon: Trophy },
  { to: "/profile", label: "Profile", icon: User },
];

const tabOf = (pathname) =>
  TABS.find((t) => (t.to === "/" ? pathname === "/" : pathname.startsWith(t.to)));

const ROOT_TITLES = {
  "/": "BONTOU",
  "/goals": "Goals",
  "/me": "Me",
  "/progress": "Progress",
  "/leaderboard": "Ranks",
  "/profile": "Profile",
};

const CHILD_TITLES = {
  "/settings": "Settings",
  "/privacy": "Privacy Policy",
  "/terms": "Terms & Conditions",
  "/about": "About",
};

function headerTitle(pathname) {
  if (ROOT_TITLES[pathname]) return ROOT_TITLES[pathname];
  if (CHILD_TITLES[pathname]) return CHILD_TITLES[pathname];
  if (pathname.startsWith("/goals/")) return "Goal";
  return "Back";
}

export default function AppLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [refreshKey, setRefreshKey] = useState(0);
  const tabStacks = useRef({});

  const current = tabOf(pathname);
  const isRootTab = TABS.some((t) => t.to === pathname);

  // Record each visited path into the current tab's stack.
  useEffect(() => {
    if (!current) return;
    const key = current.to;
    const stack = tabStacks.current[key] || [];
    if (stack[stack.length - 1] !== pathname) {
      tabStacks.current[key] = [...stack, pathname];
    }
  }, [pathname, current]);

  const onTabClick = (t) => {
    if (current && current.to === t.to) {
      // Re-selecting the active tab resets its stack to root.
      tabStacks.current[t.to] = [t.to];
      navigate(t.to);
      return;
    }
    const stack = tabStacks.current[t.to];
    const target = stack && stack.length ? stack[stack.length - 1] : t.to;
    navigate(target);
  };

  const onBack = () => {
    if (current) {
      const stack = tabStacks.current[current.to] || [];
      if (stack.length > 1) {
        navigate(stack[stack.length - 2]);
      } else {
        navigate(current.to);
      }
    } else {
      navigate(-1);
    }
  };

  const onRefresh = async () => {
    setRefreshKey((k) => k + 1);
    await new Promise((r) => setTimeout(r, 650));
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header
        className="sticky top-0 z-30 bg-background/95 backdrop-blur border-b border-border"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="max-w-md mx-auto h-12 flex items-center px-2">
          {isRootTab ? (
            <span className="w-9" />
          ) : (
            <button
              onClick={onBack}
              aria-label="Back"
              className="w-9 h-9 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          <span className="flex-1 text-center font-heading font-semibold truncate px-2">
            {headerTitle(pathname)}
          </span>
          <span className="w-9" />
        </div>
      </header>

      <main className="flex-1 w-full max-w-md mx-auto px-4 pt-5 pb-28 flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.2 }}
            className="flex-1 flex flex-col"
          >
            <PullToRefresh onRefresh={onRefresh}>
              <div key={refreshKey} className="flex-1 flex flex-col">
                <Outlet />
              </div>
            </PullToRefresh>
          </motion.div>
        </AnimatePresence>
        <p className="mt-auto text-center text-xs text-muted-foreground pt-6 pb-2">Made with love by M Rayen A</p>
      </main>
      <nav
        role="tablist"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="max-w-md mx-auto grid grid-cols-6">
          {TABS.map((t) => {
            const active = pathname === t.to || (t.to !== "/" && pathname.startsWith(t.to));
            const Icon = t.icon;
            return (
              <button
                key={t.to}
                role="tab"
                aria-selected={active}
                aria-label={`${t.label} tab`}
                onClick={() => onTabClick(t)}
                className={`flex flex-col items-center gap-1 py-2.5 transition-colors ${
                  active ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? "stroke-[2.4]" : ""}`} />
                <span className="text-[11px] font-medium tracking-tight">{t.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}