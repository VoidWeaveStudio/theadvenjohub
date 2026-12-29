import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/core/admin/requireAdmin";
import { verifySession } from "@/core/auth/lib/session";
import { notFound } from "next/navigation";

const headers = { "Cache-Control": "private, no-store, max-age=0", "X-Robots-Tag": "noindex, nofollow", "X-Content-Type-Options": "nosniff", "Vary": "Cookie, Authorization, Origin" };
export function closedResponse(error: string, status: number) {
    return NextResponse.json({ error }, { status, headers });
}
export async function requireCreatorPage() {
    const session = await verifySession();
    if (!session || session.role !== "admin") notFound();
    return session;
}
export function closedCreatorRoute(req: NextRequest) {
    const admin = requireAdmin(req);
    if (admin instanceof NextResponse) return closedResponse("not_found", 404);
    const origin = req.headers.get("origin"), site = req.headers.get("sec-fetch-site");
    if ((origin !== null && origin !== req.nextUrl.origin) || (site && site !== "same-origin" && site !== "none"))
        return closedResponse("origin_denied", 403);
    if (req.method !== "GET" && req.method !== "HEAD" && origin !== req.nextUrl.origin)
        return closedResponse("origin_denied", 403);
    return closedResponse("creator_unavailable", 503);
}
