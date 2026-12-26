import { requireAdmin } from "@/core/admin/requireAdmin";
import { database } from "@/features/tanjo-pets/server/database.mjs";
import { createSummonersAdminHandler } from "@/features/admin/server/summoners-admin.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = createSummonersAdminHandler({ requireAdmin, database });
