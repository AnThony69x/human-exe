"use client";
import { Banknote, CircleCheck, CircleDot, HeartHandshake, Hourglass, PartyPopper, Repeat2, ShieldCheck, Wallet } from "lucide-react";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { Badge, Button, Card, Logo } from "@/components/ui";
import { PredictionCard } from "@/components/PredictionCard";
import { CountBigStat } from "@/components/CountBigStat";
import { ChangeFlows } from "@/components/ChangeFlows";
import { RevealScreen } from "@/components/RevealScreen";
import { WaitingGame } from "@/components/WaitingGame";
import { phaseStartedAt, useCountdown } from "@/hooks/useCountdown";
import { ROUND_SECONDS } from "@/lib/constants";
import { avgGuess, changeStats, useRoomLive } from "@/hooks/useRoomLive";
import { createClient } from "@/lib/supabase/client";

const OPTION_ICONS = [HeartHandshake, Banknote, Wallet, CircleDot, CircleDot, CircleDot];
const OPTION_COLORS = ["text-mint", "text-amber", "text-primary", "text-cyan", "text-violet", "text-muted"];
function OptionIcon({ i }: { i: number }) {
  const Icon = OPTION_ICONS[i] ?? CircleDot;
  return <Icon className={`inline size-[1.1em] align-[-0.15em] ${OPTION_COLORS[i] ?? "text-muted"}`} aria-hidden />;
}

export function ParticipantRoom() {
  const raw = useParams<{ code: string }>().code;
  const code = raw.toUpperCase();
  const { room, experiment, userId, responses, predictions, loading, error, reload } = useRoomLive(code);
  const [voteError, setVoteError] = useState<string | null>(null);
  const [sending, setSending] = useState<number | null>(null);
  const joined = useRef(false);
  const remaining = useCountdown(phaseStartedAt(room), ROUND_SECONDS);

  const roomId = room?.id;
  useEffect(() => {
    if (!roomId || joined.current) return;
    joined.current = true;
    void createClient().from("participants").insert({ room_id: roomId }).then(({ error: e }) => {
      if (e && e.code !== "23505") { joined.current = false; setVoteError("No se pudo unir a la sala: " + e.message); }
    });
  }, [roomId]);

  const shell = (c: React.ReactNode) => (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 p-5">
      <header className="flex items-center justify-between"><Logo size="sm" glitch={false} /><Badge>{code}</Badge></header>
      {c}
    </main>
  );

  if (loading) return shell(<div className="h-64 animate-pulse rounded-(--radius-card) bg-surface-2" aria-busy="true" aria-label="Cargando" />);
  if (error || !room || !experiment)
    return shell(
      <div className="space-y-4 text-center">
        <p role="alert" className="text-danger">{error ?? "Sala no disponible"}</p>
        <Button variant="ghost" onClick={() => void reload()}>Reintentar</Button>
      </div>,
    );

  const round = room.status === "round1" ? 1 : room.status === "round2" ? 2 : null;
  const mine = (r: number) => responses.find((x) => x.user_id === userId && x.round === r);

  async function vote(option: number) {
    if (!round || !room) return;
    setSending(option);
    setVoteError(null);
    const { error: e } = await createClient().from("responses").insert({ room_id: room.id, round, option });
    if (e) setVoteError(e.code === "23505" ? "Ya votaste en esta ronda." : "No se pudo registrar tu voto (¿la ronda cerró?). " + e.message);
    await reload();
    setSending(null);
  }

  const myGuess = predictions.find((p) => p.user_id === userId)?.guess ?? null;
  if (room.status === "reveal")
    return (
      <RevealScreen experiment={experiment} avg={avgGuess(predictions)} mine={myGuess}>
        <p className="font-mono text-violet">Espera a que el host abra la siguiente ronda…</p>
      </RevealScreen>
    );

  if (room.status === "results") {
    const g = changeStats(responses);
    const a = mine(1), b = mine(2);
    return shell(
      <>
        {a && b ? (
          <Card glow={a.option !== b.option ? "violet" : "cyan"}>
            <p className="text-2xl font-semibold">{a.option !== b.option ? <><Repeat2 className="inline size-[1em] align-[-0.125em]" aria-hidden /> Cambiaste de opinión</> : <><ShieldCheck className="inline size-[1em] align-[-0.125em]" aria-hidden /> Mantuviste tu decisión</>}</p>
          </Card>
        ) : <Card><p className="text-muted">No votaste en ambas rondas.</p></Card>}
        <CountBigStat percent={g.percent} text="cambió de opinión" />
        <p className="text-center font-mono text-muted">{g.changed} de {g.both} personas</p>
        <ChangeFlows options={experiment.options} responses={responses} />
      </>,
    );
  }

  if (!round)
    return shell(
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <Badge tone="live">Conectado</Badge>
        <p className="text-2xl font-semibold"><Hourglass className="inline size-[1em] align-[-0.125em]" aria-hidden /> Esperando al host…</p>
        <p className="text-muted">Ya estás dentro. En cuanto empiece, verás la pregunta aquí.</p>
        <WaitingGame />
      </div>,
    );

  const done = mine(round);
  const timeUp = remaining === 0;
  return shell(
    <>
      {remaining !== null && !done && (
        <div className="-mx-5 -mt-5 sticky top-0 z-10">
          <div className="h-1.5 bg-surface-2" role="progressbar" aria-label="Tiempo restante" aria-valuemin={0} aria-valuemax={ROUND_SECONDS} aria-valuenow={remaining}>
            <div className={`h-full transition-[width] duration-300 ease-linear ${remaining <= 5 ? "bg-coral" : "bg-cyan"}`} style={{ width: `${(remaining / ROUND_SECONDS) * 100}%` }} />
          </div>
          <p className={`pt-1 text-center font-mono text-sm ${remaining <= 5 ? "text-primary" : "text-muted"}`} role="status">
            {timeUp ? "Se acabó el tiempo" : `${remaining} s`}
          </p>
        </div>
      )}
      <Badge tone={round === 1 ? "cyan" : "violet"} className="self-start">RONDA {round}</Badge>
      <h1 className="text-2xl leading-snug font-semibold text-balance">{experiment.question}</h1>
      {done ? (
        <Card glow="cyan" role="status" className="animate-pop">
          <p className="text-xl font-semibold"><CircleCheck className="inline text-mint size-[1em] align-[-0.125em]" aria-hidden /> ¡Voto registrado!</p>
          <p className="mt-1 text-muted"><OptionIcon i={done.option} /> {experiment.options[done.option]}</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {experiment.options.map((o, i) => (
            <Button key={i} variant="option" size="lg" disabled={sending !== null || timeUp} onClick={() => void vote(i)} className="py-3"><OptionIcon i={i} /> {o}</Button>
          ))}
        </div>
      )}
      {done && round === 1 && experiment.predict_question && (
        <PredictionCard roomId={room.id} question={experiment.predict_question} sent={myGuess} onSent={reload} />
      )}
      {done && round === 2 && <p className="text-center text-muted">Listo, ¡gracias por jugar! Mira la pantalla grande <PartyPopper className="inline size-[1em] align-[-0.125em]" aria-hidden /></p>}
      {done && <WaitingGame />}
      {voteError && <p role="alert" className="text-danger">{voteError}</p>}
    </>,
  );
}
