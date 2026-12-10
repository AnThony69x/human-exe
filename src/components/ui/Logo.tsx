export function Logo({ size = "md", glitch = true, className = "" }: { size?: "sm" | "md" | "xl"; glitch?: boolean; className?: string }) {
  const s = { sm: "text-lg", md: "text-2xl", xl: "text-6xl md:text-8xl" }[size];
  return (
    <span
      aria-label="HUMAN.exe"
      className={`inline-block font-mono font-bold tracking-tight ${s} ${glitch ? "animate-glitch" : ""} ${className}`}
    >
      <span aria-hidden>HUMAN</span>
      <span aria-hidden className="text-cyan">.exe</span>
      <span aria-hidden className="ml-1 inline-block h-[0.9em] w-[0.5em] translate-y-[0.1em] bg-cyan motion-safe:animate-pulse" />
    </span>
  );
}
