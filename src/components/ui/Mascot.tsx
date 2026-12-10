export type MascotMood = "idle" | "thinking" | "surprised" | "happy" | "wave";

const SIZES = { sm: "w-12", md: "w-24", lg: "w-40", xl: "w-64" } as const;

/** Hume: cabeza coral con pantalla-cara y antena ámbar. Server-compatible; animación y moods por CSS (.hume en globals.css). */
export function Mascot({
  mood = "idle",
  size = "md",
  className = "",
  label = "Hume, la mascota de HUMAN.exe",
}: {
  mood?: MascotMood;
  size?: keyof typeof SIZES;
  className?: string;
  label?: string;
}) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 120 150"
      data-mood={mood}
      className={`hume inline-block h-auto ${SIZES[size]} ${className}`}
    >
      <g className="hume-bob">
        <g className="hume-antenna">
          <line x1="60" y1="30" x2="60" y2="14" className="stroke-coral" strokeWidth="4" strokeLinecap="round" />
          <circle cx="60" cy="10" r="6" className="fill-amber hume-dot" />
        </g>
        <g className="hume-dots">
          <circle cx="92" cy="14" r="3" className="fill-cyan" />
          <circle cx="102" cy="14" r="3" className="fill-cyan" />
          <circle cx="112" cy="14" r="3" className="fill-cyan" />
        </g>
        <rect x="38" y="102" width="44" height="36" rx="16" className="fill-surface-2 stroke-coral" strokeWidth="3" />
        <circle cx="60" cy="120" r="4" className="fill-mint" />
        <path d="M38 114 Q26 120 28 132" className="stroke-coral" strokeWidth="6" strokeLinecap="round" fill="none" />
        <g className="hume-arm">
          <path d="M82 114 Q94 120 92 132" className="stroke-coral" strokeWidth="6" strokeLinecap="round" fill="none" />
        </g>
        <rect x="12" y="28" width="96" height="80" rx="36" className="fill-coral" />
        <rect x="22" y="38" width="76" height="60" rx="28" className="fill-bg" />
        <g className="hume-eyes">
          <g className="hume-eyes-round">
            <g className="hume-blink">
              <ellipse cx="44" cy="64" rx="7" ry="9" className="fill-mint" />
              <ellipse cx="76" cy="64" rx="7" ry="9" className="fill-mint" />
            </g>
          </g>
          <g className="hume-eyes-arc" fill="none" strokeWidth="5" strokeLinecap="round">
            <path d="M36 68 Q44 56 52 68" className="stroke-mint" />
            <path d="M68 68 Q76 56 84 68" className="stroke-mint" />
          </g>
        </g>
        <g fill="none" strokeLinecap="round">
          <path d="M50 80 Q60 87 70 80" strokeWidth="4" className="stroke-mint hume-m hume-m-smile" />
          <path d="M46 78 Q60 94 74 78" strokeWidth="4" className="stroke-mint hume-m hume-m-big" />
          <path d="M53 83 H67" strokeWidth="4" className="stroke-mint hume-m hume-m-flat" />
          <ellipse cx="60" cy="83" rx="5" ry="6.5" strokeWidth="4" className="stroke-mint hume-m hume-m-o" />
        </g>
      </g>
    </svg>
  );
}
