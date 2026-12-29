import { guardedRatingHandler } from "@/features/developer-library/server/ratings-entry";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = guardedRatingHandler("getModeration");
export const PUT = guardedRatingHandler("putModeration");
