export default function MetricCard({ label, value, unit, source }) {
  const hasValue = value != null && value !== "";
  return (
    <div className="rounded-2xl bg-card border border-border p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-heading text-xl font-bold mt-1">
        {hasValue ? Number(value).toLocaleString() : "—"}
        {unit && <span className="text-sm font-medium text-muted-foreground ml-1">{unit}</span>}
      </p>
      {source && <p className="text-[11px] text-muted-foreground mt-1">Source: {source}</p>}
    </div>
  );
}