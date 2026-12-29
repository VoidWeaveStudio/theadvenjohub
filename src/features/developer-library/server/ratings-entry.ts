import type { NextRequest } from "next/server";

type Handler = "getSummaries" | "getReviews" | "putReview" | "getModeration" | "putModeration";

const unavailable = () => Response.json({ error: "ratings_unavailable" }, {
  status: 503,
  headers: { "Cache-Control": "private, no-store, max-age=0", "X-Content-Type-Options": "nosniff", "Vary": "Cookie, Authorization" },
});

export function guardedRatingHandler(handler: Handler) {
  return async (request: NextRequest): Promise<Response> => {
    if (handler === "getModeration" || handler === "putModeration") {
      try {
        const { requireAdmin } = await import("@/core/admin/requireAdmin");
        const admin = requireAdmin(request);
        if (admin instanceof Response) return admin;
      } catch { return unavailable(); }
    }
    if (process.env.DEVELOPER_LIBRARY_RATINGS_ENABLED !== "true") return unavailable();
    try {
      const { libraryRatingHandlers } = await import("./ratings-api");
      return await libraryRatingHandlers[handler](request);
    } catch { return unavailable(); }
  };
}
