import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/core/admin/requireAdmin";
import { verifyCSRF } from "@/core/auth/lib/csrf";
import { verifyRefundTransaction } from "@/core/lib/tnjIntentPayment.mjs";
import { loadTnjParsedTransaction } from "@/core/lib/tnjPayment";
import { recordRefund } from "@/core/lib/checkout.mjs";
import { store } from "@/core/lib/store";
import { z } from "zod";
export async function POST(req:NextRequest){
 const admin=requireAdmin(req);
 if(admin instanceof NextResponse)return admin;
 if(!verifyCSRF(req))return NextResponse.json({error:"csrf_failed"},{status:403});
 const body=z.object({id:z.string().uuid(),signature:z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{80,88}$/)}).safeParse(await req.json().catch(()=>null));
 if(!body.success)return NextResponse.json({error:"invalid_request"},{status:400});
 const {id,signature}=body.data;
 try{
  const [row]=await store.read(q=>q("SELECT * FROM hub_orders WHERE id=$1",[id]));
  if(row?.status==="refunded"&&row.refund_signature===signature)return NextResponse.json({status:"refunded"});
  if(row?.status!=="refund_pending")return NextResponse.json({error:"not_pending"},{status:409});
  const tx=await loadTnjParsedTransaction(signature,"finalized");
  if(!tx||!verifyRefundTransaction(tx,signature,row))return NextResponse.json({error:"refund_not_verified"},{status:409});
  const updated=await store.write(q=>recordRefund(q,id,signature));
  return NextResponse.json({status:updated?.status??"conflict"},{status:updated?200:409});
 }catch{return NextResponse.json({error:"refund_unavailable"},{status:503});}
}
