import { NextRequest, NextResponse } from "next/server";
import { readSession, SessionUnavailable } from "./sessionRegistry";
import jwt from "jsonwebtoken";

export { verifyCSRF } from "./csrf";

export interface AuthResult {
  user: { userId: string; wallet: string; sid: string };
}

export async function requireAuth(
  req: NextRequest
): Promise<AuthResult | NextResponse> {
  const authHeader = req.headers.get("authorization");
  let token: string | undefined;

  if (authHeader?.startsWith("Bearer ")) {
    token = authHeader.slice(7);
  }

  if (!token) {
    token = req.cookies.get("token")?.value;
  }

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
  }

  try {
    const decoded = jwt.verify(token, jwtSecret, {
      issuer: "tanjo-store",
      audience: "tanjo-users", algorithms: ["HS256"]
    }) as { userId: string; wallet: string; sid: string; type?: string };

    if (decoded.type !== "access" || !decoded.userId || !decoded.wallet || !decoded.sid || !await readSession(decoded.userId, decoded.sid)) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    return { user: decoded };
  } catch (e) {
    if (e instanceof SessionUnavailable) return NextResponse.json({error:"session_unavailable"},{status:503});
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }
}
