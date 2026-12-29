import { requireAdmin } from "@/core/admin/requireAdmin";
import { database } from "@/features/tanjo-pets/server/database.mjs";
import { createBtvAdminHandler } from "@/features/admin/server/btv-admin.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = createBtvAdminHandler({ requireAdmin, database });
