import { randomUUID, randomInt } from 'node:crypto';
import { pets, draw } from './engine/data.js';
import { actualLevel, evolutionStatus, calendarCore, achievements, merchantCost } from './engine/growth.js';
import { initialProgress, progressAt, startQuest, finishQuest, recordRoomAction, claimGoal, claimGift, readMail, claimMail, craftCore, buyCore, evolve, acceptContract, levelProgress, autoAbility, abilityEffect, earnedXP, goalStatus, giftStatus, quests, goals, gifts, abilitiesFor } from './engine/progression.js';
import { GameError, parseRequest, requestSchema, requestHash, safeNickname, statusFor, quoteSchema, verifySchema, sameSelection } from './protocol.mjs';
const MAX_COMPANIONS=200,MAX_MAIL=10000,MAIL_PAGE=20,ROOM_MIN_MS=1200;
const rng=()=>randomInt(0,4294967296)/4294967296;
const json=v=>JSON.stringify(v),num=v=>Number(v),one=rows=>rows[0]||null;
const ms=v=>{const n=v instanceof Date?v.getTime():new Date(v).getTime();return Number.isFinite(n)?n:null;};
const value=v=>typeof v==='string'?JSON.parse(v):v;
const reward=r=>({xp:r?.xp??0,crystals:r?.crystals??0,essences:r?.essences??0});
const secretId=id=>id==='maxTrust'?'secretMilestone':id;
const withoutMail=(p,lastRoomAt)=>{const {mail,dev,...clean}=p;return {...clean,lastRoomAt:Number.isSafeInteger(lastRoomAt)?lastRoomAt:0};};
function fromMail(row){const m=value(row.message);return {id:row.internal_id,type:m.type,source:m.source,at:m.at,core:m.core,read:row.read,claimed:row.claimed};}
function toMail(row){const m=value(row.message);return {id:row.id,type:m.type,source:m.type==='achievement'?secretId(m.source):m.source,at:m.at,core:m.core?{element:m.core.element,tier:m.core.tier,qty:m.core.qty}:null,read:row.read,claimed:row.claimed};}
const createMailMessage=m=>({type:m.type,source:m.source,at:m.at,core:m.core});
const safeProgress=(p,row,mailRows,page,now)=>{
 const lv=actualLevel(p),lvInfo=levelProgress(p.xp,p.evolution);
 const s=evolutionStatus(p,row.species),gift=giftStatus(p,now);
 const selected=quests.map(q=>{const a=autoAbility(p,row.species,q.category,now),r={xp:Math.floor(q.xp*(1+Math.floor(lv/10)*.3)),crystals:q.crystals,essences:q.essences};
 if(a?.category===q.category)for(const [k,v]of Object.entries(abilityEffect(a)))if(k!=='trust')r[k]=(r[k]||0)+v;
 r.xp=earnedXP(p,r.xp);return [q.id,{ability:a?.category??null,reward:r}];});
 const last=p.lastOutcome?{quest:p.lastOutcome.quest,result:p.lastOutcome.result,matching:p.lastOutcome.matching,ability:p.lastOutcome.ability,contract:p.lastOutcome.contract,at:p.lastOutcome.at,...reward(p.lastOutcome)}:null;
 return {version:1,level:lv,levelInfo:{level:lv,xp:p.xp,base:lvInfo.base,next:lvInfo.next,fraction:lvInfo.fraction,gated:!!lvInfo.gated},xp:p.xp,energy:p.energy,evolution:p.evolution,
  crystals:p.crystals,essences:p.essences,cores:p.cores,totalCompleted:p.totalCompleted,
  daily:{day:p.daily.day,done:p.daily.done,roomActions:p.daily.roomActions,matches:p.daily.matches,claimed:p.daily.claimed},
  goalStates:Object.fromEntries(goals.map(g=>[g.id,goalStatus(p,g.id)])),
  gift:{next:p.gift.next,lastDay:p.gift.lastDay,ready:gift.ready,core:gift.core},
  active:p.active?{quest:p.active.quest,ability:p.active.ability,action:p.active.action,started:p.active.started,ending:p.active.ending,day:p.active.day}:null,
  lastOutcome:last,cooldowns:p.cooldowns,lastAbility:p.lastAbility,contract:p.contract,
  stats:{success:p.stats.success,partial:p.stats.partial,coresEarned:p.stats.coresEarned,mailClaimed:p.stats.mailClaimed,crafted:p.stats.crafted,bought:p.stats.bought,spent:p.stats.spent,contracts:p.stats.contracts,gifts:p.stats.gifts,dailyGoals:p.stats.dailyGoals,roomVisits:p.stats.roomVisits,abilityUses:p.stats.abilityUses},
  achievements:achievements.filter(a=>p.achievements.includes(a.id)||a.test(p)).map(a=>secretId(a.id)),
  evolutionStatus:{...s},questPreviews:Object.fromEntries(selected),abilities:abilitiesFor(row.species,p.evolution).map(a=>({category:a.category,level:a.level,power:a.power,reward:reward(abilityEffect(a))})),
  mail:mailRows.slice(page*MAIL_PAGE,page*MAIL_PAGE+MAIL_PAGE).map(toMail),mailPage:page,mailCount:mailRows.length,unreadCount:mailRows.filter(m=>!m.read||(value(m.message).core&&!m.claimed)).length
 };
};
async function authenticateOwner(q,identity,write=false){
 const found=await q('SELECT id FROM users WHERE id=$1::uuid AND wallet=$2 AND is_banned=false'+(write?' FOR SHARE':''),[identity.userId,identity.wallet]);
 if(!found.length)throw new GameError('unauthorized',401);
}
async function lockedPlayer(q,identity){
 await authenticateOwner(q,identity,true);
 await q('INSERT INTO tanjo_pet_players (user_id) VALUES ($1::uuid) ON CONFLICT (user_id) DO NOTHING',[identity.userId]);
 const player=one(await q('SELECT revision,active_companion_id FROM tanjo_pet_players WHERE user_id=$1::uuid FOR UPDATE',[identity.userId]));
 if(!player)throw new GameError('unavailable',503);
 return player;
}
async function mailRows(q,userId,companionId){
 const rows=await q('SELECT id,internal_id,message,read,claimed,created_at FROM tanjo_pet_mail WHERE user_id=$1::uuid AND companion_id=$2::uuid ORDER BY created_at DESC,id DESC LIMIT 10001',[userId,companionId]);
 if(rows.length>MAX_MAIL)throw new GameError('mail_full',409);
 return rows;
}
function hydrated(row,rows,now){
 if(!row)return null;
 const raw=value(row.progress);if(!raw||typeof raw!=='object'||raw.petId!==row.species)throw new GameError('state_invalid',503);
 const p=progressAt({...raw,mail:rows.map(fromMail)},now,row.species);
 const ids=new Set(p.mail.map(m=>m.id));if(rows.some(r=>!ids.has(r.internal_id)))throw new GameError('state_invalid',503);
 p.dev=false;return p;
}
async function companions(q,userId){const c=await q('SELECT id,species,selection,name,name_mode,progress,level100_at,created_at FROM tanjo_pet_companions WHERE user_id=$1::uuid ORDER BY created_at ASC,id ASC LIMIT 201',[userId]);if(c.length>MAX_COMPANIONS)throw new GameError('state_invalid',503);return c;}
async function persistMail(q,userId,companionId,rows,p){
 const old=new Map(rows.map(x=>[x.internal_id,x]));
 for(const m of p.mail){
  const prior=old.get(m.id);
  if(!prior){
   await q('INSERT INTO tanjo_pet_mail (id,user_id,companion_id,internal_id,message,read,claimed,created_at) VALUES ($1::uuid,$2::uuid,$3::uuid,$4,$5::jsonb,$6,$7,to_timestamp($8::double precision/1000))',[randomUUID(),userId,companionId,m.id,json(createMailMessage(m)),m.read,m.claimed,m.at]);
  }else{
   if(!sameSelection(createMailMessage(m),value(prior.message)))throw new GameError('state_invalid',503);
   if(prior.read!==m.read||prior.claimed!==m.claimed)await q('UPDATE tanjo_pet_mail SET read=$1,claimed=$2 WHERE id=$3::uuid AND user_id=$4::uuid AND companion_id=$5::uuid',[m.read,m.claimed,prior.id,userId,companionId]);
  }
 }
}
async function setActive(q,userId,id,now){await q('UPDATE tanjo_pet_players SET active_companion_id=$1::uuid,updated_at=to_timestamp($2::double precision/1000) WHERE user_id=$3::uuid',[id,now,userId]);}
async function grantMilestone(q,userId,row,p,now){
 if(actualLevel(p)!==100)return;
 await q('UPDATE tanjo_pet_companions SET level100_at=COALESCE(level100_at,to_timestamp($1::double precision/1000)) WHERE id=$2::uuid AND user_id=$3::uuid',[now,row.id,userId]);
 await q('INSERT INTO tanjo_pet_summon_credits(companion_id,user_id,earned_at) VALUES ($1::uuid,$2::uuid,to_timestamp($3::double precision/1000)) ON CONFLICT(companion_id) DO NOTHING',[row.id,userId,now]);
}
async function persistProgress(q,userId,row,rows,p,now,lastRoomAt=value(row.progress).lastRoomAt){
 await persistMail(q,userId,row.id,rows,p);
 await q('UPDATE tanjo_pet_companions SET progress=$1::jsonb,updated_at=to_timestamp($2::double precision/1000) WHERE id=$3::uuid AND user_id=$4::uuid',[json(withoutMail(p,lastRoomAt)),now,row.id,userId]);
 await grantMilestone(q,userId,row,p,now);
}
async function publicState(q,identity,now,page,paidEnabled,replayed=false){
 const userId=identity.userId,player=one(await q('SELECT revision,active_companion_id FROM tanjo_pet_players WHERE user_id=$1::uuid',[userId]));
 if(!player)return {schema:1,revision:0,serverNow:now,active:null,collection:[],freeSummons:1,paidEnabled,paidCredits:[],payments:[],syncNeeded:false,replayed};
 const all=await companions(q,userId),row=all.find(c=>c.id===player.active_companion_id);
 if(all.length&&!row)throw new GameError('state_invalid',503);
 const rows=row?await mailRows(q,userId,row.id):[],p=row?hydrated(row,rows,now):null;
 const effectivePage=Math.max(0,Math.min(Math.max(0,Math.ceil(rows.length/MAIL_PAGE)-1),page));
 const available=one(await q('SELECT count(*)::integer AS n FROM tanjo_pet_summon_credits WHERE user_id=$1::uuid AND consumed_at IS NULL',[userId]));
 const intents=await q("SELECT id,state,selection,amount_atomic,decimals,usd_cents,issued_ms,expires_ms,memo,mint,recipient FROM tanjo_pet_payment_intents WHERE user_id=$1::uuid AND state IN ('open','verified') ORDER BY created_at DESC LIMIT 20",[userId]);
 const persisted=new Set(rows.map(r=>r.internal_id));const paymentPublic=x=>({id:x.id,state:x.state,selection:value(x.selection),amountAtomic:String(x.amount_atomic),decimals:x.decimals,usdCents:x.usd_cents,issuedAt:num(x.issued_ms),expiresAt:num(x.expires_ms),memo:x.memo,mint:x.mint,recipient:x.recipient});
 return {schema:1,revision:num(player.revision),serverNow:now,active:row?{id:row.id,petId:row.species,selection:value(row.selection),name:row.name,nameMode:row.name_mode,progress:safeProgress(p,row,rows,effectivePage,now)}:null,
 collection:all.map(c=>{const raw=value(c.progress),level=actualLevel(raw);return {id:c.id,petId:c.species,name:c.name,nameMode:c.name_mode,level,evolution:raw.evolution,level100:!!c.level100_at,active:c.id===player.active_companion_id};}),
 freeSummons:all.length?num(available?.n||0):1,paidEnabled,paidCredits:intents.filter(x=>x.state==='verified').map(paymentPublic),payments:intents.filter(x=>x.state==='open').map(paymentPublic),
 syncNeeded:!!row&&(p.mail.some(m=>!persisted.has(m.id))||p.daily.day!==value(row.progress).daily?.day),replayed};
}
async function summon(q,userId,all,row,p,selection,now,paidIntent=null){
 if(all.length>=MAX_COMPANIONS)throw new GameError('collection_full',409);
 if(row&&(!row.name||p.active))throw new GameError(p.active?'active':'name_required',409);
 let free=null;
 if(all.length&&!paidIntent){
  free=one(await q('SELECT companion_id FROM tanjo_pet_summon_credits WHERE user_id=$1::uuid AND consumed_at IS NULL ORDER BY earned_at,companion_id LIMIT 1 FOR UPDATE',[userId]));
  if(!free)throw new GameError('summon_locked',409);
 }
 const pet=draw(selection,rng),id=randomUUID(),fresh=initialProgress(now,pet.id);fresh.dev=false;
 await q('INSERT INTO tanjo_pet_companions(id,user_id,species,selection,progress,created_at,updated_at) VALUES($1::uuid,$2::uuid,$3,$4::jsonb,$5::jsonb,to_timestamp($6::double precision/1000),to_timestamp($6::double precision/1000))',[id,userId,pet.id,json(selection),json(withoutMail(fresh,0)),now]);
 await persistMail(q,userId,id,[],fresh);
 if(free){const rows=await q('UPDATE tanjo_pet_summon_credits SET consumed_at=to_timestamp($1::double precision/1000),used_for_companion_id=$2::uuid WHERE user_id=$3::uuid AND companion_id=$4::uuid AND consumed_at IS NULL RETURNING companion_id',[now,id,userId,free.companion_id]);if(rows.length!==1)throw new GameError('changed',409);}
 if(paidIntent){const rows=await q("UPDATE tanjo_pet_payment_intents SET state='consumed',used_for_companion_id=$1::uuid WHERE user_id=$2::uuid AND id=$3::uuid AND state='verified' RETURNING id",[id,userId,paidIntent.id]);if(rows.length!==1)throw new GameError('changed',409);}
 await setActive(q,userId,id,now);return id;
}
function engineError(e){if(e instanceof GameError)return e;const code=e?.message;if(typeof code==='string'&&/^[a-z_]{2,32}$/.test(code))return new GameError(code,statusFor(code));return e;}
export function createGameService(db,{now=async q=>num(one(await q('SELECT floor(extract(epoch FROM clock_timestamp())*1000)::bigint AS now',[])).now),paidEnabled=()=>false,quoteProvider,verifyProvider}={}){
 function pageNumber(n){if(!Number.isInteger(n)||n<0||n>499)throw new GameError('invalid_request');return n;}
 async function state(identity,page=0){return db.read(async q=>{await authenticateOwner(q,identity);return publicState(q,identity,await now(q),pageNumber(page),paidEnabled());});}
 async function mutate(identity,request,page=0){const req=parseRequest(requestSchema,request),userId=identity.userId,hash=requestHash(req),a=req.action;
  try{return await db.write(async q=>{
   const player=await lockedPlayer(q,identity),clock=await now(q),rev=num(player.revision);
   const prior=one(await q('SELECT request_hash,applied_revision FROM tanjo_pet_operations WHERE user_id=$1::uuid AND operation_id=$2::uuid',[userId,req.operationId]));
   if(prior){if(prior.request_hash!==hash)throw new GameError('operation_conflict',409);return publicState(q,identity,clock,pageNumber(page),paidEnabled(),true);}
   if(req.revision!==rev)throw new GameError('changed',409);
   const all=await companions(q,userId),row=all.find(c=>c.id===player.active_companion_id),rows=row?await mailRows(q,userId,row.id):[],p=row?hydrated(row,rows,clock):null;
   let event={kind:a.type,companionId:row?.id??null};
   if(a.type==='summon'){const id=await summon(q,userId,all,row,p,a.selection,clock);event={kind:'summoned',companionId:id};}
   else if(a.type==='redeemPaid'){
    const intent=one(await q("SELECT i.id,i.selection FROM tanjo_pet_payment_intents i JOIN tanjo_pet_payment_receipts r ON r.intent_id=i.id AND r.user_id=i.user_id WHERE i.user_id=$1::uuid AND i.id=$2::uuid AND i.state='verified' FOR UPDATE OF i",[userId,a.intentId]));
    if(!intent)throw new GameError('not_found',404);
    const id=await summon(q,userId,all,row,p,value(intent.selection),clock,intent);event={kind:'summoned',companionId:id};
   }else if(a.type==='select'){
    const target=all.find(c=>c.id===a.companionId);if(!target)throw new GameError('not_found',404);if(row?.id!==target.id&&p?.active)throw new GameError('active',409);await setActive(q,userId,target.id,clock);event.companionId=target.id;
   }else if(a.type==='name'){
    if(!row)throw new GameError('not_found',404);if(row.name!==null)throw new GameError('changed',409);
    const name=a.mode==='canonical'?pets[row.species-1].name:safeNickname(a.name);
    await q('UPDATE tanjo_pet_companions SET name=$1,name_mode=$2,updated_at=to_timestamp($3::double precision/1000) WHERE id=$4::uuid AND user_id=$5::uuid AND name IS NULL',[name,a.mode,clock,row.id,userId]);
   }else{
    if(!row)throw new GameError('not_found',404);if(!row.name)throw new GameError('name_required',409);
    let next=p,lastRoomAt=value(row.progress).lastRoomAt||0;
    const mailId=()=>{const found=rows.find(m=>m.id===a.mailId);if(!found)throw new GameError('not_found',404);return found.internal_id;};
    switch(a.type){
     case'sync':break;
     case'startQuest':next=startQuest(p,row.species,a.quest,null,a.approach,clock);break;
     case'finishQuest':next=finishQuest(p,row.species,clock,rng);break;
     case'room':{if(clock-lastRoomAt<ROOM_MIN_MS)throw new GameError('too_fast',429);const human=[1,2,3,4,12,15,16].includes(row.species),rest=a.station==='bench'||(!human&&['bed','hearth'].includes(a.station));next=recordRoomAction(p,a.station,clock,rest,row.species);lastRoomAt=clock;break;}
     case'claimGoal':next=claimGoal(p,a.goal,clock,row.species,rng);break;
     case'claimGift':next=claimGift(p,clock,row.species,rng);break;
     case'readMail':next=readMail(p,row.species,mailId(),clock);break;
     case'claimMail':next=claimMail(p,row.species,mailId(),clock);break;
     case'craftCore':next=craftCore(p,row.species,a.element,a.tier,clock,rng);break;
     case'buyCore':next=buyCore(p,row.species,a.element,clock,rng);break;
     case'evolve':next=evolve(p,row.species,a.stage,clock,rng);break;
     case'acceptContract':next=acceptContract(p,row.species,a.quest,clock);break;
     default:throw new GameError('invalid_request');
    }
    await persistProgress(q,userId,row,rows,next,clock,lastRoomAt);
    event={...event,level:actualLevel(next),evolution:next.evolution,achievements:next.achievements.filter(x=>!p.achievements.includes(x))};
    if(a.type==='finishQuest')event={...event,kind:'quest_completed',quest:next.lastOutcome.quest,result:next.lastOutcome.result,contract:next.lastOutcome.contract};
   }
   const updated=await q('UPDATE tanjo_pet_players SET revision=revision+1,updated_at=to_timestamp($1::double precision/1000) WHERE user_id=$2::uuid AND revision=$3 RETURNING revision',[clock,userId,rev]);
   if(updated.length!==1)throw new GameError('changed',409);
   await q('INSERT INTO tanjo_pet_operations(user_id,operation_id,request_hash,applied_revision,action_type,event,created_at) VALUES ($1::uuid,$2::uuid,$3,$4,$5,$6::jsonb,to_timestamp($7::double precision/1000))',[userId,req.operationId,hash,rev+1,a.type,json(event),clock]);
   return publicState(q,identity,clock,pageNumber(page),paidEnabled());
  });}catch(e){throw engineError(e);}
 }
 async function quote(identity,input){
  if(!paidEnabled()||!quoteProvider)throw new GameError('paid_disabled',403);
  const req=parseRequest(quoteSchema,input),userId=identity.userId;
  const prior=await db.read(async q=>{await authenticateOwner(q,identity);const prior=one(await q('SELECT * FROM tanjo_pet_payment_intents WHERE id=$1::uuid AND user_id=$2::uuid',[req.intentId,userId]));if(prior)return prior;const player=one(await q('SELECT revision,active_companion_id FROM tanjo_pet_players WHERE user_id=$1::uuid',[userId]));if(!player||!player.active_companion_id||one(await q('SELECT companion_id FROM tanjo_pet_summon_credits WHERE user_id=$1::uuid AND consumed_at IS NULL LIMIT 1',[userId])))throw new GameError('free_available',409);if(num(player.revision)!==req.revision)throw new GameError('changed',409);return null;});
  const asPublic=x=>({id:x.id,selection:value(x.selection),mint:x.mint,recipient:x.recipient,amountAtomic:String(x.amount_atomic),decimals:x.decimals,usdCents:x.usd_cents,memo:x.memo,issuedAt:num(x.issued_ms),expiresAt:num(x.expires_ms),state:x.state});
  if(prior){if(!sameSelection(value(prior.selection),req.selection))throw new GameError('operation_conflict',409);return asPublic(prior);}
  const price=await quoteProvider(identity,1000);
  if(!price)throw new GameError('price_unavailable',503);
  return db.write(async q=>{
   const player=await lockedPlayer(q,identity),clock=await now(q);const duplicate=one(await q('SELECT * FROM tanjo_pet_payment_intents WHERE id=$1::uuid AND user_id=$2::uuid',[req.intentId,userId]));
   if(duplicate){if(!sameSelection(value(duplicate.selection),req.selection))throw new GameError('operation_conflict',409);return asPublic(duplicate);}
   if(req.revision!==num(player.revision))throw new GameError('changed',409);
   const all=await companions(q,userId),row=all.find(c=>c.id===player.active_companion_id);
   if(!all.length||one(await q('SELECT companion_id FROM tanjo_pet_summon_credits WHERE user_id=$1::uuid AND consumed_at IS NULL LIMIT 1',[userId])))throw new GameError('free_available',409);
   if(!row?.name||value(row.progress).active)throw new GameError(value(row?.progress||'{}').active?'active':'name_required',409);
   if(all.length>=MAX_COMPANIONS)throw new GameError('collection_full',409);
   const n=one(await q("SELECT count(*)::integer AS n FROM tanjo_pet_payment_intents WHERE user_id=$1::uuid AND state='open' AND issued_ms>$2",[userId,clock-900000]));if(num(n.n)>=3)throw new GameError('too_fast',429);
   if(price.usdCents!==1000||!Number.isSafeInteger(price.observedAt)||clock-price.observedAt>20000||price.observedAt>clock+2000)throw new GameError('price_unavailable',503);
   const memo='TANJO-PETS:'+req.intentId,expires=clock+120000;
   const inserted=one(await q("INSERT INTO tanjo_pet_payment_intents(id,user_id,payer,mint,recipient,amount_atomic,decimals,usd_cents,price_usd,price_observed_ms,issued_ms,expires_ms,selection,memo) VALUES($1::uuid,$2::uuid,$3,$4,$5,$6::numeric,$7,1000,$8,$9,$10,$11,$12::jsonb,$13) RETURNING *",[req.intentId,userId,identity.wallet,price.mint,price.recipient,price.amountAtomic,price.decimals,price.priceUsd,Math.min(clock,price.observedAt),clock,expires,json(req.selection),memo]));
   return asPublic(inserted);
  });
 }
 async function verifyPayment(identity,input){
  if(!paidEnabled()||!verifyProvider)throw new GameError('paid_disabled',403);
  const req=parseRequest(verifySchema,input),userId=identity.userId;
  const intent=await db.read(async q=>{await authenticateOwner(q,identity);return one(await q('SELECT * FROM tanjo_pet_payment_intents WHERE id=$1::uuid AND user_id=$2::uuid',[req.intentId,userId]));});
  if(!intent)throw new GameError('not_found',404);
  if(intent.payer!==identity.wallet)throw new GameError('unauthorized',401);
  const existing=await db.read(q=>q('SELECT signature FROM tanjo_pet_payment_receipts WHERE intent_id=$1::uuid AND user_id=$2::uuid',[intent.id,userId]));
  if(existing.length){if(existing[0].signature!==req.signature)throw new GameError('operation_conflict',409);return state(identity);}
  const proof=await verifyProvider(req.signature,intent,identity);
  if(!proof||proof.signature!==req.signature||proof.amountAtomic!==String(intent.amount_atomic)||!Number.isSafeInteger(proof.blockTime)||proof.blockTime*1000<num(intent.issued_ms)-1000||proof.blockTime*1000>num(intent.expires_ms)+1000)throw new GameError('payment_unverified',409);
  return db.write(async q=>{
   const player=await lockedPlayer(q,identity),clock=await now(q);
   const locked=one(await q('SELECT * FROM tanjo_pet_payment_intents WHERE id=$1::uuid AND user_id=$2::uuid FOR UPDATE',[intent.id,userId]));
   if(!locked||locked.memo!==intent.memo||String(locked.amount_atomic)!==String(intent.amount_atomic))throw new GameError('changed',409);
   const receipt=one(await q('SELECT signature FROM tanjo_pet_payment_receipts WHERE intent_id=$1::uuid AND user_id=$2::uuid',[intent.id,userId]));
   if(receipt){if(receipt.signature!==req.signature)throw new GameError('operation_conflict',409);return publicState(q,identity,clock,0,paidEnabled(),true);}
   if(locked.state!=='open')throw new GameError('changed',409);
   const inserted=await q('INSERT INTO tanjo_pet_payment_receipts(signature,user_id,intent_id,amount_atomic,block_time,verified_at) VALUES($1,$2::uuid,$3::uuid,$4::numeric,$5,to_timestamp($6::double precision/1000)) ON CONFLICT DO NOTHING RETURNING signature',[req.signature,userId,intent.id,proof.amountAtomic,proof.blockTime,clock]);
   if(inserted.length!==1)throw new GameError('signature_used',409);
   await q("UPDATE tanjo_pet_payment_intents SET state='verified' WHERE id=$1::uuid AND user_id=$2::uuid AND state='open'",[intent.id,userId]);
   await q('UPDATE tanjo_pet_players SET revision=revision+1,updated_at=to_timestamp($1::double precision/1000) WHERE user_id=$2::uuid AND revision=$3',[clock,userId,num(player.revision)]);
   return publicState(q,identity,clock,0,paidEnabled());
  });
 }
 return {state,mutate,quote,verifyPayment};
}
