import { NextRequest, NextResponse } from "next/server";
import { handlePngUpload } from "@/core/lib/blobUpload";

export async function POST(req: NextRequest): Promise<NextResponse> {
    return handlePngUpload(req, { folder: "tournament-shots", maxAttempts: 6, keepPerUser: 12 });
}
