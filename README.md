# HUMAN.exe — Understand human decisions · experimento social en vivo

[![Built at Supabase Builder Day](https://img.shields.io/badge/Built%20at-Supabase%20Builder%20Day%20·%20Manta-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/builderday)
![Next.js](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20·%20Auth%20·%20RLS%20·%20Realtime-3ECF8E?logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000?logo=vercel)

**🔗 Live demo:** https://human-exe-rho.vercel.app · **📦 Repo:** https://github.com/AnThony69x/human-exe

> Construido en **90 minutos** en el **Supabase Builder Day × Codex Community: Manta** (10 dic 2026), en modo individual.

---

## 💡 La idea

> "Understand human decisions" — experimento social en vivo. _(brief literal: [`docs/challenge/BRIEF.md`](docs/challenge/BRIEF.md))_

## 😩 El problema

No sabemos cuánto cambia la gente de opinión cuando recibe información nueva, ni cuánto se equivoca al intuirlo. En charlas, clases o eventos se toman decisiones de grupo a ojo, sin medir el antes, el después y lo que la gente creía que pasaría.

## ✨ La solución

HUMAN.exe es un experimento social que se abre con una URL, sin registro ni salas:

1. **Voto:** abres https://human-exe-rho.vercel.app y el experimento empieza al instante. Eliges una opción (anónimo, con sesión de Supabase Auth).
2. **Predicción:** antes de ver el resultado, estimas con un slider qué % del mundo cree que se devolvieron las billeteras con mucho dinero.
3. **THE REVEAL:** la pantalla compara "El mundo predijo X%" frente a "Realidad 72%" (Cohn et al., _Science_, 2019), con conteo animado.
4. **Segundo voto + reflexión:** vuelves a elegir y escribes por qué (máx. 280 caracteres).
5. **Resultado personal:** te dice si mantuviste tu respuesta o cambiaste de opinión.

**`/global`** es la pantalla en vivo para proyectar: antes y después, el % mundial que cambió de opinión, "El mundo predijo X% vs realidad 72%", los flujos A → B entre opciones y un muro de reflexiones en tiempo real, con un QR para sumarse.

**Modo salas (`/host`):** el presentador crea una sala con código y QR; el público vota desde el móvil con un temporizador de 30 s fijado por el servidor; el host avanza las fases con Espacio o → y F activa la pantalla completa.

**Mientras esperas:** la mascota **Hume** (5 estados animados: idle, thinking, surprised, happy, wave) acompaña la experiencia, y el juego **"Adivina al humano"** te reta a estimar 6 experimentos clásicos de psicología (conformidad, obediencia, efecto espectador, exceso de confianza, dilema del tranvía, honestidad) y compara tu apuesta con el dato real.

## 🎬 Pruébalo en 30 segundos

1. Abre https://human-exe-rho.vercel.app: el experimento empieza solo.
2. Vota, estima el % de la predicción y pulsa **THE REVEAL** para ver "El mundo predijo X%" frente a "Realidad 72%".
3. Vuelve a votar, escribe el por qué y mira tu resultado. Después abre `/global` para ver el % mundial que cambió y el muro de reflexiones en vivo.

Para el modo salas: `/host` → **Crear sala** (código de 5 letras + QR) y escanea desde el móvil (o abre `/r/[código]`).

## ✅ Features

| Feature                                                                                                                                     | Estado        |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| Modo global automático: abrir la URL inicia el experimento sin salas (voto → predicción → THE REVEAL → voto 2 + razón → resultado personal) | ✅ Desplegado |
| THE REVEAL: "El mundo predijo X%" vs "Realidad 72%", conteo animado y diferencia                                                            | ✅ Desplegado |
| `/global`: pantalla en vivo con antes/después, % mundial que cambió, flujos A → B y muro de reflexiones en tiempo real                      | ✅ Desplegado |
| QR en `/global` para sumarse desde el móvil                                                                                                 | ✅ Desplegado |
| Mascota animada Hume (5 estados)                                                                                                            | ✅ Desplegado |
| Juego "Adivina al humano" con 6 experimentos clásicos mientras esperas                                                                      | ✅ Desplegado |
| Modo salas: host crea sala con código de 5 letras y QR (`/host` → `/host/[code]`)                                                           | ✅ Desplegado |
| Participante se une de forma anónima desde el móvil (`/r/[code]`)                                                                           | ✅ Desplegado |
| Temporizador de 30 s por fase en el modo salas (fijado por el servidor)                                                                     | ✅ Desplegado |
| Ronda 1 y predicción con barras y contadores en vivo                                                                                        | ✅ Desplegado |
| Ronda 2 y resultado final "% cambió de opinión" + bloque "Quién cambió" (A → B)                                                             | ✅ Desplegado |
| Modo presentador: Espacio / → avanza fase, F pantalla completa                                                                              | ✅ Desplegado |
| Unirse escribiendo el código en `/host` (campo "Unirme")                                                                                    | ✅ Desplegado |
| Varios experimentos editables por el host / exportar resultados                                                                             | ⏭️ Siguiente  |

## ⚡ How Supabase powers it

| Feature de Supabase               | Para qué                                                                                                                                                                                                    | Dónde                                                    |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| **Auth** (anónima)                | Identifica a cada persona sin registro (`signInAnonymously`); la sesión es la identidad de todas las escrituras                                                                                             | `src/lib/supabase/client.ts`                             |
| **Postgres**                      | Tablas `experiments`, `rooms`, `participants`, `responses`, `predictions` y `global_votes` (una fila por usuario anónimo); `rooms.phase_started_at` fija el inicio de cada fase                             | `supabase/migrations/`                                   |
| **Row Level Security**            | Solo el host cambia el estado de su sala; cada usuario vota y predice solo por sí mismo, una vez, y en el orden correcto                                                                                    | políticas y funciones en las migraciones                 |
| **Triggers** (`private`)          | `private.global_votes_guard` hace inmutables las respuestas y exige el orden voto → predicción → voto 2 + razón; `private.touch_phase_started_at` fija el temporizador en servidor                          | `supabase/migrations/`                                   |
| **Realtime** (`postgres_changes`) | Barras, contadores, predicciones, cambios de fase y el muro global en vivo (`rooms`, `participants`, `responses`, `predictions`, `global_votes`), con sondeo de respaldo (2,5 s en salas, 3 s en `/global`) | `src/hooks/useRoomLive.ts`, `src/hooks/useGlobalLive.ts` |

Reglas de base de datos clave (en las migraciones):

- **Modo global:** `global_votes` tiene una fila por usuario (clave primaria `user_id`, por defecto `auth.uid()`). Solo se inserta la primera opción; la predicción y el segundo voto con su razón se completan con `UPDATE`, y solo sobre esas columnas.
- **Respuestas inmutables:** el trigger rechaza cambiar una predicción ya enviada, cambiar un voto 2 ya terminado, enviar el segundo voto sin predicción previa o enviar la razón sin opción (y al revés). Las opciones se validan contra el número de opciones del experimento.
- **Sin borrado** de votos, predicciones ni `global_votes` desde el cliente: no hay políticas de `DELETE`.
- **Un voto por ronda y por usuario** en salas: `unique (room_id, user_id, round)`.
- **Una predicción por persona y sala**: `unique (room_id, user_id)` en `predictions`; solo se puede insertar en `round1`.
- **Voto solo con la ronda abierta y como participante propio**: `private.can_vote(...)` comprueba la fase, la pertenencia y que la opción existe.
- **Solo el host avanza la sala**: la política de `UPDATE` sobre `rooms` exige `host_id = auth.uid()`, y solo se concede el permiso sobre la columna `status`.
- **Temporizador de servidor**: `rooms.phase_started_at` se actualiza con un trigger cuando cambia `status`; el cliente solo lo lee.
- **Funciones auxiliares en el esquema `private`** (no expuesto por la API), con `security definer` o `invoker` y `search_path` vacío.
- Identidad siempre desde la sesión en servidor (`auth.uid()`), nunca desde el cuerpo de la petición.

## 🏗️ Arquitectura

```mermaid
flowchart LR
  U[Público · móvil] --> N[Next.js App Router en Vercel]
  H[Presentador · pantalla grande] --> N
  N -->|cliente @supabase/ssr| A[Supabase Auth · anónima]
  N -->|votos, predicciones, razones| S[(Supabase Postgres + RLS + triggers)]
  S -.->|postgres_changes| R[Supabase Realtime]
  R -.-> N
```

## 🗄️ Modelo de datos

```mermaid
erDiagram
  experiments ||--o{ rooms : "usa"
  experiments ||--o{ global_votes : "modo global"
  rooms ||--o{ participants : "tiene"
  rooms ||--o{ responses : "recibe"
  rooms ||--o{ predictions : "recibe"
```

**Seguridad:** RLS activada en todas las tablas expuestas (`experiments`, `rooms`, `participants`, `responses`, `predictions`, `global_votes`), con políticas explícitas. El seed incluye el experimento de la billetera perdida, con sus textos del REVEAL, la pregunta de predicción y el valor real (72 %).

## 🧰 Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Supabase (`@supabase/ssr`, `supabase-js`, Auth anónima, Postgres, Realtime, triggers y RLS) · `lucide-react` (iconos) · `qrcode.react` (QR) · Vercel · pnpm

## 🚀 Ejecutarlo en local

**Requisitos:** Node 20+, pnpm y un proyecto de Supabase.

```bash
git clone https://github.com/AnThony69x/human-exe
cd human-exe
pnpm install
cp .env.example .env.local   # rellena las 2 variables con los datos de tu proyecto Supabase
pnpm dev                     # http://localhost:3000
```

### Variables de entorno

| Variable                               | Obligatoria | Descripción                             |
| -------------------------------------- | ----------- | --------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | ✅          | URL del proyecto Supabase               |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | ✅          | Clave publicable (pública) del proyecto |

Solo se usan variables públicas: no hace falta ninguna clave secreta.

### Esquema de base de datos

Aplica las migraciones de `supabase/migrations/` **en orden** en tu proyecto, con una de estas opciones:

- Supabase Dashboard → SQL Editor → ejecuta cada archivo en orden, o
- `npx supabase link --project-ref <tu-ref> && npx supabase db push`

Las migraciones crean las tablas, las funciones de RLS y triggers (incluido el guard del modo global y el temporizador de fase), la publicación de Realtime y el experimento inicial con su pregunta de predicción.

## 📁 Estructura del proyecto

```
src/app/            rutas: / (modo global), /global (pantalla en vivo), /host (presentador con salas),
                    /host/[code], /r/[code] (participante), /play, icono (icon.svg)
src/components/     global/ (PlayFlow, GlobalBoard), RoundBars, PredictionCard, RevealScreen, ChangeFlows,
                    HostRoom, ParticipantRoom, WaitingGame (Adivina al humano), humanFacts.ts + ui/ (Mascot = Hume)
src/hooks/          useGlobalLive, useRoomLive (estado en vivo y sondeo), useCountdown, useCountUp
src/lib/supabase/   clientes de Supabase (navegador y servidor)
supabase/migrations esquema, RLS, predicciones, temporizador de fase, modo global
docs/challenge/     brief (BRIEF.md) y diseño (DESIGN.md)
docs/screenshots/   capturas para este README
```

## ⏱️ Construido en 90 minutos

| Minuto | Hito                                                                                                          |
| ------ | ------------------------------------------------------------------------------------------------------------- |
| 0      | Scaffold Next.js + repo público                                                                               |
| 2      | Esquema Supabase + RLS + Realtime, y diseño (design system)                                                   |
| 4      | Flujo completo (host + participante + Realtime) y primer deploy a producción                                  |
| 9      | Test E2E OK                                                                                                   |
| 22–35  | Predicción tras la ronda 1 + REVEAL comparativo y final animado, rediseño "aurora cálida" y modo presentador  |
| 37–52  | Temporizador de 30 s en salas, juego "Adivina al humano", modo global automático con `/global` y mascota Hume |

Documentos del proceso: [brief](docs/challenge/BRIEF.md) · [diseño](docs/challenge/DESIGN.md)

## 🔭 Siguientes pasos

- Varios experimentos editables por el host (hoy hay un experimento en el seed).
- Exportar resultados de la sala (CSV / imagen).

## 🎤 Guion de demo (3 min)

1. **Gancho (20 s):** abre la URL. "Sin registro, sin salas: el experimento empieza ya."
2. **Voto y predicción (40 s):** elige una opción, estima el % del mundo.
3. **THE REVEAL (30 s):** "El mundo predijo X%" frente a "Realidad 72%". Pausa en la diferencia.
4. **Segundo voto (30 s):** cambia (o no) de opinión y escribe el porqué. Muestra el resultado personal.
5. **`/global` (40 s):** proyecta la pantalla: % que cambió, flujos A → B y el muro de reflexiones en vivo. Pide al público que escanee el QR.
6. **Extras (20 s):** modo salas con temporizador de 30 s en `/host`, y el juego "Adivina al humano" con Hume.

## 📸 Capturas

Portada del modo global (escritorio y móvil).

| Escritorio                                                 | Móvil                                                |
| ---------------------------------------------------------- | ---------------------------------------------------- |
| ![Modo global en escritorio](docs/screenshots/desktop.png) | ![Modo global en móvil](docs/screenshots/mobile.png) |

---

<details>
<summary>🇪🇸 Resumen en español</summary>

**HUMAN.exe** — experimento social en vivo para medir cuánto cambia la gente de opinión y cuánto acierta al predecirlo. Se abre con una URL y empieza al instante: voto, predicción del % del mundo, THE REVEAL (un experimento real sobre billeteras perdidas), segundo voto con su razón y resultado personal. La pantalla `/global` muestra en vivo el % que cambió de opinión, los flujos A → B y un muro de reflexiones. Incluye el modo presentador con salas y temporizador de 30 s, la mascota Hume y el juego "Adivina al humano". Construido en 90 minutos en el Supabase Builder Day de Manta con Next.js, Supabase (Auth anónima, Postgres con RLS, triggers y Realtime) y Vercel.

**Demo:** https://human-exe-rho.vercel.app
</details>

## 👤 Autor

**AnThony69x** — [@AnThony69x](https://github.com/AnThony69x)

## 📄 Licencia

MIT — ver [LICENSE](LICENSE).
