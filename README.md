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

No sabemos cuánto cambia la gente de opinión cuando recibe información nueva, ni cuánto se equivoca al intuirlo. En charlas, clases o eventos se toman decisiones de grupo a ojo, sin medir el antes, el después y lo que la sala creía que pasaría.

## ✨ La solución

HUMAN.exe convierte la sala en un experimento en cuatro pasos:

1. **Ronda 1:** el host crea una sala con código y QR; el público se une desde su móvil de forma anónima y vota mientras las barras se mueven en vivo.
2. **Predicción:** justo después de votar, cada persona estima con un slider qué % de billeteras con mucho dinero se devolvieron.
3. **THE REVEAL** (pantalla completa): la sala ve "La sala predijo X%" frente a "Realidad 72%" (Cohn et al., _Science_, 2019), con conteo animado y el resultado de la diferencia: "Nos equivocamos por N puntos" o "¡Acertaron!".
4. **Ronda 2 y final:** el público vuelve a votar, la app muestra el **% que cambió de opinión** y el bloque **"Quién cambió"** (opción A → opción B).

El host controla todo desde un **modo presentador**: Espacio o → avanzan de fase y F activa la pantalla completa.

## 🎬 Pruébalo en 30 segundos

1. Abre https://human-exe-rho.vercel.app y pulsa **Crear sala**: aparecen el código de 5 letras y el QR.
2. Escanea el QR desde el móvil (o abre `/r/[código]`), entra de forma anónima, vota la ronda 1 y estima el % de la predicción. Mira cómo las barras se mueven en `/host/[código]`.
3. Momento wow: pulsa Espacio para llegar a **THE REVEAL**: la sala ve su predicción frente a la realidad, con los números animándose. Sigue con la ronda 2 y la cifra final de "% cambió de opinión" y "Quién cambió".

## ✅ Features

| Feature                                                                                                                 | Estado        |
| ----------------------------------------------------------------------------------------------------------------------- | ------------- |
| Host crea sala con código de 5 letras y QR (`/` → `/host/[code]`)                                                       | ✅ Desplegado |
| Participante se une de forma anónima desde el móvil (`/r/[code]`)                                                       | ✅ Desplegado |
| Contador de participantes en vivo para el host                                                                          | ✅ Desplegado |
| Ronda 1: votación y barras en vivo en el host                                                                           | ✅ Desplegado |
| Predicción tras la ronda 1: slider de % por persona, una vez y solo en ronda 1                                          | ✅ Desplegado |
| THE REVEAL a pantalla completa: "La sala predijo X%" vs "Realidad 72%", conteo animado y "Nos equivocamos por N puntos" | ✅ Desplegado |
| Ronda 2 y resultado final "% cambió de opinión" (solo quien votó en ambas rondas)                                       | ✅ Desplegado |
| Final: bloque "Quién cambió" con cada cambio de opción A → opción B                                                     | ✅ Desplegado |
| Modo presentador: Espacio / → avanza fase, F pantalla completa                                                          | ✅ Desplegado |
| Rediseño visual "aurora cálida" (noche violeta, acentos coral/ámbar/menta) e iconos lucide                              | ✅ Desplegado |
| Favicon propio HUMAN.exe                                                                                                | ✅ Desplegado |
| Unirse escribiendo el código en la portada (campo "Unirme")                                                             | ✅ Desplegado |
| Varios experimentos editables por el host                                                                               | ⏭️ Siguiente  |
| Exportar resultados                                                                                                     | ⏭️ Siguiente  |

## ⚡ How Supabase powers it

| Feature de Supabase               | Para qué                                                                                                                                                                    | Dónde                                    |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| **Auth** (anónima)                | Identifica a cada participante sin registro (`signInAnonymously`)                                                                                                           | `src/lib/supabase/client.ts`             |
| **Postgres**                      | 5 tablas: experimentos, salas, participantes, votos y predicciones (`experiments`, `rooms`, `participants`, `responses`, `predictions`)                                     | `supabase/migrations/`                   |
| **Row Level Security**            | Validación en servidor: solo el host cambia el estado de la sala; cada usuario vota y predice solo por sí mismo, una vez por ronda/sala y solo con la fase correcta abierta | políticas y funciones en las migraciones |
| **Realtime** (`postgres_changes`) | Barras, contadores, predicciones y cambios de fase en vivo (tablas `rooms`, `participants`, `responses` y `predictions`), con sondeo de respaldo cada 2,5 s                 | `src/hooks/useRoomLive.ts`               |

Reglas de base de datos clave (en las migraciones):

