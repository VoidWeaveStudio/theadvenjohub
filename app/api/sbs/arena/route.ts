import { MAX_PUBLIC, OFFLINE_AFTER, MAX_ARCHIVE_VIEW, boundedJson, projectPublicArena, strictPublicArena, staleArena } from "@/features/sbs/public-dto.mjs";

import { productionSbsUpstream } from "@/features/sbs/upstream";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const dev = process.env.NODE_ENV === "development";
const noStore = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
type Arena = ReturnType<typeof strictPublicArena>;
let inFlight: Promise<Arena> | undefined;
let recent: { at: number; value: Arena } | undefined;

function upstream() {
  if (dev) return new URL("http://127.0.0.1:8748/api/arena?view=live");
  return productionSbsUpstream(process.env.SBS_ARENA_UPSTREAM);
}
class Backoff extends Error {
 constructor(public delay: string) { super("arena_rate"); }
}
async function readArena(): Promise<Arena> {
  const response = await fetch(upstream(), {
    headers: { Accept: "application/json" }, cache: "no-store", redirect: "error", credentials: "omit",
    signal: AbortSignal.timeout(dev ? 9500 : 3800),
  });
  if (!response.ok || !response.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    void response.body?.cancel().catch(() => undefined);
    if (response.status === 429) {
      const retry = response.headers.get("retry-after");
      throw new Backoff(retry && /^\d{1,10}$/.test(retry) ? retry : "120");
    }
    throw new Error("Arena unavailable");
  }
  const json = JSON.parse(await boundedJson(response, dev ? 512 * 1024 : MAX_PUBLIC));
  const value = dev ? projectPublicArena(json) : strictPublicArena(json);
  if (value.asOf > Date.now() + 5000 || (!value.final && value.asOf < Date.now() - MAX_ARCHIVE_VIEW)) throw new Error("Invalid snapshot time");
  return value;
}

function presentation(value: Arena, failed = false) {
  const age = Date.now() - value.asOf;
  if(!value.final && age >= MAX_ARCHIVE_VIEW) return Response.json({ error: "arena_unavailable" }, { status: 503, headers: noStore });
  const offline = !value.final && (failed || age >= OFFLINE_AFTER);
  const seconds = value.final ? 20 : Math.min(20, Math.floor((OFFLINE_AFTER - age) / 1000) - 2);
  // Do not recache a potentially stale edge result beyond the original observation.
  const responseHeaders = !dev && !offline && (value.final || value.market.state !== "offline") && seconds > 0
    ? { ...noStore, "Cache-Control": "public, max-age=0, s-maxage=" + seconds } : noStore;
  return Response.json(offline ? staleArena(value) : value, { headers: responseHeaders });
}
export async function GET(request: Request) {
  if (new URL(request.url).search) return Response.json({error:"not_found"},{status:404,headers:noStore});
  try {
    if (recent && Date.now() - recent.at < (dev ? 1000 : 15_000)) return presentation(recent.value);
    if (!inFlight) {
      inFlight = readArena().then(value => {
        if (recent && value.asOf < recent.value.asOf) throw new Error("Older arena snapshot");
        recent = { at: Date.now(), value };
        return value;
      }).finally(() => { inFlight = undefined; });
    }
    return presentation(await inFlight);
  } catch (error) {
    if (error instanceof Backoff) return Response.json({error:"arena_busy"}, {status:429,headers:{...noStore,"Retry-After":error.delay}});
    if (recent) return presentation(recent.value, true);
    return Response.json({ error: "arena_unavailable" }, { status: 503, headers: noStore });
  }
}
