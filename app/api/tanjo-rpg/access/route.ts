import type { NextRequest } from 'next/server';
import { readJson,response,failure } from '@/features/tanjo-pets/server/guard.mjs';
import { getBetaConfig,checkUnlockOrigin,rateLimitUnlock,passwordMatches,issueBetaToken,betaCookie } from '@/features/tanjo-rpg/server/beta-access.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function POST(req:NextRequest){
 try{
  const config=getBetaConfig();if(!config)return response({error:'unavailable'},503);
  checkUnlockOrigin(req);
  const body=await readJson(req,512);
  if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).length!==1||typeof body.password!=='string'||body.password.length<1||body.password.length>128)return response({error:'invalid_request'},400);
  await rateLimitUnlock(req,config);
  if(!passwordMatches(body.password,config))return response({error:'wrong_password'},403);
  const res=response({ok:true});res.headers.append('Set-Cookie',betaCookie(issueBetaToken(config),config));return res;
 }catch(e){const res=failure(e);if(res.status===429)res.headers.set("Retry-After","300");return res;}
}
