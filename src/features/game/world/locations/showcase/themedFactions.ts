import type { ShowcaseId } from "./config";

export const THEMED_FACTION_LOCATIONS: Record<string, ShowcaseId> = {
    "9731dc93-b97a-4a94-b458-b9254873b255": "show-war",
};

export function themedShowcaseLocationFor(factionId: string): ShowcaseId | null {
    return THEMED_FACTION_LOCATIONS[factionId] ?? null;
}
