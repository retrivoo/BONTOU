import { useRef, useState } from "react";

const THRESHOLD = 56;
const MAX = 90;

export default function PullToRefresh({ onRefresh, children }) {
  const startY = useRef(0);
  const pull = useRef(0);
  const armed = useRef(false);
  const [distance, setDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const onTouchStart = (e) => {
    if (refreshing) return;
    if (window.scrollY <= 0) {
      startY.current = e.touches[0].clientY;
      armed.current = true;
    } else {
      armed.current = false;
    }
  };

  const onTouchMove = (e) => {
    if (!armed.current || refreshing) return;
    const dy = e.touches[0].clientY - startY.current;
    if (dy <= 0) {
      pull.current = 0;
      setDistance(0);
      return;
    }
    const d = Math.min(dy * 0.5, MAX);
    pull.current = d;
    setDistance(d);
  };

  const onTouchEnd = async () => {
    if (!armed.current) return;
    armed.current = false;
    if (pull.current > THRESHOLD) {
      setRefreshing(true);
      setDistance(THRESHOLD);
      pull.current = 0;
      try {
        await onRefresh?.();
      } finally {
        setRefreshing(false);
        setDistance(0);
      }
    } else {
      pull.current = 0;
      setDistance(0);
    }
  };

  const show = distance > 0 || refreshing;

  return (
    <div
      className="relative flex-1 flex flex-col"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {show && (
        <div
          className="absolute left-1/2 -translate-x-1/2 z-30 flex items-center justify-center pointer-events-none"
          style={{ top: distance - 28, transition: refreshing ? "none" : "top 0.2s ease" }}
        >
          <div
            className={`w-7 h-7 rounded-full border-2 border-muted-foreground/30 border-t-emerald-500 ${
              refreshing ? "animate-spin" : ""
            }`}
          />
        </div>
      )}
      <div
        style={{
          transform: `translateY(${distance}px)`,
          transition: refreshing ? "none" : "transform 0.2s ease",
        }}
        className="flex-1 flex flex-col"
      >
        {children}
      </div>
    </div>
  );
}