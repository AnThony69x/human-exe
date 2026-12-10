import { ResultBar } from "@/components/ui";
import { tally, type Vote } from "@/hooks/useRoomLive";

export function RoundBars({ options, responses, round, color = "primary", dim }: {
  options: string[]; responses: Vote[]; round: 1 | 2; color?: "primary" | "cyan" | "violet"; dim?: boolean;
}) {
  const t = tally(responses, round, options.length);
  return (
    <div className={`space-y-5 ${dim ? "opacity-50" : ""}`}>
      {options.map((o, i) => (
        <ResultBar key={i} label={o} count={t.counts[i]} percent={t.pct[i]} color={color} />
      ))}
    </div>
  );
}
