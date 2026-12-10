"use client";

import { useState } from "react";
import { FlaskConical, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button, Logo } from "@/components/ui";
import { createClient, ensureAnonSession } from "@/lib/supabase/client";

const letters = () => Array.from({ length: 5 }, () => String.fromCharCode(65 + Math.floor(Math.random() * 26))).join("");

export default function Home() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState("");

  async function create() {
    setBusy(true);
    setError(null);
    try {
      await ensureAnonSession();
      const sb = createClient();
      const { data: exp, error: e1 } = await sb.from("experiments").select("id").eq("slug", "wallet").single();
      if (e1) throw e1;
      for (let i = 0; i < 5; i++) {
        const c = letters();
        const { error: e2 } = await sb.from("rooms").insert({ code: c, experiment_id: exp.id });
        if (!e2) return router.push(`/host/${c}`);
        if (e2.code !== "23505") throw e2;
      }
      throw new Error("No se pudo generar un código libre");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo crear la sala");
      setBusy(false);
    }
  }

  const valid = /^[A-Z]{5}$/.test(code);
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-10 p-6 text-center">
      <Logo size="xl" />
      <h1 className="max-w-3xl text-2xl font-semibold text-balance md:text-5xl">¿Cambiarías de opinión si supieras más?</h1>
      <div className="flex flex-col items-center gap-3">
        <Button size="xl" onClick={create} disabled={busy}>{busy ? <><Loader2 className="size-[1em] animate-spin" aria-hidden /> Preparando el experimento…</> : "Crear sala"}</Button>
        {busy && <p role="status" className="flex items-center gap-2 text-muted"><FlaskConical className="size-5 animate-float text-mint" aria-hidden /> Mezclando probetas y conectando la sala</p>}
        {error && <p role="alert" className="text-danger">{error}</p>}
      </div>
      <form
        className="flex w-full max-w-sm items-center gap-3"
        onSubmit={(e) => { e.preventDefault(); if (valid) router.push(`/r/${code}`); }}
      >
        <input
          aria-label="Código de sala"
          placeholder="CÓDIGO"
          maxLength={5}
          autoCapitalize="characters"
          autoComplete="off"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, ""))}
          className="min-h-11 w-full rounded-(--radius-control) border border-line bg-surface px-4 text-center font-mono text-lg tracking-[0.3em] text-fg placeholder:tracking-normal placeholder:text-muted"
        />
        <Button variant="ghost" type="submit" disabled={!valid}>Unirme</Button>
      </form>
    </main>
  );
}
