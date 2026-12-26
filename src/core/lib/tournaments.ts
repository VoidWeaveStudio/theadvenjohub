export const TOURNAMENT_KINDS = [
    {
        key: "costume",
        labelKey: "g.tournament.kind.costume.label",
        descriptionKey: "g.tournament.kind.costume.description",
        adminLabel: "Best costume (painted at Alfredo)",

        submission: "skin",
        rankBy: "likes",
    },
    {
        key: "build",
        labelKey: "g.tournament.kind.build.label",
        descriptionKey: "g.tournament.kind.build.description",
        adminLabel: "Best build in your own bubble",

        submission: "shot",
        rankBy: "likes",
    },
    {
        key: "xp24h",
        labelKey: "g.tournament.kind.xp24h.label",
        descriptionKey: "g.tournament.kind.xp24h.description",
        adminLabel: "Most XP earned during the window",

        submission: "none",
        rankBy: "xp",
    },
] as const;

export type TournamentKind = (typeof TOURNAMENT_KINDS)[number]["key"];
export type TournamentSubmissionKind = (typeof TOURNAMENT_KINDS)[number]["submission"];

export const TOURNAMENT_KINDS_BY_KEY = new Map(TOURNAMENT_KINDS.map((entry) => [entry.key, entry]));

export function isTournamentKind(value: unknown): value is TournamentKind {
    return typeof value === "string" && TOURNAMENT_KINDS_BY_KEY.has(value as TournamentKind);
}

export function submissionKindOf(kind: string): TournamentSubmissionKind {
    return TOURNAMENT_KINDS_BY_KEY.get(kind as TournamentKind)?.submission ?? "none";
}

export function ranksByLikes(kind: string): boolean {
    return TOURNAMENT_KINDS_BY_KEY.get(kind as TournamentKind)?.rankBy === "likes";
}

export const TOURNAMENT_CURRENCIES = ["TNJ", "SOL", "USDT", "USDC"] as const;
export type TournamentCurrency = (typeof TOURNAMENT_CURRENCIES)[number];

export function isTournamentCurrency(value: unknown): value is TournamentCurrency {
    return typeof value === "string" && (TOURNAMENT_CURRENCIES as readonly string[]).includes(value);
}

export const TOURNAMENT_STATUSES = ["draft", "published", "archived"] as const;
export type TournamentStatus = (typeof TOURNAMENT_STATUSES)[number];

export function isTournamentStatus(value: unknown): value is TournamentStatus {
    return typeof value === "string" && (TOURNAMENT_STATUSES as readonly string[]).includes(value);
}

export type TournamentPhase = "upcoming" | "active" | "ended";

export const TOURNAMENT_LIMITS = {
    title: 80,
    description: 2000,
    rulesText: 2000,
    rewardNote: 240,
    payoutRef: 200,
    xPostUrl: 512,
    maxEntriesCap: 100_000,
    rewardAmountCap: 1_000_000_000,
    listLimit: 12,
    entriesLimit: 200,
} as const;

export function tournamentPhase(startsAt: number, endsAt: number, now = Date.now()): TournamentPhase {
    if (now < startsAt) return "upcoming";
    if (now >= endsAt) return "ended";
    return "active";
}

export function formatRewardAmount(amount: string | number): string {
    const value = typeof amount === "number" ? amount : Number(amount);
    if (!Number.isFinite(value)) return "0";
    if (Number.isInteger(value)) return value.toLocaleString("en-US");
    return value
        .toFixed(6)
        .replace(/0+$/, "")
        .replace(/\.$/, "");
}

export function formatReward(amount: string | number, currency: string): string {
    return `${formatRewardAmount(amount)} ${currency}`;
}

export const X_POST_URL_PREFIX = "https://x.com/";

export function isValidXPostUrl(url: unknown): url is string {
    if (typeof url !== "string") return false;
    const trimmed = url.trim();
    if (!trimmed.startsWith(X_POST_URL_PREFIX)) return false;
    if (trimmed.length <= X_POST_URL_PREFIX.length) return false;
    if (trimmed.length > TOURNAMENT_LIMITS.xPostUrl) return false;
    try {
        const parsed = new URL(trimmed);
        return parsed.protocol === "https:" && parsed.hostname === "x.com";
    } catch {
        return false;
    }
}

export interface TournamentSummary {
    id: string;
    kind: TournamentKind;
    title: string;
    description: string;
    rulesText: string;
    rewardAmount: string;
    rewardCurrency: string;
    rewardNote: string;
    accent: string;
    maxEntries: number;
    startsAt: number;
    endsAt: number;
    phase: TournamentPhase;
    entryCount: number;
    submission: TournamentSubmissionKind;
    winnerEntryId: string | null;

    joined: boolean;
    submitted: boolean;
    myEntryId: string | null;
    myXPostUrl: string | null;
    myLikedEntryId: string | null;
}

export interface TournamentEntryView {
    id: string;
    userId: string;
    wallet: string;
    nickname: string | null;
    skinUrl: string | null;
    shotUrl: string | null;
    xPostUrl: string | null;
    xpGained: number;
    likeCount: number;
    submittedAt: number | null;
    isMe: boolean;
    likedByMe: boolean;
    isWinner: boolean;

    status: string;
}
