export function BigStat({ value, text, color = "cyan", className = "" }: { value: string; text: string; color?: "cyan" | "violet" | "primary"; className?: string }) {
  const c = { cyan: "text-cyan", violet: "text-violet", primary: "text-primary" }[color];
  return (
    <div className={`text-center ${className}`}>
      <p className={`animate-reveal font-mono text-[clamp(6rem,26vw,22rem)] leading-none font-bold tabular-nums ${c}`}>{value}</p>
      <p className="mt-4 text-2xl font-semibold md:text-5xl">{text}</p>
    </div>
  );
}
