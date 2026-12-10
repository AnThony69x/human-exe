const colors = { primary: "bg-primary", cyan: "bg-cyan", violet: "bg-violet" } as const;

export type ResultBarProps = {
  label: string;
  count: number;
  percent: number; // 0-100
  color?: keyof typeof colors;
  highlight?: boolean;
};

export function ResultBar({ label, count, percent, color = "primary", highlight }: ResultBarProps) {
  const pct = Math.max(0, Math.min(100, percent));
  return (
    <div role="group" aria-label={`${label}: ${Math.round(pct)}%, ${count} votos`} className={highlight ? "text-amber" : ""}>
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <span className="text-xl font-bold md:text-3xl">{label}</span>
        <span className="text-xl font-bold tabular-nums md:text-3xl">
          {Math.round(pct)}% <span className="text-base text-muted">({count})</span>
        </span>
      </div>
      <div className="h-6 overflow-hidden rounded-full bg-surface-2 md:h-9">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${colors[color]} ${highlight ? "shadow-[0_0_30px_-4px_var(--color-amber)]" : ""}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
