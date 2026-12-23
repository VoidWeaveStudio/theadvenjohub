import type { Metadata } from "next";
import { SbsArena } from "@/features/sbs/SbsArena";
import { SBS_PUBLIC_HOST, SOCKET_PATH } from "@/features/sbs/live-frame.mjs";
import { productionSbsAvailable } from "@/features/sbs/upstream";

export const metadata: Metadata = { title: "Step By Step | SBS" };

export default function SbsPage() {
  const devLocal = process.env.NODE_ENV === "development";
  const enabled = !devLocal && productionSbsAvailable(process.env.SBS_ARENA_UPSTREAM);
  return <SbsArena devLocal={devLocal} liveUrl={enabled ? "wss://" + SBS_PUBLIC_HOST + SOCKET_PATH : undefined} />;
}
