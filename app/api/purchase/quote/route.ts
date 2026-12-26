import { createOrder } from "@/core/lib/checkout.mjs";
import { store } from "@/core/lib/store";
import { verifyCSRF } from "@/core/auth/lib/auth";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/core/database";
import { gameLicenses, marketplaceLots, games } from "@/core/database/schema";
import { and, eq } from "drizzle-orm";
import { requireAuth } from "@/core/auth/lib/auth";
import { checkRateLimit, formatRateLimitHeaders, getClientIp } from "@/core/lib/rateLimit";
import { resolveGamePrice } from "@/core/lib/gamePricing";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: NextRequest) {
  try {
    const ip = getClientIp(req);

    const rl = await checkRateLimit(`purchase:quote:${ip}`, {
      maxAttempts: 60,
      windowMs: 60_000,
      prefix: "api:purchase:quote",
    });

    if (!rl.allowed) {
      return NextResponse.json(
        { error: "too_many_attempts" },
        { status: 429, headers: formatRateLimitHeaders(rl) }
      );
    }

    const authResult = await requireAuth(req);
    if (authResult instanceof NextResponse) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: authResult.status, headers: formatRateLimitHeaders(rl) }
      );
    }
    const { user } = authResult;

    const { searchParams } = new URL(req.url);
    const gameId = searchParams.get("gameId");
    const lotId = searchParams.get("lotId");

    if (gameId && !UUID_PATTERN.test(gameId)) {
      return NextResponse.json({ error: "invalid_game_id" }, { status: 400, headers: formatRateLimitHeaders(rl) });
    }
    if (lotId && !UUID_PATTERN.test(lotId)) {
      return NextResponse.json({ error: "invalid_lot_id" }, { status: 400, headers: formatRateLimitHeaders(rl) });
    }
    if (!!gameId === !!lotId) {
      return NextResponse.json({ error: "missing_target" }, { status: 400, headers: formatRateLimitHeaders(rl) });
    }

    if (gameId) {
      const game = await db.query.games.findFirst({ where: eq(games.id, gameId) });
      if (!game || !game.isActive) {
        return NextResponse.json({ error: "game_not_found" }, { status: 404, headers: formatRateLimitHeaders(rl) });
      }

      const ownedLicense = await db.query.gameLicenses.findFirst({
        where: and(
          eq(gameLicenses.userId, user.userId),
          eq(gameLicenses.gameId, gameId),
          eq(gameLicenses.isActive, true)
        ),
      });

      if (ownedLicense) {
        return NextResponse.json({ error: "already_owned" }, { status: 409, headers: formatRateLimitHeaders(rl) });
      }

      const resolved = await resolveGamePrice(game);
      if (resolved.payableTnj === null || resolved.payableTnj <= 0) {
        return NextResponse.json(
          { error: "price_unavailable" },
          { status: 503, headers: formatRateLimitHeaders(rl) }
        );
      }

      return NextResponse.json(
        {
          price: resolved.payableTnj,
          currency: "TNJ",

          dynamic: resolved.dynamic,
          priceUsdCents: resolved.priceUsdCents,
        },
        { headers: { "Cache-Control": "no-store", ...formatRateLimitHeaders(rl) } }
      );
    }

    const lot = await db.query.marketplaceLots.findFirst({ where: eq(marketplaceLots.id, lotId!) });
    if (!lot) {
      return NextResponse.json({ error: "lot_not_found" }, { status: 404, headers: formatRateLimitHeaders(rl) });
    }
    if (lot.status !== "available") {
      return NextResponse.json({ error: "lot_unavailable" }, { status: 409, headers: formatRateLimitHeaders(rl) });
    }

    return NextResponse.json(
      { price: lot.price, currency: "TNJ" },
      { headers: { "Cache-Control": "no-store", ...formatRateLimitHeaders(rl) } }
    );

  } catch (error) {

    return NextResponse.json({ error: "quote_failed" }, { status: 500 });
  }
}

export async function POST(req:NextRequest){
 if(!verifyCSRF(req))return NextResponse.json({error:"csrf_failed"},{status:403});
 const auth=await requireAuth(req);
 if(auth instanceof NextResponse)return auth;
 const quote=await GET(req);
 if(!quote.ok)return quote;
 const {price,priceUsdCents,dynamic}=await quote.json();
 const params=req.nextUrl.searchParams, game=params.get("gameId");
 const mint=process.env.TNJ_TOKEN_MINT_ADDRESS?.trim(),recipient=process.env.TREASURY_WALLET_ADDRESS?.trim();
 const decimals=Number(process.env.TNJ_DECIMALS?.trim()||process.env.NEXT_PUBLIC_TNJ_DECIMALS?.trim()||6);
 if(!mint||!recipient||!Number.isSafeInteger(price)||price<=0||!Number.isInteger(decimals)||decimals<0||decimals>12)return NextResponse.json({error:"price_unavailable"},{status:503});
 try{
  const data=await store.write(q=>createOrder(q,auth.user,game?"game":"item",game||params.get("lotId"),price,priceUsdCents,{mint,recipient,decimals}));
  if(!data)return NextResponse.json({error:"unavailable"},{status:409});
  return NextResponse.json({...data,price,dynamic},{headers:{"Cache-Control":"private, no-store"}});
 }catch{return NextResponse.json({error:"order_unavailable"},{status:503});}
}
