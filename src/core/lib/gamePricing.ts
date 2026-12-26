import { TNJ_QUOTE_TOLERANCE, quoteUsdCentsInTnj } from "@/core/lib/tnjPricing";

export const GAME_PRICE_CURRENCIES = ["tnj", "usdt"] as const;
export type GamePriceCurrency = (typeof GAME_PRICE_CURRENCIES)[number];

export function isGamePriceCurrency(value: unknown): value is GamePriceCurrency {
    return typeof value === "string" && (GAME_PRICE_CURRENCIES as readonly string[]).includes(value);
}

export const GAME_PRICE_USD_CENTS_CAP = 100_000_000;

export interface GamePriceRow {
    price: number;
    priceCurrency: string;
    priceUsdCents: number;
}

export interface ResolvedGamePrice {
    currency: GamePriceCurrency;

    payableTnj: number | null;
    priceUsdCents: number;

    dynamic: boolean;
}

export async function resolveGamePrice(game: GamePriceRow): Promise<ResolvedGamePrice> {
    if (game.priceCurrency !== "usdt") {
        return {
            currency: "tnj",
            payableTnj: game.price,
            priceUsdCents: 0,
            dynamic: false,
        };
    }

    const quote = await quoteUsdCentsInTnj(game.priceUsdCents);

    return {
        currency: "usdt",
        payableTnj: quote?.tnjAmount ?? null,
        priceUsdCents: game.priceUsdCents,
        dynamic: true,
    };
}

export function expectedAmountFor(resolved: ResolvedGamePrice): number | null {
    if (resolved.payableTnj === null || resolved.payableTnj <= 0) return null;
    if (!resolved.dynamic) return resolved.payableTnj;
    return Math.max(1, Math.floor(resolved.payableTnj * (1 - TNJ_QUOTE_TOLERANCE)));
}

export function formatUsdCents(cents: number): string {
    return (cents / 100).toFixed(2);
}
