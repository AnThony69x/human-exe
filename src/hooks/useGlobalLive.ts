"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient, ensureAnonSession } from "@/lib/supabase/client";
import type { Experiment, Vote } from "@/hooks/useRoomLive";

export type GlobalVote = {
  user_id: string;
  first_option: number;
  guess: number | null;
  second_option: number | null;
  reason: string | null;
  updated_at: string;
};

const COLS = "user_id, first_option, guess, second_option, reason, updated_at";

/** Experimento 'wallet' + todas las filas de global_votes: Realtime + sondeo de respaldo cada 3 s. */
export function useGlobalLive() {
  const [state, setState] = useState<{
    experiment: Experiment | null; userId: string | null; votes: GlobalVote[]; loading: boolean; error: string | null;
  }>({ experiment: null, userId: null, votes: [], loading: true, error: null });

  const reload = useCallback(async () => {
    try {
      const user = await ensureAnonSession();
      const sb = createClient();
      const [exp, votes] = await Promise.all([
        sb.from("experiments").select("*").eq("slug", "wallet").single(),
        sb.from("global_votes").select(COLS).order("updated_at", { ascending: false }).limit(1000),
      ]);
      if (exp.error) throw exp.error;
      if (votes.error) throw votes.error;
      setState({ experiment: exp.data, userId: user.id, votes: (votes.data ?? []) as GlobalVote[], loading: false, error: null });
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: e instanceof Error ? e.message : "Error de conexión" }));
    }
  }, []);

  useEffect(() => {
    void reload();
    const t = setInterval(() => void reload(), 3000);
    const sb = createClient();
    const ch = sb
      .channel(`global-votes-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "global_votes" }, () => void reload())
      .subscribe();
    return () => {
      clearInterval(t);
      void sb.removeChannel(ch);
    };
  }, [reload]);

  return { ...state, reload };
}

/** Filas globales como votos por ronda, para reutilizar RoundBars. */
export function toVotes(votes: GlobalVote[]): Vote[] {
  return votes.flatMap((v) => [
    { user_id: v.user_id, round: 1 as const, option: v.first_option },
    ...(v.second_option != null ? [{ user_id: v.user_id, round: 2 as const, option: v.second_option }] : []),
  ]);
}

export function avgGlobalGuess(votes: GlobalVote[]): number | null {
  const g = votes.filter((v) => v.guess != null);
  return g.length ? Math.round(g.reduce((a, v) => a + (v.guess ?? 0), 0) / g.length) : null;
}
