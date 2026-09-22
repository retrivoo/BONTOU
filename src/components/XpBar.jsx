export default function XpBar({ into, total, className = "" }) {
  const pct = total > 0 ? Math.min(100, Math.round((into / total) * 100)) : 0;
  return (
    <div className={`h-2 w-full rounded-full bg-muted overflow-hidden ${className}`}>
      <div
        className="h-full rounded-full bg-emerald-500 transition-all duration-700 ease-out"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}