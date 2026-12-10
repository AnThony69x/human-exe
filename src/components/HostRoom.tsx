"use client";
import { Sparkles } from "lucide-react";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { Badge, Button } from "@/components/ui";
import { RoundBars } from "@/components/RoundBars";
import { CountBigStat } from "@/components/CountBigStat";
import { ChangeFlows } from "@/components/ChangeFlows";
import { RevealScreen } from "@/components/RevealScreen";
import { RoundTimer } from "@/components/RoundTimer";
import { LobbyBubbles } from "@/components/LobbyBubbles";
import { phaseStartedAt, useCountdown } from "@/hooks/useCountdown";
import { ROUND_SECONDS } from "@/lib/constants";
import { avgGuess, changeStats, useRoomLive } from "@/hooks/useRoomLive";
import { createClient } from "@/lib/supabase/client";

const FLOW = ["waiting", "round1", "reveal", "round2", "results"] as const;
const NEXT_LABEL: Record<string, string> = {
  waiting: "Iniciar ronda 1", round1: "THE REVEAL", reveal: "Votar de nuevo", round2: "Ver resultados",
};

export function HostRoom() {
  const raw = useParams<{ code: string }>().code;
  const code = raw.toUpperCase();
  const { room, experiment, userId, participants, responses, predictions, loading, error, reload } = useRoomLive(code);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [auto, setAuto] = useState(false);
  const start = phaseStartedAt(room);
  const remaining = useCountdown(start, ROUND_SECONDS);
  const timed = room?.status === "round1" || room?.status === "round2";
  const autoFired = useRef<string | null>(null);

  useEffect(() => {
    if (!auto || !timed || remaining !== 0 || !start || autoFired.current === start) return;
    autoFired.current = start;
    document.querySelector<HTMLButtonElement>("[data-advance]:not(:disabled)")?.click();
  }, [auto, timed, remaining, start]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, button, a, [contenteditable]") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === " " || e.key === "ArrowRight") { e.preventDefault(); document.querySelector<HTMLButtonElement>("[data-advance]:not(:disabled)")?.click(); }
      else if (e.key.toLowerCase() === "f") {
        if (document.fullscreenElement) void document.exitFullscreen();
        else void document.documentElement.requestFullscreen();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (loading) return <div className="m-8 h-96 animate-pulse rounded-(--radius-card) bg-surface-2" aria-busy="true" aria-label="Cargando" />;
  if (error || !room || !experiment)
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
        <p role="alert" className="text-2xl text-danger">{error ?? "Sala no disponible"}</p>
        <Button variant="ghost" onClick={() => void reload()}>Reintentar</Button>
      </main>
    );
  if (room.host_id !== userId)
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-2xl">Solo el anfitrión puede controlar esta sala.</p>
        <a className="text-cyan underline" href={`/r/${code}`}>Unirme como participante</a>
      </main>
    );

  const idx = FLOW.indexOf(room.status as (typeof FLOW)[number]);
  const nextStatus = FLOW[idx + 1];
  async function advance() {
    if (!nextStatus || !room) return;
    setBusy(true);
    setActionError(null);
    const { error: e } = await createClient().from("rooms").update({ status: nextStatus }).eq("id", room.id);
    if (e) setActionError(e.message);
    await reload();
    setBusy(false);
  }

  const joinUrl = `${location.origin}/r/${code}`;
  const stats = changeStats(responses);
  const action = nextStatus && (
    <div className="flex flex-col items-end gap-2">
      <Button data-advance size="lg" onClick={advance} disabled={busy}>{NEXT_LABEL[room.status]}</Button>
      {actionError && <p role="alert" className="text-danger">{actionError}</p>}
    </div>
  );

  return (
    <main className="grid min-h-dvh gap-8 p-6 md:p-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <section className="flex flex-col items-center justify-center gap-6">
        <p className="font-mono text-muted">Únete con el código</p>
        <p className="font-mono text-[18vw] leading-none font-bold tracking-tight text-cyan lg:text-[10vw]" aria-label={`Código ${code.split("").join(" ")}`}>{code}</p>
        <div className="rounded-(--radius-card) bg-white p-4">
          <QRCodeSVG value={joinUrl} size={220} bgColor="#ffffff" fgColor="#000000" title={`QR para unirse a ${code}`} />
        </div>
        <p className="font-mono text-sm break-all text-muted">{joinUrl}</p>
      </section>

      <section className="flex flex-col justify-between gap-8">
        <div className="space-y-8">
          <Badge tone="live" aria-live="polite">{participants} {participants === 1 ? "conectado" : "conectados"}</Badge>
          {room.status === "results" ? (
            <>
              <CountBigStat percent={stats.percent} text="cambió de opinión" />
              <p className="text-center font-mono text-xl text-muted">
                {stats.changed} de {stats.both} personas
              </p>
              <ChangeFlows options={experiment.options} responses={responses} />
              <div className="grid gap-8 md:grid-cols-2">
                <div><h2 className="mb-3 font-mono text-primary">RONDA 1</h2><RoundBars options={experiment.options} responses={responses} round={1} /></div>
                <div><h2 className="mb-3 font-mono text-violet">RONDA 2</h2><RoundBars options={experiment.options} responses={responses} round={2} color="violet" /></div>
              </div>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-semibold text-balance md:text-4xl">{experiment.question}</h1>
              {timed && remaining !== null && <RoundTimer remaining={remaining} total={ROUND_SECONDS} />}
              {timed && (
                <label className="flex w-fit cursor-pointer items-center gap-2 text-muted">
                  <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} className="size-5 accent-cyan" />
                  Auto-avanzar al acabar el tiempo
                </label>
              )}
              {room.status === "waiting" ? (
                <LobbyBubbles count={participants} />
              ) : room.status === "round2" ? (
                <>
                  <RoundBars options={experiment.options} responses={responses} round={2} color="violet" />
                  <details className="text-muted"><summary className="cursor-pointer">Ronda 1</summary>
                    <div className="mt-3"><RoundBars options={experiment.options} responses={responses} round={1} dim /></div>
                  </details>
                </>
              ) : (
                <>
                  <RoundBars options={experiment.options} responses={responses} round={1} color="cyan" />
                  {room.status === "round1" && experiment.predict_question && (
                    <Badge tone="live" aria-live="polite"><Sparkles className="inline size-[1em] align-[-0.125em]" aria-hidden /> {predictions.length} {predictions.length === 1 ? "predicción" : "predicciones"}</Badge>
                  )}
                </>
              )}
            </>
          )}
        </div>
        <div className="flex items-center justify-between gap-4">
          <p className="hidden text-sm text-muted md:block">Espacio para avanzar · F pantalla completa</p>
          {action}
        </div>
      </section>

      {room.status === "reveal" && (
        <RevealScreen experiment={experiment} avg={avgGuess(predictions)}>
          <div className="flex flex-col items-center gap-2">
            <Button data-advance size="lg" onClick={advance} disabled={busy}>Votar de nuevo</Button>
            {actionError && <p role="alert" className="text-danger">{actionError}</p>}
          </div>
        </RevealScreen>
      )}
    </main>
  );
}
