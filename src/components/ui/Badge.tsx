import type { HTMLAttributes } from "react";

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & { tone?: "neutral" | "cyan" | "violet" | "live" };

const tones = {
  neutral: "border-line text-muted",
  cyan: "border-cyan/40 text-cyan bg-cyan/10",
  violet: "border-violet/40 text-violet bg-violet/10",
  live: "border-cyan/40 text-cyan bg-cyan/10",
};

export function Badge({ tone = "neutral", className = "", children, ...p }: BadgeProps) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-semibold ${tones[tone]} ${className}`} {...p}>
      {tone === "live" && <span aria-hidden className="size-2 rounded-full bg-cyan animate-pulse-ring" />}
      {children}
    </span>
  );
}
