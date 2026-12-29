import {createHash,randomUUID,randomInt} from 'node:crypto';
import {newState,apply,projection,definitions,DAY,applyVerifiedBoost} from '../runtime/engine.mjs';
import {drawCompanion,summonPool} from '../runtime/roster.mjs';
import {guardianTasks,guardianById,DAILY_ACCOUNT_CAP,isDailyTask} from '../runtime/idle.mjs';
export const fail=(code,status=409)=>Object.assign(new Error(code),{code,status});
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const hash=x=>createHash('sha256').update(x).digest('hex');
const fields=(x,n)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===n.length&&n.every(k=>Object.hasOwn(x,k));
export const newAccount=(id,now)=>({id,revision:0,lastClock:now,firstPetId:null,activePetId:null,energy:0,summonPoints:0,freeAttempts:0,summonResult:null,pets:[],day:Math.floor(now/DAY),dailyDone:[],challenge:null});
const chosen=(a,day)=>guardianTasks.map(x=>({x,h:hash('r13-guardian:'+a.id+':'+day+':'+x.id)})).sort((a,b)=>a.h.localeCompare(b.h)).slice(0,4).map(x=>x.x);
const current=a=>a.pets.find(p=>p.id===a.activePetId);
const betaPool=Object.freeze(summonPool.filter(p=>definitions[p.id].availableStory));
const betaTotal=betaPool.reduce((sum,p)=>sum+p.weightBP,0);
const betaDraw=draw=>()=>{let n=draw(betaTotal),offset=0;if(!Number.isInteger(n)||n<0||n>=betaTotal)throw fail('invalid_draw',500);for(const p of summonPool){if(definitions[p.id].availableStory){if(n<p.weightBP)return offset+n;n-=p.weightBP;}offset+=p.weightBP;}throw fail('invalid_draw',500);};
function appendEvents(a,p,events,before){for(const e of p.state.events)if(!before.has(e.id))events.push({id:e.id,petId:p.id,kind:e.kind,at:e.at,data:e});}
function settle(a,now,events){let changed=false;const day=Math.floor(now/DAY);if(day!==a.day){a.day=day;a.dailyDone=[];a.challenge=null;changed=true;}
 for(const p of a.pets){const s=p.state,r=s.revision,known=new Set(s.events.map(e=>e.id));projection(s,now);if(s.revision!==r){appendEvents(a,p,events,known);changed=true;}}
 if(changed)a.revision++;a.lastClock=now;return changed;
}
const record=(events,kind,now,data={},petId=null)=>events.push({id:randomUUID(),petId,kind,at:now,data});
function createPet(a,s,now,events){projection(s,now);const p={id:randomUUID(),species:s.pet,world:definitions[s.pet].world,acquiredAt:now,state:s};a.pets.push(p);appendEvents(a,p,events,new Set());return p;}
export function publicState(a,now){const p=current(a),s=p?.state??newState(now),slots=chosen(a,a.day).map(t=>({...t,kind:t.id,energy:2,completed:a.dailyDone.includes(t.id),lockedReason:a.dailyDone.includes(t.id)?'daily_completed':a.dailyDone.length*2>=DAILY_ACCOUNT_CAP?'daily_limit':null,ready:!!p&&!a.dailyDone.includes(t.id)&&a.dailyDone.length*2<DAILY_ACCOUNT_CAP}));const q=a.challenge&&!a.dailyDone.includes(a.challenge.slot)?a.challenge:null;
 return {...projection(structuredClone(s),now),revision:a.revision,petId:a.activePetId,firstPetId:a.firstPetId,collection:a.pets.map(p=>({id:p.id,species:p.species,world:p.world,acquiredAt:p.acquiredAt,syncBP:p.state.syncBP,syncPercent:p.state.syncBP/100,archived:!!p.state.archived,activity:p.state.activity,shards:p.state.shards,nft:p.state.nft?{status:p.state.nft.status}:null})),energy:a.energy,summonPoints:a.summonPoints,freeAttempts:a.freeAttempts,summonCost:8,summonPool:betaPool,collectionLimit:betaPool.length,firstSummonGuaranteed:null,developmentCampaign:false,summonResult:a.summonResult,availablePortraits:betaPool.map(p=>p.id),boost:{mode:'disabled',available:false,options:[],quote:null},daily:{rewarded:a.dailyDone.length*2>=DAILY_ACCOUNT_CAP,accountUsed:a.dailyDone.length*2,accountCap:DAILY_ACCOUNT_CAP,energyReward:2,resetsAt:(a.day+1)*DAY,slots,challenge:q,completedSlots:a.dailyDone.length}};
}
function mutate(a,payload,now,events,draw){
 if(!Number.isSafeInteger(payload.revision)||payload.revision!==a.revision)throw fail('stale_revision');
 const p=current(a);
 if(payload.type==='summon'){if(!fields(payload,['type','revision','star']))throw fail('invalid_request',400);if(p||a.firstPetId)throw fail('already_summoned');const s=newState(now);apply(s,{type:'summon',revision:s.revision,star:payload.star},now,draw,{development:false});const r=createPet(a,s,now,events);a.firstPetId=r.id;a.activePetId=r.id;}
 else if(payload.type==='select'){if(!fields(payload,['type','revision','petId'])||!UUID.test(payload.petId??'')||!a.pets.some(x=>x.id===payload.petId))throw fail('invalid_pet',404);a.activePetId=payload.petId;}
 else if(payload.type==='guardian_prepare'){if(!fields(payload,['type','revision','slot'])||!p)throw fail('invalid_request',400);const t=chosen(a,a.day).find(x=>x.id===payload.slot);if(!t||a.dailyDone.includes(t.id)||a.dailyDone.length*2>=DAILY_ACCOUNT_CAP)throw fail('daily_not_selected');a.challenge={id:randomUUID(),slot:t.id,route:t.route,verb:t.verb};record(events,'guardian_prepared',now,{...a.challenge,day:a.day},p.id);}
 else if(payload.type==='guardian_finish'){const q=a.challenge;if(!fields(payload,['type','revision','challengeId','route','verb'])||!p||!q||q.id!==payload.challengeId||q.route!==payload.route||q.verb!==payload.verb||a.dailyDone.includes(q.slot)||a.dailyDone.length*2>=DAILY_ACCOUNT_CAP)throw fail('daily_challenge_invalid');a.dailyDone.push(q.slot);a.energy+=2;a.challenge=null;record(events,'guardian_daily_reward',now,{challengeId:q.id,slot:q.slot,day:a.day,energy:2},p.id);}
 else if(payload.type==='collection_summon'){if(!fields(payload,['type','revision','mode'])||!p||!['energy','free'].includes(payload.mode))throw fail('invalid_request',400);if(payload.mode==='energy'&&a.energy<8)throw fail('insufficient_energy');if(payload.mode==='free'&&a.freeAttempts<1)throw fail('no_free_attempt');if(a.pets.filter(x=>betaPool.some(p=>p.id===x.species)).length>=betaPool.length)throw fail('collection_limit');if(payload.mode==='energy')a.energy-=8;else a.freeAttempts--;const species=drawCompanion(draw);if(a.pets.some(x=>x.species===species)){a.summonPoints++;let bonus=0;if(a.summonPoints===5){a.summonPoints=0;a.freeAttempts++;bonus=1;}a.summonResult={status:'duplicate',species,pointsAwarded:1,freeAwarded:bonus,mode:payload.mode,at:now};}else{const s=newState(now);s.pet=species;s.events.push({id:randomUUID(),kind:'summoned',at:now,pet:species,source:'collection'});const r=createPet(a,s,now,events);a.summonResult={status:'new_pet',petId:r.id,species,mode:payload.mode,at:now};}record(events,'collection_summon',now,a.summonResult);}
 else if(['start','recall','claim_story_step'].includes(payload.type)){if(!p)throw fail('no_pet');if(payload.type==='start'&&(payload.kind==='r9_service'||isDailyTask(payload.kind)))throw fail('daily_replaced');const s=p.state,hadReview=!!s.nft,known=new Set(s.events.map(e=>e.id));apply(s,{...payload,revision:s.revision},now,draw,{development:false});appendEvents(a,p,events,known);if(s.nft&&!hadReview)record(events,'manual_review_requested',now,{reviewId:s.nft.id,status:'pending_review'},p.id);}
 else throw fail('invalid_request',400);
 a.revision++;
}
export function createService(repo,{clock=Date.now,draw=randomInt}={}){
 async function get(owner,operation){for(let tries=0;tries<4;tries++){const old=await repo.read(owner);if(!old)throw fail('no_session',401);const now=Math.max(clock(),old.snapshot.lastClock),a=structuredClone(old.snapshot),events=[];let changed=settle(a,now,events),op=null,error=null,replayed=false;
  if(operation){if(!operation||typeof operation!=='object'||Array.isArray(operation)||!UUID.test(operation.operationId??''))throw fail('invalid_operation',400);const {operationId,...payload}=operation,digest=hash(JSON.stringify(Object.fromEntries(Object.entries(payload).sort(([a],[b])=>a.localeCompare(b)))));const seen=await repo.operation(owner,operationId);if(seen){if(seen.digest!==digest)throw fail('operation_conflict');replayed=true;error=seen.error?fail(seen.error,seen.status):null;}else{const draft=structuredClone(a),delta=[];let guardActivityId=null;try{if(payload.type==='recall'){guardActivityId=current(draft)?.state.activity?.id??null;if(guardActivityId&&repo.boostBlocksActivity&&await repo.boostBlocksActivity(owner,guardActivityId))throw fail('quote_pending');}mutate(draft,payload,now,delta,betaDraw(draw));Object.assign(a,draft);events.push(...delta);changed=true;}catch(e){if(!e.status||e.status>=500)throw e;error=e;}op={id:operationId,digest,status:error?.status??200,error:error?.code??null,...(!error&&guardActivityId?{guardActivityId}:{})};}}
  if(changed||op){if(!await repo.commit(owner,old.version,a,events,op))continue;}
  return {state:publicState(a,now),replayed,...(error?{error}:{})};
 }throw fail('stale_revision');}
 async function applyBoost(owner,intent,proof){
  for(let tries=0;tries<4;tries++){
   const existing=await repo.boostReceipt(owner,intent.id);
   if(existing){if(existing.signature!==proof.signature)throw fail('signature_used');return {state:(await get(owner)).state,status:existing.status,replayed:true};}
   const old=await repo.read(owner);if(!old)throw fail('no_session',401);
   const now=Math.max(clock(),old.snapshot.lastClock),a=structuredClone(old.snapshot),events=[];
   settle(a,now,events);
   let status='applied';const p=a.pets.find(x=>x.id===intent.pet_id);
   try{if(!p||proof.late)throw fail('boost_unavailable');const known=new Set(p.state.events.map(e=>e.id));applyVerifiedBoost(p.state,intent,proof,now);appendEvents(a,p,events,known);}
   catch(e){if(e.code!=='boost_unavailable')throw e;status='review_required';}
   record(events,status==='applied'?'boost_payment_applied':'boost_payment_review_required',now,{intentId:intent.id,signature:proof.signature,activityId:intent.activity_id,amountAtomic:proof.amountAtomic,action:intent.action,...(proof.late?{late:true}:{})},p?.id??null);
   a.revision++;
   if(await repo.commitBoost(owner,old.version,a,events,intent.id,proof,status))return {state:publicState(a,now),status,replayed:false};
  }
  throw fail('verification_pending',503);
 }
 return {get,applyBoost,create:async({owner,credential,gateDigest})=>repo.create(owner,credential,gateDigest,newAccount(owner,clock()))};
}
