# BRIEF — HUMAN.exe

> HUMAN.exe: experimento social en vivo. Me quedan N minutos. Lee y ejecuta el plan en /home/thony/.claude/plans/pasted-content-id-2d7a-misi-n-deep-melody-of-43621454-e45c-4579-99fd-461012e07e8d.md

Tema: **HUMAN.exe — Understand human decisions.**

- **Problema:** no sabemos cuánto cambia la gente de opinión cuando recibe información nueva.
- **Usuarios:** un presentador (host, pantalla grande) y un público con móvil.
- **Propuesta:** experimento social en vivo: QR → voto anónimo → resultados en tiempo real → THE REVEAL → segunda votación → % que cambió de opinión.
- **Momento wow (30 s):** el público escanea el QR, las barras se mueven en vivo, pantalla completa "THE REVEAL", revotan y aparece una cifra enorme: **"37% cambió de opinión"**.

## MVP
- P0 Host crea sala (código 5 letras + QR) en `/` → `/host/[code]`.
- P0 Participante se une desde `/r/[code]` (anónimo), host ve contador en vivo.
- P0 Ronda 1: voto, barras en vivo en host.
- P0 Reveal a pantalla completa + ronda 2 + resultado final "% cambió de opinión" (solo quienes votaron en ambas).
- P1 Unirse escribiendo el código en `/`; animaciones.

## Supabase (real y visible)
Auth anónima (`signInAnonymously`), Postgres + RLS como validación en servidor, Realtime `postgres_changes` (fallback: sondeo 2 s).

## Modelo de datos (contrato)
- `experiments(id uuid pk, slug text unique, question text, options text[] , reveal_title text, reveal_body text, created_at)` — seed: billetera con $100.
- `rooms(id uuid pk, code text unique (5 mayúsculas), host_id uuid default auth.uid(), experiment_id uuid fk, status text check in ('waiting','round1','reveal','round2','results') default 'waiting', created_at)`
- `participants(id uuid pk, room_id fk, user_id uuid default auth.uid(), created_at, unique(room_id,user_id))`
- `responses(id uuid pk, room_id fk, user_id uuid default auth.uid(), round smallint check in (1,2), option smallint, created_at, unique(room_id,user_id,round))`
- RLS: select para `authenticated` en experiments/rooms/participants; responses select para miembros o host de la sala. Insert rooms solo `host_id = auth.uid()`; update rooms (status) solo host. Insert participants solo propio. Insert responses solo propio, siendo participante, y solo si `rooms.status = 'round'||round`. Sin update/delete de votos.
- Realtime habilitado en rooms, participants, responses.

## Decisiones / supuestos
- Sin backend propio ni Server Actions: cliente Supabase + RLS/constraints. Sin arquitecto separado (contrato aquí).
- Un experimento (seed) por sala; el host no edita preguntas.
- Stack: Next.js App Router + TS + Tailwind + @supabase/ssr + qrcode.react, Vercel.
- Diseño: `#08090D` / `#11131B` / `#2563EB` / `#22D3EE` / `#8B5CF6`, Inter; REVEAL a pantalla completa.
- No funcional: responsive móvil-primero para `/r`, pantalla grande para `/host`; RLS siempre.
