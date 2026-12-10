"use client";

import { useState } from "react";
import { ArrowRight, Brain, Eye, Flame, Trophy } from "lucide-react";
import { Button, Card, Slider } from "@/components/ui";
import { HUMAN_FACTS, type HumanFact } from "@/components/humanFacts";

const KEY = "humanexe.guess.best";

function loadBest(): number {
  try {
    return Number(localStorage.getItem(KEY)) || 0;
  } catch {
    return 0;
  }
}

function shuffled(): HumanFact[] {
  const a = [...HUMAN_FACTS];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function verdict(diff: number) {
  if (diff <= 5) return { text: "¡Lees mentes!", tone: "text-mint" };
  if (diff <= 15) return { text: "Muy cerca", tone: "text-amber" };
  return { text: "Los humanos te sorprendieron", tone: "text-primary" };
}

/** Juego local "Adivina al humano" (sin BD) para entretener la espera. */
export function WaitingGame() {
  // Orden vacío hasta pulsar "Jugar": evita desajuste de hidratación con el azar.
  const [order, setOrder] = useState<HumanFact[]>([]);
  const [i, setI] = useState(0);
  const [guess, setGuess] = useState(50);
  const [revealed, setRevealed] = useState(false);
  const [total, setTotal] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);

  function start() {
    setOrder(shuffled());
    setBest(loadBest());
  }

  if (order.length === 0) {
    return (
      <section aria-label="Adivina al humano" className="flex flex-col items-center gap-3 text-center">
        <h2 className="flex items-center gap-2 font-mono text-muted"><Brain className="size-4" aria-hidden /> Adivina al humano</h2>
        <p className="text-sm text-muted">Experimentos reales. ¿Cuánto conoces a la gente?</p>
        <Button onClick={start}>Jugar</Button>
      </section>
    );
  }

  const fact = order[i];
  const diff = Math.abs(guess - fact.answer);
  const points = Math.max(0, 100 - diff);
  const v = verdict(diff);

  function reveal() {
    const hit = diff <= 15;
    const t = total + points;
    setTotal(t);
    setStreak(hit ? streak + 1 : 0);
    setRevealed(true);
    if (t > best) {
      setBest(t);
      try { localStorage.setItem(KEY, String(t)); } catch { /* sin almacenamiento */ }
    }
  }

  function next() {
    if (i + 1 >= order.length) {
      setOrder(shuffled());
      setI(0);
    } else {
      setI(i + 1);
    }
    setGuess(50);
    setRevealed(false);
  }

  return (
    <section aria-label="Adivina al humano" className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-sm text-muted">
        <h2 className="flex items-center gap-2"><Brain className="size-4" aria-hidden /> Adivina al humano</h2>
        <p className="flex items-center gap-4" aria-live="polite">
          <span>{total} pts</span>
          <span className="flex items-center gap-1 text-amber"><Flame className="size-4" aria-hidden /> Racha {streak}</span>
          <span className="flex items-center gap-1 text-violet"><Trophy className="size-4" aria-hidden /> Mejor {best}</span>
        </p>
      </div>

      <Card glow="violet" className="flex flex-col gap-4 p-4 md:p-6">
        <p className="flex items-center gap-2 font-mono text-xs text-cyan">
          <Eye className="size-4" aria-hidden /> {fact.topic} · {fact.source}
        </p>
        <p className="text-lg font-bold md:text-xl">{fact.question}</p>
        <Slider label="Tu apuesta" value={guess} onChange={setGuess} disabled={revealed} />

        {revealed ? (
          <div role="status" className="animate-pop flex flex-col gap-2 text-center">
            <p className="animate-count text-5xl font-extrabold tabular-nums text-mint">{fact.answer}%</p>
            <p className={`text-xl font-bold ${v.tone}`}>{v.text}</p>
            <p className="font-mono text-sm text-muted">Diferencia: {diff} · +{points} puntos</p>
            <p className="text-sm text-muted">{fact.context}</p>
            <Button onClick={next} className="mt-2 self-center">Siguiente <ArrowRight className="size-5" aria-hidden /></Button>
          </div>
        ) : (
          <Button onClick={reveal} className="self-center">Revelar</Button>
        )}
      </Card>
    </section>
  );
}
