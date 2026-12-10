import type { ButtonHTMLAttributes } from "react";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "option";
  size?: "md" | "lg" | "xl";
  /** option: marca la opción elegida */
  selected?: boolean;
};

const variants = {
  primary:
    "bg-primary text-white shadow-[0_0_40px_-8px_var(--color-primary)] hover:bg-primary-hover active:scale-[0.98]",
  ghost: "border border-line text-fg hover:bg-surface-2 active:scale-[0.98]",
  option:
    "w-full justify-start border-2 border-line bg-surface text-left hover:border-cyan active:scale-[0.99]",
};
const sizes = {
  md: "min-h-11 px-5 text-base rounded-(--radius-control)",
  lg: "min-h-14 px-7 text-lg rounded-(--radius-control)",
  xl: "min-h-20 px-12 text-2xl md:text-4xl rounded-2xl",
};

export function Button({ variant = "primary", size = "md", selected, className = "", type = "button", ...p }: ButtonProps) {
  const sel = selected ? "!border-cyan !bg-cyan/10 shadow-[0_0_30px_-8px_var(--color-cyan)]" : "";
  return (
    <button
      type={type}
      aria-pressed={variant === "option" ? !!selected : undefined}
      className={`inline-flex items-center justify-center gap-3 font-semibold tracking-tight transition duration-150 disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${sel} ${className}`}
      {...p}
    />
  );
}
