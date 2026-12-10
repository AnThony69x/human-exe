"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient, ensureAnonSession } from "@/lib/supabase/client";
import type { Database } from "@/lib/database.types";

type Tables = Database["public"]["Tables"];
export type Room = Tables["rooms"]["Row"];
export type Experiment = Tables["experiments"]["Row"];
export type Vote = Pick<Tables["responses"]["Row"], "user_id" | "round" | "option">;

export type Prediction = Pick<Tables["predictions"]["Row"], "user_id" | "guess">;

export type RoomLive = {
  room: Room | null;
  experiment: Experiment | null;
  userId: string | null;
  participants: number;
  responses: Vote[];
  predictions: Prediction[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
};

/** Carga la sala por código y la mantiene al día: Realtime + sondeo de respaldo cada 2.5 s. */
export function useRoomLive(code: string): RoomLive {
  const [state, setState] = useState<Omit<RoomLive, "reload">>({
    room: null, experiment: null, userId: null, participants: 0, responses: [], predictions: [], loading: true, error: null,
  });
  const roomId = useRef<string | null>(null);
  const [channelRoomId, setChannelRoomId] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const user = await ensureAnonSession();
      const sb = createClient();
      const { data: room, error: e1 } = await sb.from("rooms").select("*").eq("code", code.toUpperCase()).maybeSingle();
      if (e1) throw e1;
      if (!room) {
        setState((s) => ({ ...s, userId: user.id, room: null, loading: false, error: "Sala no encontrada" }));
        return;
      }
      roomId.current = room.id;
      setChannelRoomId(room.id);
      const [exp, parts, resp, pred] = await Promise.all([
        sb.from("experiments").select("*").eq("id", room.experiment_id).single(),
        sb.from("participants").select("id", { count: "exact", head: true }).eq("room_id", room.id),
        sb.from("responses").select("user_id, round, option").eq("room_id", room.id),
        sb.from("predictions").select("user_id, guess").eq("room_id", room.id),
      ]);
      if (exp.error) throw exp.error;
      if (resp.error) throw resp.error;
      setState({
        room, experiment: exp.data, userId: user.id, participants: parts.count ?? 0,
        responses: resp.data ?? [], predictions: pred.data ?? [], loading: false, error: null,
      });
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: e instanceof Error ? e.message : "Error de conexión" }));
    }
  }, [code]);

  useEffect(() => {
    void reload();
    const t = setInterval(() => void reload(), 2500);
    return () => clearInterval(t);
  }, [reload]);

  useEffect(() => {
    if (!channelRoomId) return;
    const sb = createClient();
    const on = () => void reload();
    const ch = sb
      .channel(`room-${channelRoomId}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "rooms", filter: `id=eq.${channelRoomId}` }, on)
      .on("postgres_changes", { event: "*", schema: "public", table: "participants", filter: `room_id=eq.${channelRoomId}` }, on)
      .on("postgres_changes", { event: "*", schema: "public", table: "responses", filter: `room_id=eq.${channelRoomId}` }, on)
      .on("postgres_changes", { event: "*", schema: "public", table: "predictions", filter: `room_id=eq.${channelRoomId}` }, on)
      .subscribe();
    return () => {
      void sb.removeChannel(ch);
    };
  }, [channelRoomId, reload]);

  return { ...state, reload };
}

/** Votos por opción en una ronda. */
export function tally(responses: Vote[], round: 1 | 2, nOptions: number) {
  const counts = Array<number>(nOptions).fill(0);
  for (const r of responses) if (r.round === round && r.option < nOptions) counts[r.option]++;
  const total = counts.reduce((a, b) => a + b, 0);
  return { counts, total, pct: counts.map((c) => (total ? (c / total) * 100 : 0)) };
}

/** Quienes votaron en ambas rondas y cuántos cambiaron de opción. */
export function changeStats(responses: Vote[]) {
  const by = new Map<string, { 1?: number; 2?: number }>();
  for (const r of responses) by.set(r.user_id, { ...by.get(r.user_id), [r.round]: r.option });
  let both = 0, changed = 0;
  for (const v of by.values()) if (v[1] !== undefined && v[2] !== undefined) { both++; if (v[1] !== v[2]) changed++; }
  return { both, changed, percent: both ? Math.round((changed / both) * 100) : 0 };
}

/** Media redondeada de las predicciones (null si no hay). */
export function avgGuess(predictions: Prediction[]) {
  return predictions.length ? Math.round(predictions.reduce((a, p) => a + p.guess, 0) / predictions.length) : null;
}

/** Flujos opciónA → opciónB (solo quienes votaron ambas rondas y cambiaron), de mayor a menor. */
export function changeFlows(responses: Vote[]) {
  const by = new Map<string, { 1?: number; 2?: number }>();
  for (const r of responses) by.set(r.user_id, { ...by.get(r.user_id), [r.round]: r.option });
  const flows = new Map<string, { from: number; to: number; count: number }>();
  for (const v of by.values()) {
    const a = v[1], b = v[2];
    if (a === undefined || b === undefined || a === b) continue;
    const k = `${a}>${b}`;
    flows.set(k, { from: a, to: b, count: (flows.get(k)?.count ?? 0) + 1 });
  }
  return [...flows.values()].sort((x, y) => y.count - x.count);
}
