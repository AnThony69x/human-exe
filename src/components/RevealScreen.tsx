"use client";
import { Target } from "lucide-react";

import type { ReactNode } from "react";
import type { Experiment } from "@/hooks/useRoomLive";
import { useCountUp } from "@/hooks/useCountUp";

type Props = { experiment: Experiment; avg?: number | null; mine?: number | null; children?: ReactNode };

export function RevealScreen({ experiment, avg, mine, children }: Props) {
  const real = experiment.reveal_value;
  const showStat = real != null && avg != null;
  const avgShown = useCountUp(avg ?? 0);
  const realShown = useCountUp(real ?? 0);
  const diff = showStat ? Math.abs(avg - real) : 0;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="The reveal"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 overflow-y-auto bg-bg p-6 text-center md:gap-8 md:p-16"
      style={{ backgroundImage: "radial-gradient(ellipse at center, rgb(185 160 255 / 0.3), transparent 65%)" }}
    >
      <p className="font-mono text-sm tracking-widest text-violet uppercase md:text-2xl">The reveal</p>
      <h1 className="animate-reveal max-w-5xl text-4xl leading-tight font-bold text-balance md:text-7xl">{experiment.reveal_title}</h1>
      <p className="animate-reveal max-w-4xl text-lg text-balance text-fg/90 md:text-3xl">{experiment.reveal_body}</p>
      {showStat && (
        <div className="animate-count w-full max-w-3xl space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-(--radius-card) border border-line bg-surface p-4">
              <p className="text-sm text-muted md:text-xl">La sala predijo</p>
              <p className="text-5xl font-extrabold text-amber tabular-nums md:text-8xl">{avgShown}%</p>
            </div>
            <div className="rounded-(--radius-card) border border-line bg-surface p-4">
              <p className="text-sm text-muted md:text-xl">Realidad</p>
              <p className="text-5xl font-extrabold text-mint tabular-nums md:text-8xl">{realShown}%</p>
            </div>
          </div>
          <p className="text-xl font-bold md:text-4xl">
            {diff <= 5 ? <><Target className="inline size-[1em] align-[-0.125em]" aria-hidden /> ¡Acertaron!</> : `Nos equivocamos por ${diff} puntos`}
          </p>
          {mine != null && <p className="text-muted md:text-xl">Tu predicción: <b className="text-fg">{mine}%</b> · Realidad: <b className="text-fg">{real}%</b></p>}
        </div>
      )}
      {children}
    </div>
  );
}
