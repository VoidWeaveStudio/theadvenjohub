import {levelOf,speciesById} from '../../tanjo-rpg/shared/catalog.mjs';

const kinds=['all','guest','linked','wallet','unknown'];
const sessions=['all','valid','expired'];
const sorts={created:'i.created_at',saved:'p.updated_at',linked:'i.linked_at',id:'i.id'};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const columns="i.id,i.site_user_id,i.created_at,i.linked_at,i.created_as_guest,u.wallet,u.is_banned,s.expires_at,p.revision,p.updated_at,p.state";
const joins="FROM tanjo_rpg_identities i LEFT JOIN users u ON u.id=i.site_user_id LEFT JOIN tanjo_rpg_guest_sessions s ON s.identity_id=i.id LEFT JOIN tanjo_rpg_players p ON p.user_id=i.id";
const typeCase="CASE WHEN i.site_user_id IS NULL THEN 'guest' WHEN i.created_as_guest THEN 'linked' WHEN i.created_as_guest IS NULL THEN 'unknown' ELSE 'wallet' END";
const queryFields=['q','kind','session','sort','dir','limit','offset','id'];
class BadQuery extends Error {}
const check=(condition)=>{if(!condition)throw new BadQuery('invalid_query');};
const number=(v,low,high,fallback)=>{
 if(v===null)return fallback;
 check(/^\d{1,8}$/.test(v));
 const n=Number(v);check(n>=low&&n<=high);return n;
};
export function parseSummonersAdminQuery(params){
 for(const key of params.keys())check(queryFields.includes(key)&&params.getAll(key).length===1);
 const id=params.get('id');
 if(id!==null){check(uuid.test(id)&&[...params.keys()].length===1);return {id};}
 const q=(params.get('q')??'').trim(),kind=params.get('kind')??'all',session=params.get('session')??'all',sort=params.get('sort')??'created',dir=params.get('dir')??'desc';
 check(q.length<=128&&/^[A-Za-z0-9_-]*$/.test(q)&&kinds.includes(kind)&&sessions.includes(session)&&Object.hasOwn(sorts,sort)&&['asc','desc'].includes(dir));
 return {q,kind,session,sort,dir,limit:number(params.get('limit'),1,100,50),offset:number(params.get('offset'),0,10000,0)};
}
const n=(value,max=Number.MAX_SAFE_INTEGER)=>{const v=Number(value);return Number.isSafeInteger(v)&&v>=0&&v<=max?v:0;};
const str=(v,max=120)=>typeof v==='string'?v.slice(0,max):null;
const date=v=>v===null||v===undefined?null:new Date(v).toISOString();
const json=v=>typeof v==='string'?JSON.parse(v):v;
const statsKeys=['wins','losses','retreats','breaches','totalCompleted','summons','crafts','care','skills','calendar','marketSales'];
const safeArray=(v,max)=>Array.isArray(v)?v.slice(0,max):[];
function account(row,now){
 const a=json(row.state)??{},stats=Object.fromEntries(statsKeys.map(key=>[key,n(a.stats?.[key])]));
 const guest=row.site_user_id===null,kind=guest?'guest':row.created_as_guest?'linked':row.created_as_guest===null?'unknown':'wallet';
 const companions=safeArray(a.companions,200).map(c=>{
  const species=speciesById(c.petId),evolution=n(c.evolution,4),xp=n(c.xp);
  return {id:str(c.id,36),petId:n(c.petId,20),species:species?.name??null,name:str(c.name,40),xp,evolution,level:levelOf(xp,evolution)};
 });
 const xp=n(a.summoner?.xp),r=a.run;
 return {id:row.id,siteUserId:row.site_user_id,wallet:row.wallet??null,banned:row.is_banned??null,kind,createdAt:date(row.created_at),walletLinkedAt:date(row.linked_at),guestExpiresAt:guest?date(row.expires_at):null,guestSession:guest?(row.expires_at&&new Date(row.expires_at)>now?'valid':row.expires_at?'expired':'missing'):null,lastSavedAt:date(row.updated_at),revision:row.revision===null?null:n(row.revision),hasSave:row.state!==null,
 intro:row.state===null?null:str(a.intro,20),starterStage:str(a.starter?.stage,24),summonerXp:xp,summonerLevel:row.state===null?null:levelOf(xp,4),highestFloor:n(a.highestFloor,15),companions,teamIds:safeArray(a.team,3).map(x=>str(x,36)).filter(Boolean),shards:n(a.inventory?.shards),xpCores:n(a.inventory?.xpCores),cores:Object.fromEntries(['fire','water','earth','air','light','shadow','lightning','arcane'].map(e=>[e,Array.from({length:4},(_,i)=>n(a.inventory?.cores?.[e]?.[i]))])),freeSummons:row.state===null?null:(companions.length?safeArray(a.freeCredits,200).length:1),achievementCount:safeArray(a.achievements,200).length,stats,
 run:r?{id:str(r.runId,36),kind:str(r.kind,20),location:typeof r.id==='number'?r.id:str(r.id,40),name:str(r.name,80),phase:str(r.phase,20),wave:n(r.wave,100)}:null};
}
function countState(path){
 return "CASE WHEN jsonb_typeof(p.state #> '"+path+"')='number' THEN greatest(0,(p.state #>> '"+path+"')::numeric) ELSE 0 END";
}
export async function readSummonersAdmin(database,query){
 return database.read(async q=>{
  const now=new Date();
  if(query.id){
   const [row]=await q("SELECT "+columns+" "+joins+" WHERE i.id=$1::uuid",[query.id]);
   if(!row)return null;
   const [mail]=await q("SELECT count(*) AS total,count(*) FILTER(WHERE NOT \"read\") AS unread,count(*) FILTER(WHERE claimed) AS claimed FROM tanjo_rpg_mail WHERE user_id=$1::uuid",[query.id]);
   const ops=await q("SELECT operation_id,action_type,revision,created_at FROM tanjo_rpg_operations WHERE user_id=$1::uuid ORDER BY created_at DESC,operation_id DESC LIMIT 50",[query.id]);
   const market=await q("SELECT id,seller_id,buyer_id,item,qty,price,status,created_at,settled_at FROM tanjo_rpg_market WHERE seller_id=$1::uuid OR buyer_id=$1::uuid ORDER BY created_at DESC,id DESC LIMIT 30",[query.id]);
   return {generatedAt:now.toISOString(),account:account(row,now),mail:{total:n(mail.total),unread:n(mail.unread),claimed:n(mail.claimed)},recentActions:ops.map(x=>({id:x.operation_id,action:x.action_type,revision:n(x.revision),at:date(x.created_at)})),recentMarket:market.map(x=>({id:x.id,sellerId:x.seller_id,buyerId:x.buyer_id,item:x.item,qty:n(x.qty),price:n(x.price),status:x.status,createdAt:date(x.created_at),settledAt:date(x.settled_at)}))};
  }
  const [summary]=await q("SELECT count(*) AS total,count(*) FILTER(WHERE i.site_user_id IS NULL) AS guest,count(*) FILTER(WHERE i.site_user_id IS NULL AND s.expires_at>now()) AS guest_valid,count(*) FILTER(WHERE i.site_user_id IS NULL AND (s.expires_at IS NULL OR s.expires_at<=now())) AS guest_expired,count(*) FILTER(WHERE i.site_user_id IS NOT NULL AND i.created_as_guest) AS linked,count(*) FILTER(WHERE i.site_user_id IS NOT NULL AND NOT i.created_as_guest) AS wallet,count(*) FILTER(WHERE i.site_user_id IS NOT NULL AND i.created_as_guest IS NULL) AS unknown,count(*) FILTER(WHERE i.created_at>=now()-interval '24 hours') AS new_24h,count(*) FILTER(WHERE i.created_as_guest AND i.linked_at>=now()-interval '24 hours') AS linked_24h,count(p.user_id) AS saved,count(*) FILTER(WHERE p.updated_at>=now()-interval '24 hours') AS saved_24h,coalesce(sum(CASE WHEN jsonb_typeof(p.state->'companions')='array' THEN jsonb_array_length(p.state->'companions') ELSE 0 END),0) AS companions,coalesce(sum("+countState('{stats,wins}')+"),0) AS wins,coalesce(sum("+countState('{stats,losses}')+"),0) AS losses,coalesce(sum("+countState('{stats,totalCompleted}')+"),0) AS completed "+joins);
  const parts=[],params=[];
  if(query.q){params.push(query.q);let condition="u.wallet=$"+params.length;if(uuid.test(query.q)){params.push(query.q);const p='$'+params.length+'::uuid';condition+=" OR i.id="+p+" OR i.site_user_id="+p;}parts.push("("+condition+")");}
  if(query.kind!=='all'){params.push(query.kind);parts.push("("+typeCase+")=$"+params.length);}
  if(query.session==='valid')parts.push("i.site_user_id IS NULL AND s.expires_at>now()");
  if(query.session==='expired')parts.push("i.site_user_id IS NULL AND (s.expires_at IS NULL OR s.expires_at<=now())");
  const where=parts.length?" WHERE "+parts.join(" AND "):"";
  const [filtered]=await q("SELECT count(*) AS total "+joins+where,params);
  const args=[...params,query.limit,query.offset];
  const direction=query.dir==='asc'?'ASC':'DESC',order=sorts[query.sort];
  const rows=await q("SELECT "+columns+" "+joins+where+" ORDER BY "+order+" "+direction+" NULLS LAST,i.id "+direction+" LIMIT $"+(params.length+1)+" OFFSET $"+(params.length+2),args);
  return {generatedAt:now.toISOString(),summary:Object.fromEntries(Object.entries(summary).map(([k,v])=>[k,n(v)])),total:n(filtered.total),limit:query.limit,offset:query.offset,accounts:rows.map(r=>{const {cores,teamIds,companions,...a}=account(r,now);return {...a,companionCount:companions.length,companions:companions.slice(0,3),teamSize:teamIds.length};})};
 });
}
const headers={'Cache-Control':'private, no-store, max-age=0','Pragma':'no-cache','Vary':'Cookie, Authorization'};
function reply(body,status=200){return Response.json(body,{status,headers});}
export function createSummonersAdminHandler({requireAdmin,database}){
 return async function GET(req){
  const admin=requireAdmin(req);
  if(!admin||admin instanceof Response||admin.role!=='admin'){return reply({error:'unauthorized'},401);}
  try{
   const query=parseSummonersAdminQuery(new URL(req.url).searchParams);
   const result=await readSummonersAdmin(database,query);
   return result?reply(result):reply({error:'not_found'},404);
  }catch(error){
   if(error instanceof BadQuery)return reply({error:'invalid_query'},400);
   return reply({error:'summoners_admin_unavailable'},503);
  }
 };
}
