import { Timer } from "lucide-react";

const R = 45;
const C = 2 * Math.PI * R;

/** Anillo grande de cuenta atrás para el host; coral y con pulso en los últimos 5 s. */
export function RoundTimer({ remaining, total }: { remaining: number; total: number }) {
  const urgent = remaining <= 5;
  return (
    <div className="relative mx-auto size-48 md:size-64" role="timer" aria-label={remaining === 0 ? "Tiempo agotado" : `${remaining} segundos restantes`}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={R} fill="none" strokeWidth="7" className="stroke-surface-2" />
        <circle
          cx="50" cy="50" r={R} fill="none" strokeWidth="7" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - remaining / total)}
          className={`transition-[stroke-dashoffset] duration-300 ease-linear ${urgent ? "stroke-coral" : "stroke-cyan"}`}
        />
      </svg>
      <div className={`absolute inset-0 flex flex-col items-center justify-center font-mono ${urgent ? "animate-pulse text-primary" : "text-fg"}`}>
        {remaining === 0 ? (
          <span className="animate-pop text-3xl font-bold md:text-4xl">¡Tiempo!</span>
        ) : (
          <>
            <Timer className="mb-1 size-6 text-muted" aria-hidden />
            <span key={remaining} className="animate-count text-6xl leading-none font-bold md:text-7xl">{remaining}</span>
          </>
        )}
      </div>
    </div>
  );
}
