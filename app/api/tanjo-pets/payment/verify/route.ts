import type { NextRequest } from "next/server";
import { game } from "@/features/tanjo-pets/server/service.mjs";
import { guard, readJson, response, failure } from "@/features/tanjo-pets/server/guard.mjs";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const legacyEnabled=()=>process.env.TANJO_PETS_LEGACY_ENABLED==='1';
export async function POST(req:NextRequest){try{if(!legacyEnabled())return response({error:"unavailable"},503);const user=await guard(req,"verify");if(req.nextUrl.search) return response({error:"invalid_request"},400);return response(await game.verifyPayment(user,await readJson(req)));}catch(e){return failure(e);}}
