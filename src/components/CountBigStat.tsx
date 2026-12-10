"use client";

import { BigStat } from "@/components/ui";
import { useCountUp } from "@/hooks/useCountUp";

export function CountBigStat({ percent, text }: { percent: number; text: string }) {
  return <BigStat value={`${useCountUp(percent)}%`} text={text} />;
}
