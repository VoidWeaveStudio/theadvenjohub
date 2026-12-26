import type { NextRequest } from "next/server";
import { game } from "@/features/tanjo-pets/server/service.mjs";
import { guard, getMailPage, readJson, response, failure } from "@/features/tanjo-pets/server/guard.mjs";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const legacyEnabled=()=>process.env.TANJO_PETS_LEGACY_ENABLED==='1';
export async function GET(req:NextRequest){try{if(!legacyEnabled())return response({error:"unavailable"},503);const user=await guard(req,"read");return response(await game.state(user,getMailPage(req)));}catch(e){return failure(e);}}
export async function POST(req:NextRequest){try{if(!legacyEnabled())return response({error:"unavailable"},503);const user=await guard(req,"action");return response(await game.mutate(user,await readJson(req),getMailPage(req)));}catch(e){return failure(e);}}
