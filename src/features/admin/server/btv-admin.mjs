const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const wallet=/^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
class BadQuery extends Error{}
const assert=v=>{if(!v)throw new BadQuery('invalid_query');};
const integer=(v,min,max,fallback)=>{if(v===null)return fallback;assert(/^(0|[1-9][0-9]*)$/.test(v)&&Number.isSafeInteger(Number(v))&&Number(v)>=min&&Number(v)<=max);return Number(v);};
export function parseBtvAdminQuery(params){
 const keys=[...params.keys()];assert(new Set(keys).size===keys.length&&keys.every(k=>['id','q','limit','offset','eventOffset','paymentOffset'].includes(k)));
 const id=params.get('id');if(id!==null){assert(uuid.test(id)&&keys.every(k=>['id','eventOffset','paymentOffset'].includes(k)));return {id,eventOffset:integer(params.get('eventOffset'),0,10000,0),paymentOffset:integer(params.get('paymentOffset'),0,10000,0)};}
 assert(!params.has('eventOffset')&&!params.has('paymentOffset'));
 const q=params.get('q')??'';assert(q===''||uuid.test(q)||wallet.test(q));return {q,limit:integer(params.get('limit'),1,50,25),offset:integer(params.get('offset'),0,10000,0)};
}
const uint=(x,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(Number(x))&&Number(x)>=0&&Number(x)<=max?Number(x):0;
const string=(x,max=100)=>typeof x==='string'?x.slice(0,max):null;
const id=x=>typeof x==='string'&&uuid.test(x)?x:null;
const iso=x=>{if(x===null||x===undefined)return null;const d=new Date(x);return Number.isFinite(d.getTime())?d.toISOString():null;};
const at=x=>x!==null&&x!==undefined&&Number.isSafeInteger(Number(x))?iso(Number(x)):null;
const array=(x,max)=>Array.isArray(x)?x.slice(0,max):[];
const asJson=x=>typeof x==='string'?JSON.parse(x):x;
const accountColumns="a.id,a.version,a.snapshot,a.created_at,a.updated_at,l.site_user_id,l.linked_at,u.wallet,u.is_banned";
const joins="FROM btv_accounts a LEFT JOIN btv_wallet_links l ON l.account_id=a.id LEFT JOIN users u ON u.id=l.site_user_id";
const activity=(s,now)=>s&&typeof s==='object'?{id:id(s.id),kind:string(s.kind,64),startedAt:at(s.startedAt),endsAt:at(s.endsAt),hours:typeof s.hours==='number'&&Number.isFinite(s.hours)?s.hours:null,boosted:s.boosted===true,pendingSettlement:Number(s.endsAt)<=now}:null;
function account(row,now){
 const s=asJson(row.snapshot)??{},pets=array(s.pets,25),issues=[];
 if(!Array.isArray(s.pets)||s.pets.length>25)issues.push('Collection shape or size outside expected limits');
 const ids=new Set(),species=new Set();
 const collection=pets.map(p=>{
  const ps=p?.state??{},sync=ps.syncBP,pid=id(p?.id),name=string(p?.species,64);
  if(!pid||ids.has(pid))issues.push('Missing or duplicate companion id');ids.add(pid);
  if(!name||species.has(name))issues.push('Missing or duplicate companion species');species.add(name);
  if(!Number.isSafeInteger(sync)||sync<0||sync>10000)issues.push('Synchronization outside expected limits');
  if(ps.archived===true&&sync!==10000)issues.push('Archived companion has incomplete synchronization');
  return {id:pid,species:name,world:string(p?.world,80),acquiredAt:at(p?.acquiredAt),syncBP:uint(sync,10000),archived:ps.archived===true,activity:activity(ps.activity,now),shards:uint(ps.shards),completed:uint(ps.completed),reviewStatus:string(ps.nft?.status,40)};
 });
 if(s.activePetId&&!ids.has(s.activePetId))issues.push('Active companion reference not present in collection');
 if(!Number.isSafeInteger(s.energy)||s.energy<0||!Number.isSafeInteger(s.summonPoints)||s.summonPoints<0||s.summonPoints>4||!Number.isSafeInteger(s.freeAttempts)||s.freeAttempts<0)issues.push('Account counters outside expected limits');
 return {id:row.id,kind:row.site_user_id?'wallet':'guest',wallet:row.wallet??null,siteUserId:row.site_user_id??null,banned:row.is_banned??null,linkedAt:iso(row.linked_at),createdAt:iso(row.created_at),updatedAt:iso(row.updated_at),version:uint(row.version),revision:uint(s.revision),activePetId:id(s.activePetId),energy:uint(s.energy),summonPoints:uint(s.summonPoints),freeAttempts:uint(s.freeAttempts),collection,issues:[...new Set(issues)]};
}
const detailKeys=['kind','mission','species','pet','storyId','syncGainBP','fromSyncBP','toSyncBP','syncBP','energy','pointsAwarded','freeAwarded','status','action','source','mode'];
function eventRow(e){
 const d=asJson(e.filtered_data)??{},details=Object.fromEntries(detailKeys.flatMap(k=>{const v=d[k];return typeof v==='string'?[[k,v.slice(0,100)]]:typeof v==='number'&&Number.isFinite(v)?[[k,v]]:typeof v==='boolean'?[[k,v]]:[];}));
 return {id:e.id,petId:e.pet_id,kind:string(e.kind,64),at:at(e.occurred_ms),details};
}
const eventProjection="jsonb_build_object("+detailKeys.flatMap(k=>["'"+k+"'","data->'"+k+"'"]).join(",")+") AS filtered_data";
const paymentRow=p=>({id:p.id,petId:p.pet_id,activityId:p.activity_id,action:p.action,payer:p.payer,mint:p.mint,recipient:p.recipient,amountAtomic:String(p.amount_atomic),usdCents:uint(p.usd_cents),decimals:uint(p.decimals,12),priceUsd:string(p.price_usd,64),issuedAt:at(p.issued_ms),expiresAt:at(p.expires_ms),state:p.state,receipt:p.signature?{signature:p.signature,amountAtomic:String(p.receipt_amount_atomic),status:p.receipt_status,blockTime:at(Number(p.block_time)*1000),verifiedAt:iso(p.verified_at)}:null,signing:!p.signature&&['signing','submitted','late_submitted'].includes(p.signing_state)?{state:p.signing_state,signature:['submitted','late_submitted'].includes(p.signing_state)?string(p.submitted_signature,88):null,submittedAt:iso(p.submitted_at),expiresAt:iso(p.signing_expires_at)}:null});
const pets="CASE WHEN jsonb_typeof(a.snapshot->'pets')='array' THEN a.snapshot->'pets' ELSE '[]'::jsonb END";
const safeError=x=>typeof x==='string'&&/^[a-z][a-z0-9_]{0,79}$/.test(x)?x:null;
const errorExpr="CASE WHEN error ~ '^[a-z][a-z0-9_]{0,79}$' THEN error ELSE 'other_rejection' END";
const rejectionRows=rows=>rows.map(r=>({status:uint(r.status,599),error:safeError(r.error)??'other_rejection',count:uint(r.count)}));
export async function readBtvAdmin(database,query){
 return database.read(async q=>{
  const now=Date.now();
  const [schema]=await q("SELECT to_regclass('public.btv_link_requests') IS NOT NULL AS link_available,to_regclass('public.btv_boost_signings') IS NOT NULL AS signing_available");
  const linkCounts=async owner=>{
   if(!schema.link_available)return null;
   const [r]=await q("SELECT count(*) FILTER(WHERE status='pending' AND expires_at>now()) AS pending,count(*) FILTER(WHERE status='rejected') AS rejected FROM btv_link_requests"+(owner?" WHERE account_id=$1::uuid":""),owner?[owner]:[]);
   return {pending:uint(r.pending),rejected:uint(r.rejected)};
  };
  const signingCounts=async owner=>{
   if(!schema.signing_available)return null;
   const [r]=await q("SELECT count(*) FILTER(WHERE s.state='signing' AND s.expires_at>now()) AS signing,count(*) FILTER(WHERE s.state='submitted') AS submitted,count(*) FILTER(WHERE s.state='late_submitted') AS late_submitted FROM btv_boost_signings s LEFT JOIN btv_boost_receipts r ON r.account_id=s.account_id AND r.intent_id=s.intent_id WHERE r.intent_id IS NULL"+(owner?" AND s.account_id=$1::uuid":""),owner?[owner]:[]);
   return {signing:uint(r.signing),submitted:uint(r.submitted),lateSubmitted:uint(r.late_submitted)};
  };
  if(query.id){
   const [row]=await q("SELECT "+accountColumns+" "+joins+" WHERE a.id=$1::uuid",[query.id]);if(!row)return null;
   const args=[query.id], [counts]=await q("SELECT (SELECT count(*) FROM btv_events WHERE account_id=$1::uuid) AS events,(SELECT count(*) FROM btv_boost_intents WHERE account_id=$1::uuid) AS payments,(SELECT count(*) FROM btv_operations WHERE account_id=$1::uuid AND status>=400) AS rejected",args);
   const events=await q("SELECT id,pet_id,kind,occurred_ms,"+eventProjection+" FROM btv_events WHERE account_id=$1::uuid ORDER BY occurred_ms DESC,id DESC LIMIT 50 OFFSET $2",[query.id,query.eventOffset]);
   const operations=await q("SELECT id,status,error,created_at FROM btv_operations WHERE account_id=$1::uuid ORDER BY created_at DESC,id DESC LIMIT 30",args);
   const rejectedByError=await q("SELECT status,"+errorExpr+" AS error,count(*) AS count FROM btv_operations WHERE account_id=$1::uuid AND status>=400 GROUP BY status,"+errorExpr+" ORDER BY count DESC,status,error LIMIT 20",args);
   const signingFields=schema.signing_available?",s.state AS signing_state,s.signature AS submitted_signature,s.submitted_at,s.expires_at AS signing_expires_at":"",signingJoin=schema.signing_available?" LEFT JOIN btv_boost_signings s ON s.account_id=i.account_id AND s.intent_id=i.id":"";
   const payments=await q("SELECT i.id,i.pet_id,i.activity_id,i.action,i.payer,i.mint,i.recipient,i.amount_atomic,i.decimals,i.usd_cents,i.price_usd,i.issued_ms,i.expires_ms,i.state,r.signature,r.amount_atomic AS receipt_amount_atomic,r.block_time,r.status AS receipt_status,r.verified_at"+signingFields+" FROM btv_boost_intents i LEFT JOIN btv_boost_receipts r ON r.account_id=i.account_id AND r.intent_id=i.id"+signingJoin+" WHERE i.account_id=$1::uuid ORDER BY i.created_at DESC,i.id DESC LIMIT 30 OFFSET $2",[query.id,query.paymentOffset]);
   return {generatedAt:iso(now),account:account(row,now),counts:{events:uint(counts.events),payments:uint(counts.payments),rejected:uint(counts.rejected)},linkRequests:await linkCounts(query.id),signings:await signingCounts(query.id),eventOffset:query.eventOffset,paymentOffset:query.paymentOffset,events:events.map(eventRow),recentOperations:operations.map(o=>({id:o.id,status:uint(o.status,599),error:safeError(o.error),at:iso(o.created_at)})),rejectionReasons:rejectionRows(rejectedByError),payments:payments.map(paymentRow)};
  }
  const [summary]=await q("SELECT count(*) AS accounts,count(*) FILTER(WHERE l.account_id IS NOT NULL) AS linked,count(*) FILTER(WHERE a.created_at>=now()-interval '24 hours') AS new_24h,count(*) FILTER(WHERE a.updated_at>=now()-interval '24 hours') AS saved_24h,coalesce(sum(jsonb_array_length("+pets+")),0) AS companions "+joins);
  const [ledger]=await q("SELECT (SELECT count(*) FROM btv_events WHERE kind='activity_completed') AS completed,(SELECT count(*) FROM btv_operations WHERE status>=400) AS rejected,(SELECT count(*) FROM btv_boost_intents WHERE state='open' AND expires_ms>extract(epoch FROM now())*1000) AS open_payments,(SELECT count(*) FROM btv_boost_receipts WHERE status='applied') AS paid_boosts,(SELECT count(*) FROM btv_boost_receipts WHERE status='review_required') AS payment_reviews");
  const rejectedByError=await q("SELECT status,"+errorExpr+" AS error,count(*) AS count FROM btv_operations WHERE status>=400 GROUP BY status,"+errorExpr+" ORDER BY count DESC,status,error LIMIT 20");
  const params=[],conditions=[];
  if(query.q){params.push(query.q);conditions.push(uuid.test(query.q)?"(a.id=$1::uuid OR l.site_user_id=$1::uuid)":"u.wallet=$1");}
  const where=conditions.length?" WHERE "+conditions.join(" AND "):"";
  const [count]=await q("SELECT count(*) AS total "+joins+where,params);
  const rows=await q("SELECT "+accountColumns+" "+joins+where+" ORDER BY a.updated_at DESC,a.id DESC LIMIT $"+(params.length+1)+" OFFSET $"+(params.length+2),[...params,query.limit,query.offset]);
  return {generatedAt:iso(now),summary:{...Object.fromEntries(Object.entries(summary).map(([k,v])=>[k,uint(v)])),...Object.fromEntries(Object.entries(ledger).map(([k,v])=>[k,uint(v)]))},linkRequests:await linkCounts(null),signings:await signingCounts(null),rejectionReasons:rejectionRows(rejectedByError),total:uint(count.total),limit:query.limit,offset:query.offset,accounts:rows.map(r=>account(r,now))};
 });
}
const headers={'Cache-Control':'private, no-store, max-age=0','Pragma':'no-cache','Vary':'Cookie, Authorization','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
const reply=(body,status=200)=>Response.json(body,{status,headers});
export function createBtvAdminHandler({requireAdmin,database}){
 return async function GET(req){
  const admin=await requireAdmin(req);
  if(!admin||admin instanceof Response||admin.role!=='admin')return reply({error:'unauthorized'},401);
  if(req.method!=='GET')return reply({error:'method_not_allowed'},405);
  const fetchSite=req.headers.get('sec-fetch-site');if(fetchSite&&fetchSite!=='same-origin'&&fetchSite!=='none')return reply({error:'origin'},403);
  try{const query=parseBtvAdminQuery(new URL(req.url).searchParams),data=await readBtvAdmin(database,query);return data?reply(data):reply({error:'not_found'},404);}
  catch(e){return e instanceof BadQuery?reply({error:'invalid_query'},400):reply({error:'btv_admin_unavailable'},503);}
 };
}
