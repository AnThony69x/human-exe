"use client";

import { useEffect, useState } from "react";

/** `rooms.phase_started_at` (fijada en servidor al cambiar de fase); null si aún no existe. */
export function phaseStartedAt(room: object | null): string | null {
  return (room as { phase_started_at?: string | null } | null)?.phase_started_at ?? null;
}

/** Segundos restantes desde `startIso` (tick 250 ms); null sin inicio. shortcut: usa el reloj local, sin corregir desfase con el servidor. */
export function useCountdown(startIso: string | null, seconds: number): number | null {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);
  if (!startIso) return null;
  const left = Math.ceil(seconds - (now - Date.parse(startIso)) / 1000);
  return Math.min(seconds, Math.max(0, left));
}
