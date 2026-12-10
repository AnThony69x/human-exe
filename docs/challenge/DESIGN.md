# DESIGN — HUMAN.exe

**Dirección:** "laboratorio / terminal de experimento". Oscuro, rejilla técnica, glow eléctrico. Lo memorable: el REVEAL a pantalla completa y la cifra gigante. El resto, sobrio.

## Tokens (`globals.css`, `@theme`)
bg `#08090D` · surface `#11131B` · surface-2 `#181B26` · line `#232736` · fg `#EEF1F8` · muted `#9AA3B8` (AA sobre bg) · primary `#2563EB` (acción) · cyan `#22D3EE` (en vivo/resultado/foco) · violet `#8B5CF6` (reveal/ronda 2). Radios: card 20px, control 12px, xl 16px. Solo dark.
Tipografía: **Inter** (UI, títulos) + **JetBrains Mono** (código de sala, cifras, etiquetas). Cifras con `tabular-nums`.
Movimiento: `animate-reveal` (entrada del reveal), `animate-glitch` (logo, ráfaga breve cada 5 s), barras con transición de ancho, `pulse-ring` (indicador en vivo). `prefers-reduced-motion` los anula.

## Pantallas
- **Landing `/`**: centrado. Logo grande, frase "¿Cambiarías de opinión si supieras más?", `Button xl` "Crear sala", debajo input de código + ghost "Unirme".
- **Host `/host/[code]`** (16:9): izquierda código de sala en mono gigante (`text-[10vw]`) + QR sobre tarjeta blanca; derecha `Badge live` con conectados, pregunta, `ResultBar`s, `Button lg` para avanzar fase abajo a la derecha.
- **Móvil `/r/[code]`**: una columna, pregunta arriba, `Button variant="option" size="lg"` apilados a todo el ancho (≥56px), confirmación tras votar; estado de espera con `Badge`.
- **REVEAL**: `fixed inset-0`, fondo bg con glow violeta, título enorme con `animate-reveal`, cuerpo grande legible.
- **Final**: `BigStat value="37%" text="cambió de opinión"`, debajo comparación ronda 1 vs 2 con `ResultBar`.

## Estados
Vacío: texto de acción ("Esperando a que se una el público"). Cargando: `animate-pulse` sobre `bg-surface-2`. Error: texto `text-danger` + acción de reintento. Foco: anillo cian 2px.
