import type { ReactNode } from "react";
import type { Experiment } from "@/hooks/useRoomLive";

export function RevealScreen({ experiment, children }: { experiment: Experiment; children?: ReactNode }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="The reveal"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 overflow-y-auto bg-bg p-6 text-center md:p-16"
      style={{ backgroundImage: "radial-gradient(ellipse at center, rgb(139 92 246 / 0.35), transparent 65%)" }}
    >
      <p className="font-mono text-sm tracking-widest text-violet uppercase md:text-2xl">The reveal</p>
      <h1 className="animate-reveal max-w-5xl text-4xl leading-tight font-bold text-balance md:text-7xl">{experiment.reveal_title}</h1>
      <p className="animate-reveal max-w-4xl text-lg text-balance text-fg/90 md:text-3xl">{experiment.reveal_body}</p>
      {children}
    </div>
  );
}
