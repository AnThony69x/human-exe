"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Heart, Loader2, Target } from "lucide-react";
import { Button, Card, Logo, Mascot, Slider } from "@/components/ui";
import { WaitingGame } from "@/components/WaitingGame";
import { useCountUp } from "@/hooks/useCountUp";
import { avgGlobalGuess, useGlobalLive } from "@/hooks/useGlobalLive";
import type { Experiment } from "@/hooks/useRoomLive";
import { createClient } from "@/lib/supabase/client";

const MAX = 280;

export function PlayFlow() {
  const { experiment, votes, userId, loading, error, reload } = useGlobalLive();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [guess, setGuess] = useState(50);
  const [reason, setReason] = useState("");
  const [again, setAgain] = useState(false);
  const mine = votes.find((v) => v.user_id === userId) ?? null;

  if (loading) return <main role="status" className="flex min-h-dvh items-center justify-center"><Loader2 className="size-10 animate-spin text-muted" aria-label="Cargando" /></main>;
  if (error || !experiment)
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
        <p role="alert" className="text-danger">{error ?? "Experimento no disponible"}</p>
        <Button variant="ghost" onClick={() => void reload()}>Reintentar</Button>
      </main>
    );

  async function run(op: PromiseLike<{ error: { message: string } | null }>) {
    setBusy(true);
    setErr(null);
    const { error: e } = await op;
    if (e) setErr("No se pudo guardar: " + e.message);
    else await reload();
    setBusy(false);
  }
  const t = () => createClient().from("global_votes");
  let body;
  if (!mine) {
    body = (
      <>
        <Mascot mood="wave" size="md" />
        <div className="flex w-full flex-col gap-3">
          <h1 className="text-2xl font-bold text-balance md:text-4xl">{experiment.question}</h1>
          {experiment.options.map((o, i) => (
            <Button key={i} variant="option" size="lg" disabled={busy} onClick={() => void run(t().insert({ experiment_id: experiment.id, first_option: i }))} className="py-3">{o}</Button>
          ))}
        </div>
      </>
    );
  } else if (mine.guess == null) {
    body = (
      <>
        <Mascot mood="thinking" size="md" />
        <h1 className="text-xl font-bold text-amber md:text-3xl">Una predicción rápida</h1>
        <Slider label={experiment.predict_question ?? "¿Qué porcentaje crees?"} value={guess} onChange={setGuess} disabled={busy} />
        <Button size="lg" className="w-full" disabled={busy} onClick={() => void run(t().update({ guess }).eq("user_id", mine.user_id))}>Enviar predicción</Button>
      </>
    );
  } else if (mine.second_option == null && !again) {
    body = null;
  } else if (mine.second_option == null) {
    const left = MAX - reason.length;
    body = (
      <div className="flex w-full flex-col gap-5">
        <Mascot mood="thinking" size="md" />
        <SecondVote
          experiment={experiment} busy={busy} reason={reason} left={left} setReason={setReason}
          onSend={(i) => void run(t().update({ second_option: i, reason: reason.trim() }).eq("user_id", mine.user_id))}
        />
      </div>
    );
  } else {
    const changed = mine.second_option !== mine.first_option;
    const done = votes.filter((v) => v.second_option != null);
    const same = done.filter((v) => (v.second_option !== v.first_option) === changed).length;
    const pctSame = done.length ? Math.round((same / done.length) * 100) : 0;
    body = (
      <>
        <Mascot mood="happy" size="lg" />
        <Card glow="violet" role="status" className="animate-pop w-full space-y-1 text-center">
          <p className="text-sm font-semibold tracking-wide text-muted uppercase">En el mundo</p>
          <p className="text-6xl font-extrabold text-violet tabular-nums md:text-7xl">{done.length ? Math.round((done.filter((v) => v.second_option !== v.first_option).length / done.length) * 100) : 0}%</p>
          <p className="text-lg font-semibold">cambió de opinión</p>
          <p className="text-sm text-muted">{done.length} {done.length === 1 ? "persona" : "personas"} · tú {changed ? "cambiaste" : "mantuviste"} ({pctSame}% coincide contigo)</p>
        </Card>
        <section aria-label="Reflexiones" className="w-full space-y-3">
          <h2 className="text-lg font-bold">Lo que dice la gente</h2>
          {done.filter((v) => v.reason).slice(0, 8).map((v) => (
            <Card key={v.user_id} className="space-y-2 p-4 text-left">
              <p className="text-fg">“{v.reason}”</p>
              <p className="text-xs font-semibold text-muted">{v.second_option !== v.first_option ? `Cambió: ${experiment.options[v.first_option]} → ${experiment.options[v.second_option!]}` : `Mantuvo: ${experiment.options[v.first_option]}`}</p>
            </Card>
          ))}
        </section>
        <div className="grid w-full gap-3 sm:grid-cols-2">
          <a href="https://supabase.com/builderday/city/manta/p/human-exe" target="_blank" rel="noopener" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-(--radius-control) bg-primary px-6 text-lg font-bold text-on-primary shadow-lg transition hover:bg-primary-hover active:scale-95">
            <Heart className="size-5" aria-hidden /> Vota por HUMAN.exe <ExternalLink className="size-4" aria-hidden />
          </a>
          <Link href="/global" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-(--radius-control) border-2 border-line bg-surface px-6 text-lg font-bold text-fg transition hover:border-primary active:scale-95">
            Resultados del mundo <ArrowRight className="size-5" aria-hidden />
          </Link>
        </div>
        <Card className="w-full space-y-2">
          <p className="text-sm font-semibold tracking-wide text-muted uppercase">Mientras tanto</p>
          <WaitingGame />
        </Card>
      </>
    );
  }

  return (
    <>
      {mine && mine.guess != null && mine.second_option == null && !again && (
        <Reveal experiment={experiment} mine={mine.guess} avg={avgGlobalGuess(votes)} onNext={() => setAgain(true)} />
      )}
      <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col items-center gap-4 p-5 text-center">
        <Logo size="sm" />
        <div className="flex w-full flex-1 flex-col items-center justify-center gap-4">
          {body}
          {err && <p role="alert" className="text-danger">{err}</p>}
        </div>
        <nav aria-label="Enlaces" className="flex gap-6 py-2 text-sm text-muted">
          <Link href="/global" className="underline">Resultados en vivo</Link>
          <Link href="/host" className="underline">Modo presentador</Link>
        </nav>
      </main>
    </>
  );
}

