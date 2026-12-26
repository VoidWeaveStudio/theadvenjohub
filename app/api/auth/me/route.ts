import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/lib/auth";
import { checkRateLimit, formatRateLimitHeaders, getClientIp } from "@/core/lib/rateLimit";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = await checkRateLimit(`auth:me:${ip}`, {
    maxAttempts: 30,
    windowMs: 60_000,
    prefix: "api:auth:me",
  });

  if (!rl.allowed) {
    return NextResponse.json(
      { error: "too_many_attempts" },
      { status: 429, headers: formatRateLimitHeaders(rl) }
    );
  }

  const result = await requireAuth(req);
  const headers = { ...formatRateLimitHeaders(rl), "Cache-Control":"private, no-store" };
  if(result instanceof NextResponse) return NextResponse.json({ authenticated:false },{status:result.status,headers});
  return NextResponse.json({authenticated:true,user:{id:result.user.userId,wallet:result.user.wallet}},{headers});
}
