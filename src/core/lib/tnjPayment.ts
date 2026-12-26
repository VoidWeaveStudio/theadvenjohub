import { Connection, PublicKey, ParsedTransactionWithMeta } from "@solana/web3.js";
import { TOKEN_PROGRAM_ID, getAssociatedTokenAddress } from "@solana/spl-token";
import { store } from "./store";
import { hasReservedPetsMemo } from "./tnjIntentPayment.mjs";

const TOKEN_2022_PROGRAM_ID = new PublicKey("TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb");

const DEFAULT_MAX_PAYMENT_AGE_SECONDS = 60 * 60;
const MAX_CLOCK_SKEW_SECONDS = 120;
const RPC_LOOKUP_DEADLINE_MS = 15_000;
const RPC_LOOKUP_MAX_ATTEMPTS = 5;
const RPC_CALL_TIMEOUT_MS = 5_000;

export interface TnjPaymentVerifyParams {
  signature: string;
  expectedAmountTnj: number;
  expectedSigner: string;
  maxAgeSeconds?: number;
}

export interface TnjTransferVerifyParams extends TnjPaymentVerifyParams {
  expectedRecipient: string;
  mint?: string;
}

export type TnjPaymentVerifyResult =
  | { ok: true; tx: ParsedTransactionWithMeta }
  | { ok: false; error: string; status: number; details?: unknown; retryable?: boolean };

export async function loadTnjParsedTransaction(signature: string, commitment: "confirmed" | "finalized" = "finalized"): Promise<ParsedTransactionWithMeta | null> {
  const rpcUrl = process.env.SOLANA_RPC_PRIVATE?.trim();
  if (!rpcUrl) return null;
  const connection = new Connection(rpcUrl, {
    commitment,
    fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(RPC_CALL_TIMEOUT_MS) }),
  });

  const deadline = Date.now() + RPC_LOOKUP_DEADLINE_MS;
  let tx: ParsedTransactionWithMeta | null = null;

  for (let attempt = 0; attempt < RPC_LOOKUP_MAX_ATTEMPTS; attempt++) {
    if (Date.now() >= deadline) break;

    try {
      tx = await connection.getParsedTransaction(signature, {
        maxSupportedTransactionVersion: 0,
        commitment,
      });
      if (tx) break;
    } catch {
    }

    if (attempt === RPC_LOOKUP_MAX_ATTEMPTS - 1) break;

    const backoffMs = Math.min(1000 * 2 ** attempt, 4000);
    if (Date.now() + backoffMs >= deadline) break;
    await new Promise((res) => setTimeout(res, backoffMs));
  }

  return tx;
}

