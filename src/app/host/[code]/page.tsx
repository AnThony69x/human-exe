import { Suspense } from "react";
import { HostRoom } from "@/components/HostRoom";

export default function Page() {
  return (
    <Suspense>
      <HostRoom />
    </Suspense>
  );
}
