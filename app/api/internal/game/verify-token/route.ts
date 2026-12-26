import {readSession} from "@/core/auth/lib/sessionRegistry";
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { verifyInternalRequest, unauthorizedResponse } from "@/core/lib/internalAuth";
import { db } from "@/core/database";
import { gameLicenses, users } from "@/core/database/schema";
import { eq, and } from "drizzle-orm";
import { getMaintenanceStatus } from "@/core/lib/maintenance";

export async function POST(req: NextRequest) {
    if (!verifyInternalRequest(req)) {
        return unauthorizedResponse();
    }

    try {
        const body = await req.json();
        const { token } = body;

        if (!token || typeof token !== "string") {
            return NextResponse.json(
                { valid: false, error: "missing_token" },
                { status: 400 }
            );
        }

        const gameTokenSecret = process.env.GAME_TOKEN_SECRET || process.env.JWT_SECRET;
        if (!gameTokenSecret) {
            return NextResponse.json(
                { valid: false, error: "server_config_error" },
                { status: 500 }
            );
        }

        const decoded = jwt.verify(token, gameTokenSecret, {
            issuer: "tanjo-game", algorithms:["HS256"],
            audience: "tanjo-game-server",
        }) as {
            sid: string;
            userId: string;
            wallet: string;
            gameId: string;
            gameSlug: string;
            licenseId: string;
        };

        if(!decoded.sid || !decoded.userId)return NextResponse.json({valid:false},{status:401});
        const current=await readSession(decoded.userId,decoded.sid).catch(()=>undefined);
        if(current===undefined)return NextResponse.json({error:"session_unavailable"},{status:503});
        if(!current)return NextResponse.json({valid:false},{status:401});
        const license = await db.query.gameLicenses.findFirst({
            where: and(
                eq(gameLicenses.id, decoded.licenseId),
                eq(gameLicenses.userId, decoded.userId),
                eq(gameLicenses.gameId, decoded.gameId),
                eq(gameLicenses.isActive, true)
            ),
        });

        if (!license) {
            return NextResponse.json({
                valid: false,
                error: "license_invalid",
            });
        }

        if (license.expiresAt && new Date(license.expiresAt) < new Date()) {
            return NextResponse.json({
                valid: false,
                error: "license_expired",
            });
        }

        const user = await db.query.users.findFirst({ where: eq(users.id, decoded.userId) });
        if (!user||user.isBanned||user.wallet!==decoded.wallet) {
            return NextResponse.json({
                valid: false,
                error: "banned",
            });
        }

        const isAdmin = !!process.env.ADMIN_WALLET && decoded.wallet === process.env.ADMIN_WALLET;

        if (!isAdmin) {
            const maintenance = await getMaintenanceStatus();
            if (maintenance.enabled) {
                return NextResponse.json({
                    valid: false,
                    error: "maintenance",
                });
            }
        }

        return NextResponse.json({
            valid: true,
            userId: decoded.userId,
            wallet: decoded.wallet,
            gameId: decoded.gameId,
            gameSlug: decoded.gameSlug,
            mutedUntil: user?.mutedUntil ?? null,
            isAdmin,
        });

    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            return NextResponse.json({
                valid: false,
                error: "token_expired",
            });
        }
        if (error instanceof jwt.JsonWebTokenError) {
            return NextResponse.json({
                valid: false,
                error: "invalid_token",
            });
        }
        console.error("[internal/verify-token] Error:", error);
        return NextResponse.json(
            { valid: false, error: "verification_failed" },
            { status: 500 }
        );
    }
}
