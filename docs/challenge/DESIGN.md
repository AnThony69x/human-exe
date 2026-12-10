# DESIGN — HUMAN.exe

**Dirección:** "aurora cálida". Noche violeta con aurora coral/violeta/menta, radios grandes, sombras suaves, tarjetas amables. Lo memorable: el REVEAL y la cifra gigante. Logo juguetón: `human` + pastilla coral `.exe`.

## Tokens (`globals.css`, `@theme`)
bg `#15102E` · surface `#211A40` · surface-2 `#2C2354` · line `#43387A` · fg `#FFF6EC` · muted `#CBC3E6` (AA) · primary/coral `#FF7A66` (acción, texto oscuro encima) · amber `#FFC861` (resultado/selección/slider) · mint `#6FE8BD` (opción elegida) · cyan `#5FDCEE` (en vivo/foco) · violet `#B9A0FF` · danger `#FF9494`. Radios: card 28px, control 16px, xl 24px. Sombras `--shadow-soft/lift`. Solo dark.
Tipografía: **Inter** (800 en titulares/cifras) + JetBrains Mono (solo código de sala). `tabular-nums` en cifras.
Movimiento: `animate-reveal`, `animate-glitch` (ahora meneo amable del logo), `animate-pop`, `animate-float`, `animate-count`, hover lift + press scale en botones, `pulse-ring`. `prefers-reduced-motion` los anula.
`Slider` (0-100): valor grande, pista coral->amber, pulgar 44px.

## Pantallas
- **Landing `/`**: centrado. Logo grande, frase "¿Cambiarías de opinión si supieras más?", `Button xl` "Crear sala", debajo input de código + ghost "Unirme".
- **Host `/host/[code]`** (16:9): izquierda código de sala en mono gigante (`text-[10vw]`) + QR sobre tarjeta blanca; derecha `Badge live` con conectados, pregunta, `ResultBar`s, `Button lg` para avanzar fase abajo a la derecha.
- **Móvil `/r/[code]`**: una columna, pregunta arriba, `Button variant="option" size="lg"` apilados a todo el ancho (≥56px), confirmación tras votar; estado de espera con `Badge`.
- **REVEAL**: `fixed inset-0`, fondo bg con glow violeta, título enorme con `animate-reveal`, cuerpo grande legible.
- **Final**: `BigStat value="37%" text="cambió de opinión"`, debajo comparación ronda 1 vs 2 con `ResultBar`.

## Estados
Vacío: texto de acción ("Esperando a que se una el público"). Cargando: `animate-pulse` sobre `bg-surface-2`. Error: texto `text-danger` + acción de reintento. Foco: anillo cian 2px.
- **Mascota Hume** (`<Mascot mood size />`, ui/Mascot.tsx): cabeza coral, pantalla-cara, antena ámbar; moods idle/thinking/surprised/happy/wave por CSS (`.hume`), estática con reduced-motion.
