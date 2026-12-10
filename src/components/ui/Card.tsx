import type { HTMLAttributes } from "react";

export type CardProps = HTMLAttributes<HTMLDivElement> & { glow?: "none" | "cyan" | "violet" | "primary" };

const glows = {
  none: "",
  cyan: "border-cyan/40 shadow-[0_0_60px_-24px_var(--color-cyan)]",
  violet: "border-violet/40 shadow-[0_0_60px_-20px_var(--color-violet)]",
  primary: "border-primary/50 shadow-[0_0_60px_-20px_var(--color-primary)]",
};

export function Card({ glow = "none", className = "", ...p }: CardProps) {
  return <div className={`rounded-(--radius-card) border border-line bg-surface shadow-(--shadow-soft) p-6 md:p-8 ${glows[glow]} ${className}`} {...p} />;
}
