import { db } from "@/core/database";
import { factions, factionMembers } from "@/core/database/schema";
import { eq, and, sql } from "drizzle-orm";
import { getTokenBalance } from "@/core/blockchain";

export type JoinFactionResult =
  | { ok: true; faction: typeof factions.$inferSelect; alreadyMember: boolean }
  | { ok: false; error: "faction_not_found" | "balance_check_failed" | "insufficient_token_balance"; status: number };

export async function joinFactionForUser(params: {
  userId: string;
  gameId: string;
  wallet: string;
  factionId: string;
  minTokenAmount?: number;
}): Promise<JoinFactionResult> {
  const { userId, gameId, wallet, factionId, minTokenAmount } = params;

  const faction = await db.query.factions.findFirst({
    where: and(eq(factions.id, factionId), eq(factions.gameId, gameId)),
  });
  if (!faction) {
    return { ok: false, error: "faction_not_found", status: 404 };
  }

  if (faction.tokenCa) {
    let balance: number;
    try {
      balance = await getTokenBalance(wallet, faction.tokenCa);
    } catch (err) {
      console.error("[factionMembership] balance check failed:", err);
      return { ok: false, error: "balance_check_failed", status: 502 };
    }
    const required = typeof minTokenAmount === "number" && minTokenAmount > 0 ? minTokenAmount : Number.MIN_VALUE;
    if (balance < required) {
      return { ok: false, error: "insufficient_token_balance", status: 403 };
    }
  }

  let alreadyMember = false;
  try {
    await db.insert(factionMembers).values({
      factionId,
      userId,
      gameId,
      wallet,
      role: "member",
      isDisplayed: sql`NOT EXISTS (SELECT 1 FROM faction_members WHERE user_id = ${userId} AND game_id = ${gameId})`,
    });
  } catch (insertError: any) {
    if (insertError?.code === "23505") {
      try {
        await db.insert(factionMembers).values({
          factionId, userId, gameId, wallet, role: "member", isDisplayed: false,
        });
      } catch (retryError: any) {
        if (retryError?.code === "23505") {
          alreadyMember = true;
        } else {
          throw retryError;
        }
      }
    } else if (insertError?.code === "23503") {
      return { ok: false, error: "faction_not_found", status: 404 };
    } else {
      throw insertError;
    }
  }

  return { ok: true, faction, alreadyMember };
}
