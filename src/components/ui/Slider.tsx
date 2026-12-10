import { useId } from "react";

export type SliderProps = {
  value: number; // 0-100
  onChange: (value: number) => void;
  label: string;
  disabled?: boolean;
  className?: string;
};

export function Slider({ value, onChange, label, disabled, className = "" }: SliderProps) {
  const id = useId();
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className={`rounded-(--radius-card) border border-line bg-surface p-6 shadow-(--shadow-soft) ${className}`}>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-lg font-bold md:text-xl">{label}</label>
        <output htmlFor={id} className="text-6xl font-extrabold tabular-nums text-amber md:text-7xl">{v}%</output>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={1}
        value={v}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={`${v}%`}
        className="slider mt-6 block h-11 w-full cursor-pointer disabled:opacity-50"
        style={{ ["--fill" as string]: `${v}%` }}
      />
    </div>
  );
}
