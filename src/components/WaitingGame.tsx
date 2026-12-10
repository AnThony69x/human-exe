"use client";

import { useEffect, useRef, useState } from "react";
import { Zap } from "lucide-react";

type Phase = "idle" | "wait" | "go" | "early" | "done";
const KEY = "humanexe.reflex.best";

function loadBest(): number | null {
  try {
    const v = typeof window === "undefined" ? null : Number(localStorage.getItem(KEY));
    return v && v > 0 ? v : null;
  } catch {
    return null;
  }
}

/** Test de reflejos local (sin BD) para entretener la espera. */
export function WaitingGame() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [ms, setMs] = useState(0);
  const [best, setBest] = useState<number | null>(loadBest);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const t0 = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  function tap() {
    if (phase === "wait") {
      clearTimeout(timer.current);
      setPhase("early");
    } else if (phase === "go") {
      const t = Math.round(performance.now() - t0.current);
      setMs(t);
      setPhase("done");
      if (best === null || t < best) {
        setBest(t);
        try { localStorage.setItem(KEY, String(t)); } catch { /* sin almacenamiento */ }
      }
    } else {
      setPhase("wait");
      timer.current = setTimeout(() => { t0.current = performance.now(); setPhase("go"); }, 1500 + Math.random() * 2500);
    }
  }

  const label = { idle: "Toca para empezar", wait: "Espera…", go: "¡Ahora!", early: "¡Demasiado pronto!", done: `${ms} ms` }[phase];
  const tone = { idle: "bg-surface-2 text-fg", wait: "bg-amber text-bg", go: "bg-mint text-bg", early: "bg-primary text-bg", done: "bg-surface-2 text-mint" }[phase];

  return (
    <section aria-label="Test de reflejos" className="flex flex-col items-center gap-3 text-center">
      <h2 className="flex items-center gap-2 font-mono text-muted"><Zap className="size-4" aria-hidden /> Test de reflejos</h2>
      <p className="text-sm text-muted">Toca cuando se ponga verde.</p>
      <button
        type="button"
        onClick={tap}
        className={`flex size-52 touch-manipulation items-center justify-center rounded-full border border-line p-4 text-2xl font-bold select-none transition-colors ${tone}`}
      >
        {label}
      </button>
      <p aria-live="polite" className="min-h-6 font-mono text-sm text-muted">
        {phase === "done" && `Tu tiempo: ${ms} ms. `}
        {phase === "early" && "Toca de nuevo para reintentar. "}
        {phase === "done" && "Toca para repetir. "}
        {best !== null && `Mejor marca: ${best} ms`}
      </p>
    </section>
  );
}