export async function verifyTnjTransfer(
  params: TnjTransferVerifyParams
): Promise<TnjPaymentVerifyResult> {
  const {
    signature,
    expectedAmountTnj,
    expectedSigner,
    expectedRecipient,
    mint,
    maxAgeSeconds = DEFAULT_MAX_PAYMENT_AGE_SECONDS,
  } = params;

  const tokenMint = mint?.trim() || process.env.TNJ_TOKEN_MINT_ADDRESS?.trim();
  const rpcUrl = process.env.SOLANA_RPC_PRIVATE?.trim();
  const fallbackDecimals = Number.parseInt(process.env.TNJ_DECIMALS || "6", 10);

  if (!expectedRecipient || !tokenMint || !rpcUrl) {
    console.error("[tnjPayment] Missing config:", { expectedRecipient, tokenMint, hasRpcUrl: !!rpcUrl });
    return { ok: false, error: "server_config_error", status: 500 };
  }

  const tx = await loadTnjParsedTransaction(signature, "finalized");

  if (!tx) {
    return {
      ok: false, error: "transaction_not_found", status: 400, retryable: true,
      details: { hint: "Wait 10-15 seconds and retry" },
    };
  }

  if (hasReservedPetsMemo(tx)) return { ok: false, error: "payment_purpose_mismatch", status: 409 };

  if (tx.meta?.err) {
    return { ok: false, error: "transaction_failed", status: 400, details: tx.meta.err };
  }

  if (typeof tx.blockTime !== "number") {
    return {
      ok: false, error: "payment_timestamp_unavailable", status: 400, retryable: true,
      details: { hint: "Wait a few seconds and retry" },
    };
  }

  const ageSeconds = Math.floor(Date.now() / 1000) - tx.blockTime;

  if (ageSeconds > maxAgeSeconds) {
    return {
      ok: false, error: "payment_too_old", status: 400,
      details: { ageSeconds, maxAgeSeconds },
    };
  }

  if (ageSeconds < -MAX_CLOCK_SKEW_SECONDS) {
    return {
      ok: false, error: "payment_timestamp_invalid", status: 400,
      details: { ageSeconds },
    };
  }

  const expectedAmountFallback = BigInt(Math.round(expectedAmountTnj)) * (10n ** BigInt(fallbackDecimals));
  let transferFound = false;

  if (tx.meta?.postTokenBalances) {
    for (const tb of tx.meta.postTokenBalances) {
      const isCorrectMint = tb.mint === tokenMint;
      const isRecipientOwner = tb.owner === expectedRecipient;

      if (isCorrectMint && isRecipientOwner) {
        const decimals = typeof tb.uiTokenAmount?.decimals === "number"
          ? tb.uiTokenAmount.decimals
          : fallbackDecimals;
        const expectedAmount = BigInt(Math.round(expectedAmountTnj)) * (10n ** BigInt(decimals));
        const postAmount = BigInt(tb.uiTokenAmount?.amount || "0");
        const preTB = tx.meta?.preTokenBalances?.find((p: any) =>
          p.mint === tokenMint && p.owner === expectedRecipient
        );
        const preAmount = preTB ? BigInt(preTB.uiTokenAmount?.amount || "0") : 0n;
        const received = postAmount - preAmount;

        if (received >= expectedAmount) {
          transferFound = true;
          break;
        }
      }
    }
  }

  if (!transferFound && tx.meta?.innerInstructions) {
    for (const ix of tx.meta.innerInstructions) {
      for (const inner of ix.instructions) {
        const programId = inner.programId?.toString();

        if (programId === TOKEN_PROGRAM_ID.toString() || programId === TOKEN_2022_PROGRAM_ID.toString()) {
          const parsed = (inner as any).parsed;

          if (parsed?.type === "transfer" && parsed?.info?.amount) {
            const transferAmount = BigInt(parsed.info.amount);
            const transferMint = parsed.info.mint;
            const destination = parsed.info.destination;

            if (transferMint === tokenMint && transferAmount >= expectedAmountFallback) {
              const expectedRecipientATA = await getAssociatedTokenAddress(
                new PublicKey(tokenMint),
                new PublicKey(expectedRecipient),
                undefined,
                programId === TOKEN_2022_PROGRAM_ID.toString() ? TOKEN_2022_PROGRAM_ID : TOKEN_PROGRAM_ID
              );

              if (destination === expectedRecipientATA.toString()) {
                transferFound = true;
                break;
              }
            }
          }
        }
      }
      if (transferFound) break;
    }
  }

  if (!transferFound) {
    return {
      ok: false, error: "transfer_verification_failed", status: 400,
      details: { expected: expectedAmountFallback.toString(), hint: "Send tokens to the recipient's ATA (not wallet directly). Check mint matches." },
    };
  }

  const signer = tx.transaction.message.accountKeys[0]?.pubkey?.toString();
  if (!signer || signer !== expectedSigner) {
    console.warn("[tnjPayment] Wallet mismatch on payment verification");
    return {
      ok: false, error: "wrong_signer", status: 400,
      details: { expected: expectedSigner, got: signer },
    };
  }

  return { ok: true, tx };
}

export async function verifyTnjTransferToTreasury(
  params: TnjPaymentVerifyParams
): Promise<TnjPaymentVerifyResult> {
  const treasuryWallet = process.env.TREASURY_WALLET_ADDRESS?.trim();
  if (!treasuryWallet) {
    console.error("[tnjPayment] Missing env config: TREASURY_WALLET_ADDRESS");
    return { ok: false, error: "server_config_error", status: 500 };
  }
  return verifyTnjTransfer({ ...params, expectedRecipient: treasuryWallet });
}

export type SignatureUse =
  | { kind: "license"; id: string }
  | { kind: "purchase"; id: string; status:string; userId:string; lotId:string }
  | { kind: "faction_promo"; id: string }
  | { kind: "faction_creation"; id: string }
  | { kind: "faction_gate"; id: string }
  | { kind: "trade"; id: string }
  | { kind: "shop"; id: string }
  | { kind: "reserved"; id: string };

export async function findExistingSignatureUse(signature: string): Promise<SignatureUse | null> {
  const [row]=await store.read(q=>q(
    "SELECT r.category,r.source_id,p.user_id,p.status,p.lot_id FROM hub_receipts r LEFT JOIN marketplace_purchases p ON r.category='marketplace_purchases.tx_signature' AND p.tx_signature=r.signature AND p.id::text=r.source_id WHERE r.signature=$1",
    [signature]
  ));
  if(!row)return null;
  const id=row.source_id;
  switch(row.category){
    case "game_licenses.tx_signature":return {kind:"license",id};
    case "marketplace_purchases.tx_signature":return row.user_id?{kind:"purchase",id,userId:row.user_id,lotId:row.lot_id,status:row.status}:{kind:"reserved",id};
    case "factions.promo_code_purchase_tx":return {kind:"faction_promo",id};
    case "factions.creation_tx":return {kind:"faction_creation",id};
    case "faction_gates.purchase_tx":return {kind:"faction_gate",id};
    case "trades.tx_signature":return {kind:"trade",id};
    case "shop_purchases.tx_signature":return {kind:"shop",id};
    default:return {kind:"reserved",id};
  }
}
