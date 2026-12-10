# HUMAN.exe — Understand human decisions · experimento social en vivo

[![Built at Supabase Builder Day](https://img.shields.io/badge/Built%20at-Supabase%20Builder%20Day%20·%20Manta-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/builderday)
![Next.js](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20·%20Auth%20·%20RLS%20·%20Realtime-3ECF8E?logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000?logo=vercel)

**🔗 Live demo:** {{PREVIEW_URL}} · **📦 Repo:** https://github.com/AnThony69x/human-exe

> Construido en **90 minutos** en el **Supabase Builder Day × Codex Community: Manta** (10 dic 2026), en modo individual.

> 🚧 **Estado:** en construcción. Esta versión describe el alcance del MVP; las funcionalidades se marcan como "en construcción" hasta que estén desplegadas y probadas.

---

## 💡 La idea

> "Understand human decisions" — experimento social en vivo. Me quedan N minutos. _(cita literal del brief: [`docs/challenge/BRIEF.md`](docs/challenge/BRIEF.md))_

## 😩 El problema

No sabemos cuánto cambia la gente de opinión cuando recibe información nueva. En charlas, clases o eventos se toman decisiones de grupo a ojo, sin medir el antes y el después de la misma pregunta.

## ✨ La solución

HUMAN.exe convierte la sala en un experimento. El host proyecta la pregunta, el público vota desde su móvil escaneando un QR de forma anónima, y los resultados se actualizan en tiempo real. Después llega **THE REVEAL** con información nueva, el público vota de nuevo y la app muestra el porcentaje de personas que cambió de opinión.

## 🎬 Pruébalo en 30 segundos

1. 🚧 Abre la demo en el móvil (`/r/[code]`) o escribe el código de sala en la portada.
2. 🚧 Vota en la ronda 1 y mira cómo las barras se mueven en la pantalla del host (`/host/[code]`).
3. 🚧 Momento wow: pantalla completa **THE REVEAL**, segunda votación y la cifra final: _"37% cambió de opinión"_.

## ✅ Features

| Feature                                                                 | Estado             |
| ----------------------------------------------------------------------- | ------------------ |
| Host crea sala con código de 5 letras y QR (`/` → `/host/[code]`)       | 🚧 En construcción |
| Participante se une de forma anónima desde `/r/[code]`                  | 🚧 En construcción |
| Contador de participantes en vivo para el host                          | 🚧 En construcción |
| Ronda 1: votación y barras en vivo en el host                           | 🚧 En construcción |
| THE REVEAL a pantalla completa + ronda 2                                | 🚧 En construcción |
| Resultado final "% cambió de opinión" (solo quien votó en ambas rondas) | 🚧 En construcción |
| Unirse escribiendo el código en `/` y animaciones                       | ⏭️ Siguiente (P1)  |

## ⚡ Cómo usa Supabase

| Feature de Supabase               | Para qué                                                                                                                        | Dónde                              |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| **Auth** (anónima)                | Identificar a cada participante sin registro (`signInAnonymously`)                                                              | 🚧 `src/lib/supabase/`             |
| **Postgres**                      | Salas, participantes, votos y experimentos                                                                                      | 🚧 `supabase/migrations/`          |
| **Row Level Security**            | Validación en servidor: solo el host cambia el estado de la sala; cada usuario vota solo por sí mismo y solo en la ronda activa | 🚧 políticas en las migraciones    |
| **Realtime** (`postgres_changes`) | Barras y contadores en vivo; fallback con sondeo cada 2 s                                                                       | 🚧 vista host y vista participante |

## 🏗️ Arquitectura

```mermaid
flowchart LR
  U[Público · móvil] --> N[Next.js App Router en Vercel]
  H[Host · pantalla grande] --> N
  N -->|cliente @supabase/ssr| A[Supabase Auth · anónima]
  N -->|consultas y votos| S[(Supabase Postgres + RLS)]
  S -.->|postgres_changes| R[Supabase Realtime]
  R -.-> N
```

🚧 Diagrama de diseño. Se ajustará a lo que quede desplegado.

## 🗄️ Modelo de datos (previsto)

Contrato definido en el brief; las tablas aún no están migradas.

```mermaid
erDiagram
  experiments ||--o{ rooms : "usa"
  rooms ||--o{ participants : "tiene"
  rooms ||--o{ responses : "recibe"
```

**Seguridad (previsto):** RLS en todas las tablas expuestas. Sin borrado ni edición de votos. Insertar un voto exige ser participante de la sala y que la sala esté en la ronda correspondiente. 🚧 Pendiente de verificar en las migraciones.

## 🧰 Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Supabase (`@supabase/ssr`, `supabase-js`) · qrcode.react 🚧 (QR, aún no instalado) · Vercel · pnpm

## 🚀 Ejecutarlo en local

**Requisitos:** Node 20+, pnpm y un proyecto de Supabase.

```bash
git clone https://github.com/AnThony69x/human-exe
cd human-exe
pnpm install
pnpm dev   # http://localhost:3000
```

🚧 Variables de entorno y esquema de base de datos: pendientes. Cuando existan `.env.example` y `supabase/migrations/`, se documentarán aquí.

## 📁 Estructura del proyecto

```
src/app/            rutas (App Router)
public/             assets estáticos
docs/challenge/     brief del reto (BRIEF.md)
```

🚧 Carpetas previstas, aún no creadas: `src/components/`, `src/lib/supabase/`, `supabase/`.

## ⏱️ Construido en 90 minutos

| Minuto | Hito                                                                                      |
| ------ | ----------------------------------------------------------------------------------------- |
| 0–10   | Idea → brief y alcance del MVP                                                            |
| {{…}}  | {{arquitectura y esquema + RLS, diseño, primer deploy, flujo principal, QA, publicación}} |

Documentos del proceso: [brief](docs/challenge/BRIEF.md) · {{architecture}} · {{design}}

## 🔭 Siguientes pasos

- {{Siguiente paso realista 1}}
- {{Siguiente paso realista 2}}

## 📸 Capturas

🚧 Pendientes: se generarán cuando exista la URL de preview.

---

<details>
<summary>🇪🇸 Resumen en español</summary>

**HUMAN.exe** — experimento social en vivo para medir cuánto cambia la gente de opinión. El host proyecta una pregunta, el público vota anónimamente desde el móvil con un QR, los resultados se ven en tiempo real y, tras THE REVEAL, la app calcula el porcentaje que cambió de opinión. Construido en 90 minutos en el Supabase Builder Day de Manta con Next.js, Supabase (Auth anónima, Postgres con RLS y Realtime) y Vercel. Estado: en construcción.

**Demo:** {{PREVIEW_URL}}
</details>

## 👤 Autor

**AnThony69x** — [@AnThony69x](https://github.com/AnThony69x)

## 📄 Licencia

MIT — ver [LICENSE](LICENSE).
