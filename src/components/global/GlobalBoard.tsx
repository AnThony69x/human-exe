"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Badge, Mascot } from "@/components/ui";
import { ChangeFlows } from "@/components/ChangeFlows";
import { CountBigStat } from "@/components/CountBigStat";
import { RoundBars } from "@/components/RoundBars";
import { avgGlobalGuess, toVotes, useGlobalLive } from "@/hooks/useGlobalLive";
import { tally } from "@/hooks/useRoomLive";

const rtf = new Intl.RelativeTimeFormat("es", { numeric: "auto" });
function ago(iso: string, now: number) {
  const s = Math.round((Date.parse(iso) - now) / 1000);
  return Math.abs(s) < 60
    ? rtf.format(Math.min(0, s), "second")
    : Math.abs(s) < 3600
      ? rtf.format(Math.round(s / 60), "minute")
      : rtf.format(Math.round(s / 3600), "hour");
}

export function GlobalBoard() {
  const { experiment, votes, loading, error, reload } = useGlobalLive();
  const [now, setNow] = useState(0);
  const [url, setUrl] = useState("");
  const [happy, setHappy] = useState(false);
  const prev = useRef(0);

  useEffect(() => {
    const tick = () => {
      setNow(Date.now());
      setUrl(`${location.origin}/play`);
    };
    const t0 = setTimeout(tick, 0);
    const t = setInterval(tick, 10000);
    return () => {
      clearTimeout(t0);
      clearInterval(t);
    };
  }, []);
  useEffect(() => {
    if (votes.length > prev.current && prev.current > 0) {
      setHappy(true);
      const t = setTimeout(() => setHappy(false), 2500);
      prev.current = votes.length;
      return () => clearTimeout(t);
    }
    prev.current = votes.length;
  }, [votes.length]);

  if (loading)
    return (
      <main
        role="status"
        className="flex min-h-dvh items-center justify-center"
      >
        <Loader2
          className="text-muted size-10 animate-spin"
          aria-label="Cargando"
        />
      </main>
    );
  if (error || !experiment)
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
        <p role="alert" className="text-danger">
          {error ?? "Experimento no disponible"}
        </p>
        <button
          className="border-line min-h-11 rounded-(--radius-control) border-2 px-5 font-bold"
          onClick={() => void reload()}
        >
          Reintentar
        </button>
      </main>
    );

  const rv = toVotes(votes);
  const after = votes.filter((v) => v.second_option != null);
  const changed = after.filter(
    (v) => v.second_option !== v.first_option,
  ).length;
  const pct = after.length ? Math.round((changed / after.length) * 100) : 0;
  const avg = avgGlobalGuess(votes);
  const walls = votes
    .filter((v) => v.reason && v.second_option != null)
    .slice(0, 30);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 p-4 md:gap-12 md:p-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Mascot mood={happy ? "happy" : "idle"} size="md" />
          <div>
            <Badge tone="live">En vivo</Badge>
            <h1 className="mt-2 text-2xl font-bold text-balance md:text-5xl">
              {experiment.question}
            </h1>
          </div>
        </div>
        <p className="text-right" aria-live="polite">
          <span className="text-cyan block text-5xl font-extrabold tabular-nums md:text-8xl">
            {votes.length}
          </span>
          <span className="text-muted md:text-xl">
            {votes.length === 1 ? "participante" : "participantes"}
          </span>
        </p>
      </header>

      <section
        aria-label="Resumen mundial"
        className="grid gap-4 sm:grid-cols-3"
      >
        <div className="bg-surface rounded-(--radius-card) p-5">
          <p className="text-muted">Votos totales</p>
          <p className="text-amber text-4xl font-extrabold tabular-nums md:text-6xl">
            {votes.length + after.length}
          </p>
          <p className="text-muted text-sm">
            {votes.length} en la 1.ª ronda · {after.length} en la 2.ª
          </p>
        </div>
        {([1, 2] as const).map((round) => {
          const t = tally(rv, round, experiment.options.length);
          const top = t.total ? t.counts.indexOf(Math.max(...t.counts)) : -1;
          return (
            <div key={round} className="bg-surface rounded-(--radius-card) p-5">
              <p className="text-muted">
                El mundo eligió {round === 1 ? "antes" : "después"}
              </p>
              <p className="text-xl font-bold md:text-2xl">
                {top >= 0 ? experiment.options[top] : "Aún sin votos"}
              </p>
              {top >= 0 && (
                <p
                  className={`text-3xl font-extrabold tabular-nums ${round === 1 ? "text-violet" : "text-cyan"}`}
                >
                  {Math.round(t.pct[top])}%{" "}
                  <span className="text-muted text-base font-normal">
                    ({t.counts[top]} de {t.total})
                  </span>
                </p>
              )}
            </div>
          );
        })}
      </section>

      <section
        aria-label="Antes y después"
        className="grid gap-8 md:grid-cols-2"
      >
        <div className="space-y-4">
          <h2 className="text-muted text-xl font-bold md:text-3xl">Antes</h2>
          <RoundBars
            options={experiment.options}
            responses={rv}
            round={1}
            color="violet"
          />
        </div>
        <div className="space-y-4">
          <h2 className="text-xl font-bold md:text-3xl">Después</h2>
          <RoundBars
            options={experiment.options}
            responses={rv}
            round={2}
            color="cyan"
          />
        </div>
      </section>

      <section
        aria-label="Cambios de opinión"
        className="grid gap-8 overflow-hidden"
      >
        <CountBigStat percent={pct} text="cambió de opinión" />
        <div className="space-y-6">
          {avg != null && experiment.reveal_value != null && (
            <p className="text-2xl font-bold text-balance md:text-4xl">
              El mundo predijo <span className="text-amber">{avg}%</span> ·
              Realidad{" "}
              <span className="text-mint">{experiment.reveal_value}%</span>
            </p>
          )}
          <ChangeFlows options={experiment.options} responses={rv} />
        </div>
      </section>

      <section aria-label="Muro de reflexiones" className="space-y-4">
        <h2 className="text-xl font-bold md:text-3xl">Muro de reflexiones</h2>
        {walls.length === 0 ? (
          <p className="text-muted">
            Aún no hay reflexiones. Escanea el QR y sé el primero.
          </p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {walls.map((v) => (
              <li
                key={v.user_id}
                className="animate-pop border-line bg-surface rounded-(--radius-card) border p-4"
              >
                <p className="text-lg text-balance break-words md:text-xl">
                  {v.reason}
                </p>
                <p className="text-muted mt-3 flex flex-wrap items-center gap-2 text-sm">
                  <Badge
                    tone={
                      v.second_option !== v.first_option ? "violet" : "cyan"
                    }
                  >
                    {v.second_option !== v.first_option ? (
                      <>
                        Cambió: {experiment.options[v.first_option]}{" "}
                        <ArrowRight className="size-4" aria-label="a" />{" "}
                        {experiment.options[v.second_option!]}
                      </>
                    ) : (
                      <>Mantuvo: {experiment.options[v.first_option]}</>
                    )}
                  </Badge>
                  <span>{ago(v.updated_at, now)}</span>
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {url && (
        <aside className="bg-white text-fg border border-line shadow-lg fixed right-3 bottom-3 rounded-(--radius-card) p-2 text-center text-xs font-bold md:right-6 md:bottom-6 md:p-3">
          <QRCodeSVG
            value={url}
            size={96}
            role="img"
            aria-label="Código QR para participar"
          />
          <span className="mt-1 block">Participa</span>
        </aside>
      )}
    </main>
  );
}
