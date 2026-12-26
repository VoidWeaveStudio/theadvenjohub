import { randomUUID } from 'node:crypto';
import { GameError } from './protocol.mjs';

const corePattern=/^core:(fire|water|earth|air|light|shadow|lightning|arcane):([0-3])$/;
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const range=(v,lo,hi)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi;
const fail=(code,status=409)=>{throw new GameError(code,status);};
const itemRef=item=>item==='xp_core'?['xpCores']:typeof item==='string'?corePattern.exec(item)?.slice(1):null;
const requireId=v=>{if(typeof v!=='string'||!uuid.test(v))fail('invalid_request',400);return v.toLowerCase();};
function shiftItem(inv,item,delta){
 const ref=itemRef(item);
 if(!ref||!range(delta,-100,100)||delta===0)fail('invalid_request',400);
 if(!inv||typeof inv!=='object')fail('state_invalid',503);
 let slot=inv,key=ref[0];
 if(ref.length===2){
  if(!inv.cores||typeof inv.cores!=='object'||Array.isArray(inv.cores))fail('state_invalid',503);
  let tiers=inv.cores[ref[0]];
  if(tiers===undefined)tiers=[0,0,0,0];
  if(!Array.isArray(tiers)||tiers.length!==4||!tiers.every(n=>range(n,0,1000000)))fail('state_invalid',503);
  slot=tiers;key=Number(ref[1]);
 }
 const current=slot[key];
 if(!range(current,0,1000000))fail('state_invalid',503);
 if(current+delta<0)fail('insufficient_items');
 if(current+delta>1000000)fail('inventory_full');
 slot[key]=current+delta;
 if(ref.length===2)inv.cores[ref[0]]=slot;
}
export async function marketState(q,userId){
 const rows=await q(`SELECT id,item,qty,price,mine,created_at FROM (
 (SELECT id,item,qty,price,true AS mine,created_at FROM tanjo_rpg_market WHERE seller_id=$1::uuid AND status='open' ORDER BY created_at DESC,id ASC LIMIT 20)
 UNION ALL
 (SELECT id,item,qty,price,false AS mine,created_at FROM tanjo_rpg_market WHERE seller_id<>$1::uuid AND status='open' ORDER BY created_at DESC,id ASC LIMIT 100)
 ) visibles ORDER BY mine DESC,created_at DESC,id ASC LIMIT 100`,[userId]);
 return rows.map(x=>({id:x.id,item:x.item,qty:x.qty,price:x.price,mine:x.mine,createdAt:new Date(x.created_at).getTime()}));
}
export async function marketAction(q,userId,state,action,now){
 if(!action||!range(now,0,8640000000000000))fail('invalid_request',400);
 const at=new Date(now).toISOString(),inv=state.inventory;
 if(action.type==='list'){
  const {item,qty,price}=action;
  if(!itemRef(item)||!range(qty,1,100)||!range(price,1,1000000))fail('invalid_request',400);
  const [{n}]=await q("SELECT count(*)::integer AS n FROM tanjo_rpg_market WHERE seller_id=$1::uuid AND status='open'",[userId]);
  if(n>=20)fail('market_full');
  shiftItem(inv,item,-qty);
  const id=randomUUID();
  await q("INSERT INTO tanjo_rpg_market(id,seller_id,item,qty,price,created_at) VALUES($1::uuid,$2::uuid,$3,$4,$5,$6::timestamptz)",[id,userId,item,qty,price,at]);
  return {kind:'listed',listingId:id};
 }
 if(action.type!=='cancel'&&action.type!=='buy')fail('invalid_request',400);
 const id=requireId(action.listingId);
 const [lot]=await q("SELECT seller_id,item,qty,price FROM tanjo_rpg_market WHERE id=$1::uuid AND status='open' FOR UPDATE",[id]);
 if(!lot)fail('listing_unavailable');
 if(action.type==='cancel'){
  if(lot.seller_id!==userId)fail('not_found',404);
  shiftItem(inv,lot.item,lot.qty);
  const result=await q("UPDATE tanjo_rpg_market SET status='cancelled',settled_at=$3::timestamptz WHERE id=$1::uuid AND seller_id=$2::uuid AND status='open' RETURNING id",[id,userId,at]);
  if(result.length!==1)fail('listing_unavailable');
  return {kind:'cancelled',listingId:id};
 }
 if(lot.seller_id===userId)fail('self_trade');
 if(!inv||!range(inv.shards,0,1000000000))fail('state_invalid',503);
 if(inv.shards<lot.price)fail('insufficient_shards');
 shiftItem(inv,lot.item,lot.qty);
 inv.shards-=lot.price;
 const result=await q("UPDATE tanjo_rpg_market SET status='sold',buyer_id=$2::uuid,settled_at=$3::timestamptz WHERE id=$1::uuid AND status='open' RETURNING id",[id,userId,at]);
 if(result.length!==1)fail('listing_unavailable');
 await q("INSERT INTO tanjo_rpg_mail(id,user_id,event_key,kind,payload,created_at) VALUES($1::uuid,$2::uuid,$3,'market_sale',$4::text::jsonb,$5::timestamptz)",[randomUUID(),lot.seller_id,'sale:'+id,JSON.stringify({shards:lot.price,item:lot.item,qty:lot.qty}),at]);
 return {kind:'purchased',listingId:id};
}
