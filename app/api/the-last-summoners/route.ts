import type { NextRequest } from 'next/server';
import { rpg } from '@/features/tanjo-rpg/server/service.mjs';
import { resolveGameRequest } from '@/features/tanjo-rpg/server/guest-guard.mjs';
import { readJson,response,failure } from '@/features/tanjo-pets/server/guard.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const enabled=()=>process.env.LAST_SUMMONERS_ENABLED==='1';
function withIdentity(data:object,context:Awaited<ReturnType<typeof resolveGameRequest>>){const res=response({...data,identity:context.profile});for(const cookie of context.cookies)res.headers.append('Set-Cookie',cookie);return res;}
export async function GET(req:NextRequest){try{if(!enabled())return response({error:'unavailable'},503);if(new URL(req.url).search)return response({error:'invalid_request'},400);const context=await resolveGameRequest(req);return withIdentity(await rpg.state(context.identity),context);}catch(e){return failure(e);}}
export async function POST(req:NextRequest){try{if(!enabled())return response({error:'unavailable'},503);if(new URL(req.url).search)return response({error:'invalid_request'},400);const context=await resolveGameRequest(req,true);return withIdentity(await rpg.mutate(context.identity,await readJson(req)),context);}catch(e){return failure(e);}}
