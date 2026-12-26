import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth, verifyCSRF } from "@/core/auth/lib/auth";
import { checkRateLimit } from "@/core/lib/rateLimit";
import { loadTnjParsedTransaction } from "@/core/lib/tnjPayment";
import { verifyCheckoutTransaction } from "@/core/lib/tnjIntentPayment.mjs";
import { attachOrder, publicOrder, settleOrder } from "@/core/lib/checkout.mjs";
import { store } from "@/core/lib/store";

const requestSchema=z.object({orderId:z.string().uuid(),signature:z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{80,88}$/)});
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"no-store, private"}});
function result(row:Record<string,any>){
 const order=publicOrder(row);
 return reply({order,success:order.status==="confirmed",type:order.type,id:order.delivery,error:order.status==="confirmed"?undefined:order.status});
}
export async function GET(req:NextRequest){
 const auth=await requireAuth(req);
 if(auth instanceof NextResponse)return auth;
 const {userId,wallet}=auth.user;
 const params=req.nextUrl.searchParams;
 const offset=Math.max(0,Math.min(100000,Number.parseInt(params.get("offset")||"0",10)||0));
 try{
  const rows=await store.read(q=>q("SELECT * FROM hub_orders WHERE user_id=$1 AND payer=$2 ORDER BY issued_ms DESC,id LIMIT 21 OFFSET $3",[userId,wallet,offset]));
  return reply({orders:rows.slice(0,20).map(publicOrder),more:rows.length>20});
 }catch{return reply({error:"orders_unavailable"},503);}
}
async function check(req:NextRequest,submitOnly:boolean){
 const auth=await requireAuth(req);
 if(auth instanceof NextResponse)return auth;
 if(!verifyCSRF(req))return reply({error:"csrf_failed"},403);
 const {user}=auth;
 try{
  const limit=await checkRateLimit(user.userId,{prefix:"api:order",maxAttempts:40,windowMs:60000});
  if(!limit.allowed)return reply({error:"too_many_attempts"},429);
  const data=requestSchema.safeParse(await req.json().catch(()=>null));
  if(!data.success)return reply({error:"order_required"},400);
  const {orderId,signature}=data.data;
  const row=submitOnly?await store.write(q=>attachOrder(q,user,orderId,signature)):await store.read(async q=>(await q("SELECT * FROM hub_orders WHERE id=$1 AND user_id=$2 AND payer=$3",[orderId,user.userId,user.wallet]))[0]);
  if(!row||row.signature&&row.signature!==signature)return reply({error:"order_mismatch"},409);
  if(row.received_atomic!=null||submitOnly)return result(row);
  const tx=await loadTnjParsedTransaction(signature,"finalized");
  if(!tx)return reply({error:"awaiting_finality",retryable:true},503);
  const receipt=verifyCheckoutTransaction(tx,signature,row);
  if(!receipt){
   if(row.status==="submitted" && tx.meta?.err && tx.transaction.signatures[0]===signature){
    await store.write(q=>q("UPDATE hub_orders SET status='failed',updated_at=now() WHERE id=$1 AND status='submitted' AND signature=$2",[orderId,signature]));
    return reply({error:"transfer_failed",terminal:true},422);
   }
   return reply({error:"receipt_requires_review"},409);
  }
  return result(await store.write(q=>settleOrder(q,orderId,receipt)));
 }catch{return reply({error:"verification_pending",retryable:true},503);}
}
export const POST=(req:NextRequest)=>check(req,false);
export const PATCH=(req:NextRequest)=>check(req,true);
