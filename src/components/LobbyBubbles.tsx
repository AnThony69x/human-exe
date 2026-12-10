import { Users } from "lucide-react";

const COLORS = ["bg-coral", "bg-amber", "bg-mint", "bg-cyan", "bg-violet"];
const SIZES = ["size-4", "size-6", "size-5", "size-8", "size-3"];
const MAX = 60;

/** Cada participante es una burbuja flotante alrededor del contador (máx. 60 visibles). */
export function LobbyBubbles({ count }: { count: number }) {
  const shown = Math.min(count, MAX);
  return (
    <div className="relative mx-auto aspect-square w-full max-w-lg" role="status" aria-live="polite">
      {Array.from({ length: shown }, (_, i) => {
        const a = (i * 137.5 * Math.PI) / 180;
        const r = 26 + 22 * Math.sqrt(i / MAX);
        return (
          <span
            key={i}
            aria-hidden
            className={`absolute animate-float rounded-full opacity-80 ${COLORS[i % COLORS.length]} ${SIZES[i % SIZES.length]}`}
            style={{ left: `${50 + r * Math.cos(a)}%`, top: `${50 + r * Math.sin(a)}%`, animationDelay: `${(i * 370) % 3000}ms` }}
          />
        );
      })}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <Users className="mb-2 size-8 text-muted" aria-hidden />
        <span key={count} className="animate-count font-mono text-7xl leading-none font-bold">{count}</span>
        <p className="mt-2 text-lg text-muted">{count === 0 ? "Esperando a que se una el público…" : count === 1 ? "persona dentro" : "personas dentro"}</p>
      </div>
    </div>
  );
}
