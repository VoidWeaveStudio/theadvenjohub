import {NextRequest,NextResponse} from "next/server";
import {requireAuth} from "@/core/auth/lib/auth";
import {requireAdmin} from "@/core/admin/requireAdmin";
import {verifyAdminAction} from "@/core/admin/verifyAdminAction";
import {checkRateLimit,getClientIp} from "@/core/lib/rateLimit";
import {catalog,repositoryCatalog} from "../catalog";
import {createRatingHandlers} from "./ratings-core";
import {ratingStore} from "./ratings-store";

const records=[...catalog.items.map(item=>({id:"three:"+item.id,status:item.audit.status})),
  ...repositoryCatalog.map(item=>({id:"repo:"+item.definition.slug,status:item.meta.status}))];
const known=new Set(records.map(item=>item.id));
const approved=new Set(records.filter(item=>item.status==="static-reviewed").map(item=>item.id));
if(known.size!==records.length)throw Error("Duplicate library rating identity");

export const libraryRatingHandlers=createRatingHandlers({
  catalog:{known,approved},store:ratingStore,
  async identity(req){
    const result=await requireAuth(req as NextRequest);
    if(result instanceof NextResponse){if(result.status>=500)throw Error("session_unavailable");return null;}
    return {userId:result.user.userId,wallet:result.user.wallet};
  },
  async admin(req){
    const result=requireAdmin(req as NextRequest);
    return result instanceof NextResponse?null:{userId:result.userId};
  },
  async verifyAdminAction(req,body,id){return verifyAdminAction(req as NextRequest,body,"developer_library_review_moderate",id);},
  rateLimit(key,maxAttempts,windowMs){return checkRateLimit(key,{maxAttempts,windowMs,prefix:"api:developer-library:ratings"});},
  clientIp:getClientIp,
  trustedOrigin:process.env.NODE_ENV==="production"?"https://theadvenjo.online":process.env.NEXT_PUBLIC_SITE_URL||undefined
});