function SecondVote({ experiment, busy, reason, left, setReason, onSend }: {
  experiment: Experiment; busy: boolean; reason: string; left: number; setReason: (s: string) => void; onSend: (i: number) => void;
}) {
  const [pick, setPick] = useState<number | null>(null);
  const ok = pick !== null && reason.trim().length > 0;
  return (
    <>
      <h1 className="text-2xl font-bold text-balance md:text-4xl">{experiment.question}</h1>
      <div className="flex w-full flex-col gap-3">
        {experiment.options.map((o, i) => (
          <Button key={i} variant="option" size="lg" selected={pick === i} disabled={busy} onClick={() => setPick(i)} className="py-3">{o}</Button>
        ))}
      </div>
      <div className="w-full text-left">
        <label htmlFor="reason" className="font-semibold">¿Por qué mantuviste / cambiaste tu respuesta?</label>
        <textarea
          id="reason" required rows={3} maxLength={MAX} value={reason} onChange={(e) => setReason(e.target.value)}
          className="mt-2 w-full rounded-(--radius-control) border border-line bg-surface p-3 text-fg"
        />
        <p className="text-right text-sm text-muted tabular-nums" aria-live="polite">{left} restantes</p>
      </div>
      <Button size="lg" className="w-full" disabled={busy || !ok} onClick={() => pick !== null && onSend(pick)}>Enviar mi respuesta</Button>
    </>
  );
}

function Reveal({ experiment, mine, avg, onNext }: { experiment: Experiment; mine: number; avg: number | null; onNext: () => void }) {
  const real = experiment.reveal_value;
  const avgShown = useCountUp(avg ?? 0);
  const realShown = useCountUp(real ?? 0);
  return (
    <div
      role="dialog" aria-modal="true" aria-label="La revelación"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 overflow-y-auto bg-bg p-6 text-center"
      style={{ backgroundImage: "radial-gradient(ellipse at center, rgb(185 160 255 / 0.3), transparent 65%)" }}
    >
      <Mascot mood="surprised" size="lg" />
      <p className="font-mono text-sm tracking-widest text-violet uppercase">La revelación</p>
      <h1 className="animate-reveal max-w-3xl text-3xl font-bold text-balance md:text-6xl">{experiment.reveal_title}</h1>
      <p className="animate-reveal max-w-2xl text-lg text-balance text-fg/90 md:text-2xl">{experiment.reveal_body}</p>
      {real != null && (
        <div className="animate-count grid w-full max-w-2xl grid-cols-3 gap-3">
          {[["Tú", mine, "text-fg"], ["El mundo", avg == null ? null : avgShown, "text-amber"], ["Realidad", realShown, "text-mint"]].map(([l, v, c]) => (
            <div key={l as string} className="rounded-(--radius-card) border border-line bg-surface p-3">
              <p className="text-sm text-muted">{l}</p>
              <p className={`text-3xl font-extrabold tabular-nums md:text-6xl ${c}`}>{v == null ? "-" : `${v}%`}</p>
            </div>
          ))}
        </div>
      )}
      {real != null && <p className="text-lg font-bold"><Target className="inline size-[1em] align-[-0.125em]" aria-hidden /> Te equivocaste por {Math.abs(mine - real)} puntos</p>}
      <Button size="lg" onClick={onNext}>Votar otra vez <ArrowRight className="size-5" aria-hidden /></Button>
    </div>
  );
}
