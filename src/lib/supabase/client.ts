import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/database.types";

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}

/** Devuelve el usuario actual; si no hay sesión, entra como anónimo. */
let pending: ReturnType<typeof anonSession> | null = null;
/** Comparte una sola promesa para evitar signInAnonymously concurrentes (StrictMode, sondeo, Realtime). */
export function ensureAnonSession() {
  pending ??= anonSession().finally(() => {
    pending = null;
  });
  return pending;
}

async function anonSession() {
  const supabase = createClient();
  // getSession es local (sin red): se llama cada 2.5 s por cliente; RLS valida en servidor.
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (session?.user) return session.user;
  const { data, error } = await supabase.auth.signInAnonymously();
  if (error || !data.user)
    throw error ?? new Error("No se pudo iniciar sesión anónima");
  return data.user;
}
