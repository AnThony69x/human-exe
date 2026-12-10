import { Suspense } from "react";
import { ParticipantRoom } from "@/components/ParticipantRoom";

export default function Page() {
  return (
    <Suspense>
      <ParticipantRoom />
    </Suspense>
  );
}
