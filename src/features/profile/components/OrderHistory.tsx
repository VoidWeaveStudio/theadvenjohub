"use client";
import {useState} from "react";
import {useLanguage} from "@/core/i18n/LanguageContext";
import {sessionFetch} from "@/core/api/session";
import {listPendingPayments} from "@/core/blockchain/pendingPayment";
import {useWallet} from "@solana/wallet-adapter-react";

type Order={id:string,status:string,signature?:string,refundSignature?:string,issuedAt:number,expiresAt:number,price:number,type:string,target:string,feeLamports?:string};
export default function OrderHistory({wallet}:{wallet:string}){
 const {language}=useLanguage(),ru=language==="ru";
 const {publicKey}=useWallet();
 const [page,setPage]=useState(0), [more,setMore]=useState(false);
 const [rows,setRows]=useState<Order[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const labels:Record<string,string>=ru?{quoted:"Ожидает оплаты",expired:"Срок цены истёк",submitted:"Проверяется",confirmed:"Выдано",refund_pending:"Ожидает возврата",refunded:"Возвращено",failed:"Перевод не прошёл"}:{quoted:"Awaiting payment",expired:"Quote expired",submitted:"Verifying",confirmed:"Delivered",refund_pending:"Refund pending",refunded:"Refunded",failed:"Transfer failed"};
 async function load(next:number,order?:Order){
  setBusy(true);setError("");
  try{
   let failed=false;
   if(order){
    const local=listPendingPayments().find(p=>p.orderId===order.id&&p.key.startsWith(["solana",process.env.NEXT_PUBLIC_TNJ_TOKEN_MINT_ADDRESS,wallet,""].join(":")));
    const signature=order.signature||local?.signature||window.prompt(ru?"Подпись перевода из истории кошелька":"Transaction signature from wallet history")?.trim();
    if(!signature)return;
    const check=await sessionFetch("/api/purchase/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({orderId:order.id,signature})});
    failed=!check.ok;
   }
   const res=await sessionFetch("/api/purchase/verify?offset="+next*20,{cache:"no-store"});
   if(!res.ok)throw Error();
   const data=await res.json();setRows(data.orders);setMore(data.more);setPage(next);
   if(failed)throw Error();
  }catch{setError(ru?"Не удалось подтвердить статус. Не платите повторно. Передайте поддержке номер заказа и подпись перевода.":"Unable to verify. Do not pay again. Share the order ID and transaction signature with support.");}
  finally{setBusy(false);}
 }
 if(publicKey&&publicKey.toBase58()!==wallet)return null;
 return <details className="card p-4 mb-6" onToggle={e=>{if(e.currentTarget.open)void load(0);}}>
  <summary className="cursor-pointer font-semibold">{ru?"Покупки игр и предметов":"Game and item orders"}</summary>
  {error&&<p role="alert" className="text-red-400">{error}</p>}
  {busy?<p>…</p>:rows.length===0?<p>{ru?"Новых заказов нет":"No new orders"}</p>:rows.map(r=><article className="my-3 border-t border-border pt-3 break-all text-sm" key={r.id}>
   <b>{labels[r.status]} · {r.price} TNJ</b> · {new Date(r.issuedAt).toLocaleString()}
   <p>{ru?"Заказ":"Order"} {r.id} · {r.type} {r.target}</p>
   {r.status==="quoted"&&<p>{ru?"Цена до ":"Quote until "}{new Date(r.expiresAt).toLocaleTimeString()}</p>}
   {r.signature&&<p>TX {r.signature} {r.feeLamports!=null&&" · "+r.feeLamports+" lamports"}</p>}
   {r.refundSignature&&<p>{ru?"Возврат":"Refund"} {r.refundSignature}</p>}
   {["quoted","submitted","expired"].includes(r.status)&&<button className="btn-secondary mt-2" disabled={busy} onClick={()=>load(page,r)}>{ru?"Проверить перевод":"Check transfer"}</button>}
  </article>)}
  {page>0&&<button disabled={busy} onClick={()=>load(page-1)}>←</button>}
  {more&&<button disabled={busy} onClick={()=>load(page+1)}>→</button>}
 </details>;
}
