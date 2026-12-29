import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/core/admin/requireAdmin";

import { getVeilAdminProvider } from "@/features/admin/server/veil-admin-provider";
import { projectReport } from "@/features/admin/server/veil-admin-projection.mjs";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const json=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow","Vary":"Cookie, Authorization, Origin"}});
const privateRead=(req:NextRequest)=>{const origin=req.headers.get("origin"),site=req.headers.get("sec-fetch-site");return (!origin||origin===req.nextUrl.origin)&&(!site||site==="same-origin"||site==="none");};
const idOk=(id:unknown):id is string=>typeof id==="string"&&(/^(?:player_[a-f0-9]{64}|[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/i).test(id);
export async function GET(req:NextRequest){
 const admin=requireAdmin(req);if(admin instanceof NextResponse)return json({error:"unauthorized"},401); if(!privateRead(req))return json({error:"invalid_origin"},403);
 const p=req.nextUrl.searchParams;
 if(p.get("game")!=="beyond-the-veil")return json({error:"invalid_game"},400);
 if(p.has("playerId")&&!idOk(p.get("playerId")))return json({error:"invalid_player"},400);
 const provider=getVeilAdminProvider();if(!provider)return json({error:"analytics_not_connected"},503);
 try{const data=projectReport(await provider.read(),{playerId:p.get("playerId")??undefined,q:p.get("q")??"",online:p.get("online")??"all",limit:p.get("limit"),offset:p.get("offset")});return json(data);}
 catch(e){const reason=e instanceof Error?e.message:"";return json({error:reason==="not_found"?"not_found":"statistics_unavailable"},reason==="not_found"?404:503);}
}
export async function PATCH(req:NextRequest){
 const admin=requireAdmin(req);if(admin instanceof NextResponse)return json({error:"unauthorized"},401); if(!privateRead(req))return json({error:"invalid_origin"},403);
 const provider=getVeilAdminProvider();if(!provider?.adjust)return json({error:"mutation_provider_not_connected"},503);
 if(req.headers.get("origin")!==req.nextUrl.origin)return json({error:"invalid_origin"},403);
 if(!req.headers.get("content-type")?.startsWith("application/json"))return json({error:"invalid_content_type"},415);
 let body:Record<string,unknown>;try{body=await req.json();}catch{return json({error:"invalid_body"},400);}
 if(!body||body.game!=="beyond-the-veil"||!idOk(body.playerId)||typeof body.reason!=="string"||body.reason.trim().length<8||body.reason.length>300||body.confirmed!==true||typeof body.operationId!=="string"||!/^[0-9a-f-]{36}$/i.test(body.operationId)||!Number.isInteger(body.expectedRevision))return json({error:"invalid_action"},400);
 const allowed=["suspend","restore","grant_energy","grant_points","grant_companion","revoke_companion","restore_companion","adjust_bond","reset_progress","restore_progress"];
 if(typeof body.action!=="string"||!allowed.includes(body.action))return json({error:"invalid_action"},400);
 const { verifyAdminAction }=await import("@/core/admin/verifyAdminAction");
 const sig=await verifyAdminAction(req,body,"game_admin_adjustment",`game:${body.game}:player:${body.playerId}`);if(sig)return sig;
 try{return json(await provider.adjust(body,admin.userId));}catch{return json({error:"adjustment_failed"},409);}
}


