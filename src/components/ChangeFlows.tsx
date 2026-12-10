import { changeFlows, type Vote } from "@/hooks/useRoomLive";
import { ArrowRight } from "lucide-react";

export function ChangeFlows({ options, responses }: { options: string[]; responses: Vote[] }) {
  const flows = changeFlows(responses);
  return (
    <section aria-label="Quién cambió" className="space-y-3">
      <h2 className="text-xl font-bold md:text-3xl">Quién cambió</h2>
      {flows.length === 0 ? (
        <p className="text-muted">Nadie cambió de opinión. ¡Qué sala tan firme!</p>
      ) : (
        <ul className="space-y-2">
          {flows.map((f) => (
            <li key={`${f.from}-${f.to}`} className="flex items-center justify-between gap-4 rounded-(--radius-control) border border-line bg-surface px-4 py-3 md:text-xl">
              <span className="min-w-0">
                <span className="text-muted">{options[f.from]}</span> <ArrowRight aria-label="a" className="inline size-5 text-amber align-[-0.2em]" /> <span className="font-semibold">{options[f.to]}</span>
              </span>
              <span className="shrink-0 font-bold text-mint tabular-nums">{f.count} {f.count === 1 ? "persona" : "personas"}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
