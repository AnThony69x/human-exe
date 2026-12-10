import type { ButtonHTMLAttributes } from "react";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "option";
  size?: "md" | "lg" | "xl";
  /** option: marca la opción elegida */
  selected?: boolean;
};

const variants = {
  primary:
    "bg-primary text-on-primary shadow-[0_10px_26px_-12px_var(--color-primary)] hover:bg-primary-hover hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97]",
  ghost: "border-2 border-line text-fg hover:bg-surface-2 hover:border-violet hover:-translate-y-0.5 active:scale-[0.97]",
  option:
    "w-full justify-start border-2 border-line bg-surface text-left shadow-(--shadow-soft) hover:border-amber hover:bg-surface-2 hover:-translate-y-0.5 active:scale-[0.97]",
};
const sizes = {
  md: "min-h-11 px-5 text-base rounded-(--radius-control)",
  lg: "min-h-14 px-7 text-lg rounded-(--radius-control)",
  xl: "min-h-20 px-12 text-2xl md:text-4xl rounded-3xl",
};

export function Button({ variant = "primary", size = "md", selected, className = "", type = "button", ...p }: ButtonProps) {
  const sel = selected ? "!border-mint !bg-mint/15 shadow-[0_0_30px_-10px_var(--color-mint)]" : "";
  return (
    <button
      type={type}
      aria-pressed={variant === "option" ? !!selected : undefined}
      className={`inline-flex items-center justify-center gap-3 font-bold tracking-tight transition duration-150 disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${sel} ${className}`}
      {...p}
    />
  );
}
