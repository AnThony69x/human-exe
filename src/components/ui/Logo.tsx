export function Logo({ size = "md", glitch = true, className = "" }: { size?: "sm" | "md" | "xl"; glitch?: boolean; className?: string }) {
  const s = { sm: "text-xl", md: "text-3xl", xl: "text-6xl md:text-8xl" }[size];
  return (
    <span
      aria-label="HUMAN.exe"
      className={`inline-flex items-baseline font-sans font-extrabold tracking-tight ${s} ${glitch ? "animate-glitch" : ""} ${className}`}
    >
      <span aria-hidden>human</span>
      <span aria-hidden className="ml-[0.08em] rounded-[0.35em] bg-coral px-[0.22em] text-on-primary">.exe</span>
      <span aria-hidden className="ml-[0.12em] inline-block size-[0.28em] rounded-full bg-amber motion-safe:animate-pulse" />
    </span>
  );
}
