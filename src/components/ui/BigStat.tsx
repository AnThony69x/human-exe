export function BigStat({ value, text, color = "cyan", className = "" }: { value: string; text: string; color?: "cyan" | "violet" | "primary"; className?: string }) {
  const c = { cyan: "text-cyan", violet: "text-violet", primary: "text-primary" }[color];
  return (
    <div className={`text-center ${className}`}>
      <p className={`animate-reveal text-[clamp(6rem,26vw,22rem)] leading-none font-extrabold tracking-tight tabular-nums ${c}`}>{value}</p>
      <p className="mt-4 text-2xl font-bold md:text-5xl">{text}</p>
    </div>
  );
}
