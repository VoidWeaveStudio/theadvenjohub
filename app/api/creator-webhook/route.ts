import { closedResponse } from "@/features/creator-platform/server/closed-platform";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export function POST() {
    return closedResponse("not_found", 404);
}
