import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newState,applyAction,publicState,battleTiming} from '../src/features/tanjo-rpg/server/engine.mjs';
import {requestSchema} from '../src/features/tanjo-rpg/server/protocol.mjs';
import {FLOORS,SPECIES,GATES,xpThresholds} from '../src/features/tanjo-rpg/shared/catalog.mjs';
const t0=1766620800000;
const aliveRun=r=>['travel','combat'].includes(r.phase);
const opt=(n)=>({seed:()=>n.toString(16).padStart(64,'0')});
function enter({species=11,floor=1,level=FLOORS[floor-1].recommended,mode='manual',seed=1}={}){
 const s=newState(t0),evolution=GATES.filter(g=>g<=level).length;
 s.intro='home';s.highestFloor=floor-1;s.summoner.xp=xpThresholds[level-1];s.team=['fixture'];s.companions=[{id:'fixture',petId:species,name:'Sample',xp:xpThresholds[level-1],evolution,trust:0,creditEarned:false}];
 applyAction(s,{type:'enter',kind:'floor',id:floor,mode},t0,opt(seed));return s;
}
const step=s=>applyAction(s,{type:'tick'},s.run.deadline);
function partyTurn(s){let n=0;while(aliveRun(s.run)&&(s.run.phase==='travel'||s.run.current?.startsWith('e'))){assert.ok(n++<1000);step(s);}assert.equal(s.run.phase,'combat');return s.run;}
const assertUnchanged=(s,fn,error)=>{const a=JSON.stringify(s);assert.throws(fn,error);assert.equal(JSON.stringify(s),a);};
const move=(r,skill='attack',target=r.enemies.find(u=>u.hp>0).id)=>({type:'act',turnId:r.turnId,skill,target});
const actionCount=r=>r.log.filter(e=>e.kind==='action').length;
test('each live actor gets a 10-second decision only after preceding movement and animation; explicit target, stale and hostile actions fail',()=>{
 const s=enter(),r=partyTurn(s);assert.equal(r.deadline-r.turnReadyAt,10000);assert.ok(r.turnReadyAt>=t0+battleTiming.travel);const dto=publicState(s,r.turnReadyAt).run;assert.equal(dto.livingTurnOrder[0],r.current);assert.equal(new Set(dto.livingTurnOrder).size,dto.livingTurnOrder.length);assert.equal(dto.turnId,r.turnId);
 const a=move(r,'attack','e1'),oldHP=r.enemies[1].hp;
 assertUnchanged(s,()=>applyAction(s,a,r.turnReadyAt-1),/not_ready/);
 assertUnchanged(s,()=>applyAction(s,{...a,turnId:r.turnId+1},r.turnReadyAt),/changed/);
 assertUnchanged(s,()=>applyAction(s,{...a,target:r.current},r.turnReadyAt),/target/);
 const at=r.turnReadyAt+1200,n=actionCount(r),id=r.current;applyAction(s,a,at);assert.equal(actionCount(r),n+1);assert.equal(r.lastAction.actor,id);assert.equal(r.lastAction.target,'e1');assert.equal(r.lastAction.source,'manual');assert.equal(r.lastAction.turnId,a.turnId);assert.ok(r.enemies[1].hp<oldHP||r.enemies.length===0);assert.equal(r.lastAction.endsAt-at,Math.round(battleTiming.animations.attack*battleTiming.manualAnimationScale));assert.ok(r.deadline>at);if(r.phase==='combat')assert.equal(r.turnReadyAt,r.lastAction.endsAt);
 assertUnchanged(s,()=>applyAction(s,a,at+1),/changed|not_ready/);
});
test('manual heal has an allied destination, no friendly damage; enemy actions cannot be submitted from client',()=>{
 const s=enter(),r=partyTurn(s),id=r.current,u=r.party.find(x=>x.id===id);const ally=r.party.find(x=>x.id!==id);ally.hp=Math.floor(ally.maxHp*.4);
 assertUnchanged(s,()=>applyAction(s,move(r,'heal',r.enemies[0].id),r.turnReadyAt),/target/);
 const hp=ally.hp,foe=r.enemies.reduce((n,e)=>n+e.hp,0);applyAction(s,move(r,'heal',ally.id),r.turnReadyAt);assert.ok(ally.hp>hp);assert.equal(r.enemies.reduce((n,e)=>n+e.hp,0),foe);
 while(aliveRun(r)&&!r.current?.startsWith('e'))step(s);assert.ok(r.current.startsWith('e'));assertUnchanged(s,()=>applyAction(s,move(r),r.turnReadyAt),/not_ready/);const n=actionCount(r),actor=r.current;step(s);assert.equal(actionCount(r),n+1);assert.equal(r.lastAction.actor,actor);assert.equal(r.lastAction.source,'enemy');
});
test('a timed-out manual command selects exactly one automatic action even when requests resume after a gap',()=>{
 const s=enter(),r=partyTurn(s);const a=move(r),n=actionCount(r),id=r.current,deadline=r.deadline;
 const out=applyAction(s,a,deadline+34000);assert.equal(out.event.kind,'timeout_auto');assert.equal(actionCount(r),n+1);assert.equal(r.lastAction.source,'timeout');assert.equal(r.lastAction.actor,id);assert.equal(r.lastAction.at,deadline);assertUnchanged(s,()=>applyAction(s,a,deadline+34000),/changed|not_ready/);
});
test('switch modes cannot renew the same manual window or cut prior move animations',()=>{
 const s=enter(),r=partyTurn(s);const id=r.turnId,initial=r.deadline,ready=r.turnReadyAt;
 applyAction(s,{type:'mode',mode:'auto'},ready-10);assert.equal(r.turnId,id);assert.ok(r.deadline>=ready);assert.ok(r.deadline<initial);
 applyAction(s,{type:'mode',mode:'manual'},ready-9);assert.equal(r.turnId,id);assert.equal(r.deadline,initial);assert.equal(r.turnReadyAt,ready);
 applyAction(s,{type:'mode',mode:'auto'},ready+50);applyAction(s,{type:'mode',mode:'manual'},ready+51);assert.equal(r.deadline,initial);assert.equal(r.turnId,id);
});
test('legacy runs get the new timing fields without losing HP/run identity, replaying previous actions, or changing manual deadline',()=>{
 const s=enter(),r=partyTurn(s),oldId=r.runId,oldDeadline=r.deadline,oldSeq=r.seq,hp=r.party.map(x=>x.hp);
 delete r.turnReadyAt;delete r.turnWindowMs;delete r.turnId;delete r.manualDeadline;delete r.lastAction;r.manualGranted=r.current+':'+r.party.find(x=>x.id===r.current).turns;
 const snap=publicState(s,oldDeadline-1000).run;assert.equal(snap.runId,oldId);assert.equal(snap.deadline,oldDeadline);assert.equal(snap.turnReadyAt,oldDeadline-10000);assert.equal(snap.turnId,oldSeq);assert.deepEqual(snap.party.map(x=>x.hp),hp);
 assert.equal(r.turnId,undefined);const a={type:'act',turnId:snap.turnId,skill:'attack',target:r.enemies[0].id};applyAction(s,a,oldDeadline-1000);assert.equal(r.lastAction.turnId,oldSeq);assert.ok(r.seq>oldSeq);assert.equal(r.runId,oldId);
});
test('protocol accepts only bounded turn token, legal skill name/target; server DTO never returns the RNG secret',()=>{
 const s=enter(),r=partyTurn(s),a=move(r);const msg={operationId:'b02790e0-de46-4dd0-bc8a-06f126c99dcb',revision:0,action:a};
 assert.ok(requestSchema.safeParse(msg).success);
 for(const x of [{...a,turnId:0},{...a,turnId:1.5},{type:'act',skill:a.skill,target:a.target},{...a,damage:999},{...a,target:'player2'}])assert.equal(requestSchema.safeParse({...msg,action:x}).success,false);
 const dto=publicState(s,r.turnReadyAt).run;assert.equal(dto.seed,undefined);assert.equal(dto.counter,undefined);assert.equal(dto.manualDeadline,undefined);assert.equal(dto.manualGranted,undefined);
});
function runOne(f,species,seed,manualDelay=null){
 const s=enter({floor:f,species,mode:manualDelay===null?'auto':'manual',seed});let turns=0;
 while(aliveRun(s.run)&&turns++<600){const r=s.run;
  if(manualDelay!==null&&r.phase==='combat'&&!r.current.startsWith('e')){const copy=structuredClone(s);step(copy);const chosen=copy.run.lastAction;assert.equal(chosen.actor,r.current);assert.equal(chosen.turnId,r.turnId);applyAction(s,move(r,chosen.skill,chosen.target),r.turnReadyAt+manualDelay);}
  else step(s);
 }
 assert.ok(turns<600,'finite battle');assert.ok(['won','lost'].includes(s.run.phase),s.run.phase);return {seconds:(s.run.finishedAt-t0)/1000,phase:s.run.phase};
}
const median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)];
test('all normal floors and every companion, seeded trials: actual logical seconds; no padding/fabricated timing',()=>{
 const stats=[];for(const f of FLOORS){const results=[];for(const sp of SPECIES){for(let k=0;k<(f.id===1?16:4);k++)results.push(runOne(f.id,sp.id,f.id*30000+sp.id*100+k));}
 const durations=results.map(x=>x.seconds),mid=median(durations.slice());assert.ok(mid>=60&&mid<=300,'floor '+f.id+': '+mid);stats.push({floor:f.id,seconds:+mid.toFixed(2),min:+Math.min(...durations).toFixed(2),max:+Math.max(...durations).toFixed(2),wins:results.filter(x=>x.phase==='won').length,total:results.length,inRange:durations.filter(x=>x>=60&&x<=300).length});}
 console.log('AUTO_SIM '+JSON.stringify(stats));
});
test('manual active choices at 2.5s after readiness: actual per-character command accepted for each wave',()=>{
 const stats=[];for(const f of [1,5,8,11,15]){const results=[];for(const p of [2,3,5,6,11,14,15,20])for(let k=0;k<2;k++)results.push(runOne(f,p,f*30000+p*100+k,2500));const ds=results.map(x=>x.seconds);stats.push({floor:f,median:+median(ds.slice()).toFixed(2),min:+Math.min(...ds).toFixed(2),max:+Math.max(...ds).toFixed(2),wins:results.filter(x=>x.phase==='won').length});assert.ok(median(ds)>=60&&median(ds)<=300);}
 console.log('MANUAL_SIM '+JSON.stringify(stats));
});