- **Un voto por ronda y por usuario**: `unique (room_id, user_id, round)`.
- **Una predicción por persona y sala**: `unique (room_id, user_id)` en `predictions`; solo se puede insertar en `round1` (`private.can_predict(...)`), como participante propio.
- **Voto solo con la ronda abierta y como participante propio**: `private.can_vote(...)` comprueba que la sala está en `round1` o `round2`, que el usuario es participante y que la opción existe.
- **Solo el host avanza la sala**: la política de `UPDATE` sobre `rooms` exige `host_id = auth.uid()`, y solo se concede el permiso sobre la columna `status`.
- **Funciones auxiliares en el esquema `private`** (`is_room_host`, `is_room_member`, `can_vote`, `can_predict`), no expuesto por la API, con `security definer` y `search_path` vacío para evitar recursión de RLS.
- **Sin borrado ni edición de votos ni predicciones**: no hay políticas de `DELETE` ni de `UPDATE` sobre `responses` ni `predictions`.
- Identidad siempre desde la sesión en servidor (`auth.uid()`), nunca desde el cuerpo de la petición.

## 🏗️ Arquitectura

```mermaid
flowchart LR
  U[Público · móvil] --> N[Next.js App Router en Vercel]
  H[Host · pantalla grande] --> N
  N -->|cliente @supabase/ssr| A[Supabase Auth · anónima]
  N -->|consultas, votos y predicciones| S[(Supabase Postgres + RLS)]
  S -.->|postgres_changes| R[Supabase Realtime]
  R -.-> N
```

## 🗄️ Modelo de datos

```mermaid
erDiagram
  experiments ||--o{ rooms : "usa"
  rooms ||--o{ participants : "tiene"
  rooms ||--o{ responses : "recibe"
  rooms ||--o{ predictions : "recibe"
```

**Seguridad:** RLS activada en las 5 tablas expuestas, con políticas explícitas. El seed incluye el experimento de la billetera perdida, con sus textos del REVEAL, la pregunta de predicción y el valor real (72 %).

## 🧰 Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Supabase (`@supabase/ssr`, `supabase-js`, Auth anónima, Postgres, Realtime) · `lucide-react` (iconos) · `qrcode.react` (QR del host) · Vercel · pnpm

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

Las migraciones crean las tablas (`experiments`, `rooms`, `participants`, `responses`, `predictions`), las funciones de RLS, la publicación de Realtime y el experimento inicial con su pregunta de predicción.

## 📁 Estructura del proyecto

```
src/app/            rutas: / (portada), /host/[code], /r/[code], icono (icon.svg)
src/components/     RoundBars, PredictionCard, RevealScreen, ChangeFlows, HostRoom, ParticipantRoom + ui/
src/hooks/          useRoomLive (estado en vivo y sondeo de respaldo), useCountUp (conteo animado)
src/lib/supabase/   clientes de Supabase (navegador y servidor)
supabase/migrations esquema, RLS, predicciones y seed
docs/challenge/     brief (BRIEF.md) y diseño (DESIGN.md)
docs/screenshots/   capturas para este README
```

## ⏱️ Construido en 90 minutos

| Minuto | Hito                                                                                                         |
| ------ | ------------------------------------------------------------------------------------------------------------ |
| 0      | Scaffold Next.js + repo público                                                                              |
| 2      | Esquema Supabase + RLS + Realtime, y diseño (design system)                                                  |
| 4      | Flujo completo (host + participante + Realtime) y primer deploy a producción                                 |
| 9      | Test E2E OK                                                                                                  |
| 22–35  | Predicción tras la ronda 1 + REVEAL comparativo y final animado, rediseño "aurora cálida" y modo presentador |

Documentos del proceso: [brief](docs/challenge/BRIEF.md) · [diseño](docs/challenge/DESIGN.md)

## 🔭 Siguientes pasos

- Varios experimentos editables por el host (hoy hay un experimento en el seed).
- Exportar resultados de la sala (CSV / imagen).

## 📸 Capturas

Portada (escritorio y móvil). 🚧 Estas capturas son anteriores al rediseño; se actualizarán con la versión final.

| Escritorio                                             | Móvil                                            |
| ------------------------------------------------------ | ------------------------------------------------ |
| ![Portada en escritorio](docs/screenshots/desktop.png) | ![Portada en móvil](docs/screenshots/mobile.png) |

---

<details>
<summary>🇪🇸 Resumen en español</summary>

**HUMAN.exe** — experimento social en vivo para medir cuánto cambia la gente de opinión y cuánto acierta al predecirlo. El host crea una sala con QR, el público vota de forma anónima desde el móvil, las barras se ven en tiempo real y cada persona predice el % de billeteras devueltas. Tras THE REVEAL (un experimento real sobre billeteras perdidas) la sala compara su predicción con la realidad, y la app calcula el porcentaje que cambió de opinión y quién cambió. Construido en 90 minutos en el Supabase Builder Day de Manta con Next.js, Supabase (Auth anónima, Postgres con RLS y Realtime) y Vercel.

**Demo:** https://human-exe-rho.vercel.app
</details>

## 👤 Autor

**AnThony69x** — [@AnThony69x](https://github.com/AnThony69x)

## 📄 Licencia

MIT — ver [LICENSE](LICENSE).
