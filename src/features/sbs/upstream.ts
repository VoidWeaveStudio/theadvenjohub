import { SBS_PUBLIC_HOST } from "./live-frame.mjs";

export const SBS_DEFAULT_UPSTREAM = "https://" + SBS_PUBLIC_HOST + "/api/arena";

export function productionSbsAvailable(configured: string | undefined): boolean {
  return configured === undefined || configured === SBS_DEFAULT_UPSTREAM;
}

export function productionSbsUpstream(configured: string | undefined): URL {
  if (!productionSbsAvailable(configured)) throw new Error("Invalid arena endpoint");
  return new URL(SBS_DEFAULT_UPSTREAM);
}
