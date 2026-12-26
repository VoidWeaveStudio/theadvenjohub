export function publicOrder(row) {
 const status=row.status==='quoted' && Number(row.expires_ms)<Date.now()?'expired':row.status;
 return {id:row.id,type:row.kind,target:row.target,price:Number(row.price),amountAtomic:String(row.amount_atomic),
  receivedAtomic:row.received_atomic,feeLamports:row.fee_lamports,signature:row.signature,refundSignature:row.refund_signature,
  issuedAt:Number(row.issued_ms),expiresAt:Number(row.expires_ms),status,delivery:row.delivered_id};
}
export function quoteOf(row){
 return {...publicOrder(row),payer:row.payer,mint:row.mint,recipient:row.recipient,decimals:row.decimals,memo:'HUB:'+row.id};
}
export async function createOrder(q,user,kind,target,price,cents,config){
 const {mint,recipient,decimals}=config;
 const amount=BigInt(price)*10n**BigInt(decimals);
 if(amount<=0n||amount>18446744073709551615n)throw new Error('invalid_amount');
 const [owner]=await q('SELECT id FROM users WHERE id=$1 AND wallet=$2 AND is_banned IS NOT TRUE FOR UPDATE',[user.userId,user.wallet]);
 if(!owner)return null;
 const key=[owner.id,kind,target],now=Date.now();
 await q("UPDATE hub_orders SET status='expired',updated_at=now() WHERE user_id=$1 AND kind=$2 AND target=$3 AND status='quoted' AND expires_ms<$4",[...key,now]);
 const [prior]=await q("SELECT * FROM hub_orders WHERE user_id=$1 AND kind=$2 AND target=$3 AND status IN ('quoted','submitted','refund_pending') ORDER BY issued_ms DESC LIMIT 1",key);
 if(prior)return {pending:publicOrder(prior)};
 if(kind==='game'){
  const [game]=await q("SELECT id FROM games WHERE id=$1 AND is_active AND NOT EXISTS(SELECT 1 FROM game_licenses WHERE user_id=$2 AND game_id=$1 AND is_active)",[target,owner.id]);
  if(!game)return null;
 }else{
  const [lot]=await q("SELECT id FROM marketplace_lots WHERE id=$1 AND price=$2 AND status='available'",[target,price]);
  if(!lot)return null;
 }
 const [row]=await q("INSERT INTO hub_orders(user_id,kind,target,payer,price,usd_cents,amount_atomic,mint,recipient,decimals,issued_ms,expires_ms) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *",
 [...key,user.wallet,price,cents??null,String(amount),mint,recipient,decimals,now,now+180000]);
 return {order:quoteOf(row)};
}
export async function attachOrder(q,user,id,signature){
 const [row]=await q("SELECT * FROM hub_orders WHERE id=$1 AND user_id=$2 AND payer=$3 FOR UPDATE",[id,user.userId,user.wallet]);
 if(!row||row.signature&&row.signature!==signature)return null;
 if(row.status!=='quoted')return row;
 const [next]=await q("UPDATE hub_orders SET signature=$2,status='submitted',updated_at=now() WHERE id=$1 RETURNING *",[id,signature]);
 return next;
}
export async function settleOrder(q,id,receipt){
 const [row]=await q('SELECT * FROM hub_orders WHERE id=$1 FOR UPDATE',[id]);
 if(!row||row.signature&&row.signature!==receipt.signature||String(row.amount_atomic)!==receipt.amountAtomic)throw new Error('order_mismatch');
 if(row.received_atomic!=null)return row;
 const {user_id:user,kind,target,payer,price}=row;
 const [active]=await q('SELECT id FROM users WHERE id=$1 AND wallet=$2 AND is_banned IS NOT TRUE FOR UPDATE',[user,payer]);
 const eligible=!!active&&!receipt.late;
 const args=[user,target,payer,receipt.signature,price];
 let status='refund_pending',delivery=null;
 if(kind==='item'){
  const [claimed]=eligible?await q("UPDATE marketplace_lots SET status='sold',updated_at=now() WHERE id=$1 AND status='available' AND price=$2 RETURNING id",[target,price]):[];
  if(claimed)status='confirmed';
  const [purchase]=await q("INSERT INTO marketplace_purchases(user_id,lot_id,wallet,tx_signature,amount,status) VALUES($1,$2,$3,$4,$5,$6) RETURNING id",[...args,status]);
  delivery=purchase.id;
 }else{
  const [license]=eligible?await q("INSERT INTO game_licenses(user_id,game_id,wallet,tx_signature,price,is_active) SELECT $1,id,$3,$4,$5,true FROM games WHERE id=$2 AND is_active ON CONFLICT DO NOTHING RETURNING id",args):[];
  if(license){delivery=license.id;status='confirmed';}
  else await q("INSERT INTO hub_receipts(signature,category,source_id) VALUES($1,'game_refund',$2)",[receipt.signature,id]);
 }
 const [result]=await q("UPDATE hub_orders SET status=$2,signature=$3,received_atomic=$4,block_time=$5,fee_lamports=$6,delivered_id=$7,updated_at=now() WHERE id=$1 RETURNING *",
 [id,status,receipt.signature,receipt.amountAtomic,receipt.blockTime,receipt.fee,delivery]);
 return result;
}
export async function recordRefund(q,id,signature){
 const [row]=await q("UPDATE hub_orders SET status='refunded',refund_signature=$2,updated_at=now() WHERE id=$1 AND status='refund_pending' RETURNING *",[id,signature]);
 if(row?.kind==='item'){
  const [item]=await q("UPDATE marketplace_purchases SET status='refunded' WHERE id=$1 AND status='refund_pending' RETURNING id",[row.delivered_id]);
  if(!item)throw new Error('refund_mismatch');
 }
 return row;
}
