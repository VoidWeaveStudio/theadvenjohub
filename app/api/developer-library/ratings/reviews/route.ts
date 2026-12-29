import { guardedRatingHandler } from "@/features/developer-library/server/ratings-entry";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = guardedRatingHandler("getReviews");
export const PUT = guardedRatingHandler("putReview");
