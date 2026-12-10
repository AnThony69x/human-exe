"use client";
import { CircleCheck } from "lucide-react";

import { useState } from "react";
import { Button, Card, Slider } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";

export function PredictionCard({ roomId, question, sent, onSent }: {
  roomId: string; question: string; sent: number | null; onSent: () => Promise<void>;
}) {
  const [guess, setGuess] = useState(50);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (sent !== null)
    return (
      <Card glow="cyan" role="status" className="animate-pop">
        <p className="text-xl font-semibold"><CircleCheck className="inline text-mint size-[1em] align-[-0.125em]" aria-hidden /> Predicción enviada</p>
        <p className="mt-1 text-muted">Dijiste {sent}%. Aguanta, pronto sabremos quién tenía razón</p>
      </Card>
    );

  async function send() {
    setBusy(true);
    setErr(null);
    const { error } = await createClient().from("predictions").insert({ room_id: roomId, guess });
    if (error && error.code !== "23505") setErr("No se pudo enviar tu predicción: " + error.message);
    await onSent();
    setBusy(false);
  }

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-bold text-amber">Una predicción rápida</h2>
      <Slider label={question} value={guess} onChange={setGuess} disabled={busy} />
      <Button size="lg" className="w-full" onClick={() => void send()} disabled={busy}>Enviar predicción</Button>
      {err && <p role="alert" className="text-danger">{err}</p>}
    </div>
  );
}
