import { NextRequest, NextResponse } from "next/server";

import { requireAuth, verifyCSRF } from "@/core/auth/lib/auth";
import { listSessions, revokeSession } from "@/core/auth/lib/sessionRegistry";
import { checkRateLimit, formatRateLimitHeaders, getClientIp } from "@/core/lib/rateLimit";

export async function GET(req: NextRequest) {
  const rl = await checkRateLimit(`auth:sessions:${getClientIp(req)}`, {
    maxAttempts: 60,
    windowMs: 60_000,
    prefix: "api:auth:sessions",
  });

  if (!rl.allowed) {
    return NextResponse.json(
      { error: "too_many_attempts" },
      { status: 429, headers: formatRateLimitHeaders(rl) }
    );
  }

  const authResult = await requireAuth(req);
  if (authResult instanceof NextResponse) return authResult;

  const { user } = authResult;
  const active = user.sid;
  const sessions = await listSessions(user.userId).catch(()=>null);
  if(!sessions)return NextResponse.json({error:"session_unavailable"},{status:503});

  return NextResponse.json(
    {
      sessions: sessions.map((session) => ({
        sid: session.sid,
        device: session.device,
        createdAt: session.createdAt,
        lastSeenAt: session.lastSeenAt,
        current: session.sid === active,
      })),
    },
    { headers: formatRateLimitHeaders(rl) }
  );
}

export async function DELETE(req: NextRequest) {
  const rl = await checkRateLimit(`auth:sessions:delete:${getClientIp(req)}`, {
    maxAttempts: 30,
    windowMs: 60_000,
    prefix: "api:auth:sessions:delete",
  });

  if (!rl.allowed) {
    return NextResponse.json(
      { error: "too_many_attempts" },
      { status: 429, headers: formatRateLimitHeaders(rl) }
    );
  }

  const authResult = await requireAuth(req);
  if (authResult instanceof NextResponse) return authResult;

  if (!verifyCSRF(req)) {
    return NextResponse.json(
      { error: "invalid_csrf_token" },
      { status: 403, headers: formatRateLimitHeaders(rl) }
    );
  }

  const { user } = authResult;
  const body = await req.json().catch(() => null);
  const sid = typeof body?.sid === "string" ? body.sid : null;

  if (!sid || !/^[a-f0-9]{32}$/.test(sid)) {
    return NextResponse.json(
      { error: "invalid_session_id" },
      { status: 400, headers: formatRateLimitHeaders(rl) }
    );
  }

  try{await revokeSession(user.userId,sid)}catch{return NextResponse.json({error:"session_unavailable"},{status:503})}

  return NextResponse.json({ success: true }, { headers: formatRateLimitHeaders(rl) });
}
