import assert from 'node:assert/strict';
import {test} from 'node:test';
import {newState,apply,projection,settle,HOUR,DAY} from '../src/features/beyond-the-veil/runtime/engine.mjs';
import {modernCampaign,modernVersion,modernTaskByKind,modernWorkByKind} from '../src/features/beyond-the-veil/runtime/modern-campaigns.mjs';
import {summonPool,roster} from '../src/features/beyond-the-veil/runtime/roster.mjs';
import {newAccount,publicState} from '../src/features/beyond-the-veil/server/account-service.mjs';

const ready=['granite','forest-hare','sand-lizard','river-spirit','mushroom-guardian','coal-salamander','ice-owl','sky-ray','aurelia','crystal-fox','thunder-ram','iron-scarab','moss-turtle','ice-serpent','dream-moth','thunder-kirin','grove-guardian','sea-leviathan','time-weaver','solar-lion'];
const versions=[4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23];
const startDate=Date.UTC(2026,0,1,8);
const roll=id=>summonPool.slice(0,summonPool.findIndex(p=>p.id===id)).reduce((n,p)=>n+p.weightBP,0);
function create(id,now=startDate){
 const s=newState(now);
 apply(s,{type:'summon',revision:s.revision,star:0},now,()=>roll(id));
 assert.equal(s.pet,id);
 assert.equal(s.storyVersion,versions[ready.indexOf(id)]);
 return s;
}
function claimReady(s,view,now){
 const readyStep=view.story.steps.find(step=>step.status==='ready');
 if(!readyStep)return false;
 assert.equal(s.nft,null,'review must not precede final claim');
 if(readyStep.id===view.story.steps.at(-1).id)assert.equal(s.syncBP,10000);
 apply(s,{type:'claim_story_step',storyId:readyStep.id,revision:s.revision},now);
 return true;
}
function startMission(s,view,kind,now){
 const unlocked=view.missionOptions.filter(m=>!m.locked);
 assert.equal(unlocked.length,1,'single unlocked story mission');
 assert.equal(unlocked[0].kind,kind);
 apply(s,{type:'start',kind,hours:unlocked[0].durations.at(-1),revision:s.revision},now);
 assert.equal(s.activity.kind,kind);
 assert.equal(s.activity.idleRule,9);
}
function completed(s,id){
 assert.equal(s.syncBP,10000);
 assert.equal(s.archived,true);
 assert.equal(s.nft.pet,id);
 assert.equal(s.nft.status,'pending_review');
 assert.equal(s.completed,27);
 assert.equal(s.story.index,5);
 assert.equal(s.activity,null);
 assert.equal(s.shards,0);
 assert.equal(s.events.filter(e=>e.kind==='nft_review_requested').length,1);
 const view=projection(s,s.nft.createdAt);
 assert.equal(view.story.steps.every(x=>x.status==='claimed'),true);
 assert.equal(view.missionOptions.length,0);
 assert.equal(view.nft.status,'pending_review');
 const final=view.story.steps.at(-1).id;
 assert.throws(()=>apply(s,{type:'claim_story_step',storyId:final,revision:s.revision},s.nft.createdAt),{code:'story_claimed'});
}
test('twenty ready companions preserve existing roster odds, exact pool and versions',()=>{
 assert.deepEqual(Object.values(roster).filter(r=>r.availableStory).map(r=>r.id),ready);
 assert.equal(summonPool.length,25);
 assert.equal(summonPool.reduce((n,p)=>n+p.weightBP,0),10000);
 const publicView=publicState(newAccount('pure-local-fixture',startDate),startDate);
 assert.deepEqual(publicView.summonPool.map(x=>x.id),ready);
 assert.deepEqual(publicView.availablePortraits,ready);
 assert.equal(publicView.collectionLimit,20);
 assert.deepEqual(ready.map(id=>id==='granite'?4:modernVersion(id)),versions);
 assert.equal(Object.keys(modernTaskByKind).length,285);
 assert.equal(Object.keys(modernWorkByKind).length,228);
});
for(const id of ready.slice(1)){
 test(id+' completes canonical 14-day schedule with 27 tasks and exactly one manual review',()=>{
  const s=create(id),d=modernCampaign(id,s.storyVersion).design;
  assert.equal(d.timing.schedule.length,14);
  assert.equal(d.chapters.length,5);
  assert.equal(d.chapters.at(-1).tasks.at(-1).kind,d.finalKind);
  assert.equal(s.nft,null);
  let completedTasks=0,claims=0,lastNow=startDate;
  const other=ready.filter(x=>x!=='granite'&&x!==id)[0];
  const impossible=modernCampaign(other,modernVersion(other)).design.chapters[0].work[0];
  assert.throws(()=>apply(s,{type:'start',kind:impossible.kind,hours:impossible.hours,revision:s.revision},startDate),{code:'story_not_ready'});
  for(const day of d.timing.schedule)for(const visit of day.visits){
   const now=startDate+(day.day-1)*DAY+(visit.time==='16:00'?8*HOUR:0);
   assert.ok(now>=lastNow);lastNow=now;
   let view=projection(s,now);
   assert.equal(view.syncBP,visit.bondBP,id+' day '+day.day+' '+visit.time);
   if(visit.settled){assert.equal(view.report.kind,visit.settled);assert.equal(view.activity,null);completedTasks++}
   else assert.equal(completedTasks,0);
   assert.equal(view.completed,completedTasks);
   assert.equal(s.nft,null);
   if(claimReady(s,view,now))claims++;
   view=projection(s,now);
   if(visit.start)startMission(s,view,visit.start,now);
   else assert.equal(view.archived,true);
  }
  assert.equal(claims,5);
  assert.equal(lastNow-startDate,320*HOUR);
  completed(s,id);
 });
}
test('Granite existing version 4 remains playable on the same 14-day cadence',()=>{
 const id='granite',s=create(id);
 let visits=0,claims=0;
 while(!s.archived&&visits<28){
  const now=startDate+Math.floor(visits/2)*DAY+(visits%2)*8*HOUR;
  let view=projection(s,now);
  assert.equal(s.nft,null);
  if(claimReady(s,view,now))claims++;
  view=projection(s,now);
  if(!s.archived){
   const m=view.missionOptions.filter(x=>!x.locked);
   assert.equal(m.length,1);
   startMission(s,view,m[0].kind,now);
  }
  visits++;
 }
 assert.equal(visits,28);
 assert.equal(claims,5);
 completed(s,id);
});
test('previously obtained draft companions start new campaigns without losing progress',()=>{
 for(const [id,version] of [['ice-owl',10],['sky-ray',11],['aurelia',12],['crystal-fox',13],['thunder-ram',14],['iron-scarab',15],['moss-turtle',16],['ice-serpent',17],['dream-moth',18],['thunder-kirin',19],['grove-guardian',20],['sea-leviathan',21],['time-weaver',22],['solar-lion',23]]){
  const s=newState(startDate);
  s.pet=id;s.syncBP=650;
  settle(s,startDate);
  assert.equal(s.syncBP,650);
  assert.equal(s.storyVersion,version);
  assert.equal(s.story.index,0);
  assert.equal(s.story.progress,0);
  assert.equal(s.nft,null);
  assert.equal(s.archived,false);
  assert.equal(projection(s,startDate).storyInDevelopment,false);
 }
});

test('legacy Aurelia v1 migration preserves completed progress, active legacy mission and archived review',()=>{
 const legacy=()=>{const s=newState(startDate);s.pet='aurelia';s.storyVersion=1;s.story={index:2,progress:1,activatedAt:startDate};s.syncBP=1750;s.completed=7;s.shards=3;return s;};
 const s=legacy();settle(s,startDate);
 assert.equal(s.storyVersion,12);assert.equal(s.syncBP,1750);assert.equal(s.completed,7);assert.equal(s.shards,3);
 assert.equal(s.events.filter(e=>e.kind==='story_migrated').length,1);assert.equal(s.story.index,0);
 const active=legacy();active.activity={id:'legacy-hunt',kind:'hunt',hours:1,startedAt:startDate,endsAt:startDate+HOUR,startSyncBP:1750,storyVersion:1,storyId:'A03',boosted:false};
 settle(active,startDate+1);assert.equal(active.storyVersion,1);assert.ok(active.activity);
 settle(active,startDate+HOUR);assert.equal(active.storyVersion,12);assert.equal(active.syncBP,1760);assert.equal(active.completed,8);assert.equal(active.activity,null);assert.equal(active.story.progress,0);
 const archived=legacy();archived.syncBP=10000;archived.archived=true;archived.nft={id:'legacy-review',status:'pending_review',pet:'aurelia',createdAt:startDate};
 settle(archived,startDate);assert.equal(archived.storyVersion,1);assert.equal(archived.nft.id,'legacy-review');assert.equal(archived.archived,true);
});
test('previously stored Luma draft progress migrates to v13 without changing economy',()=>{
 const s=newState(startDate);s.pet='crystal-fox';s.storyVersion=1;s.story={index:0,progress:0,activatedAt:startDate};s.syncBP=720;s.completed=4;s.shards=2;
 settle(s,startDate);assert.equal(s.storyVersion,13);assert.equal(s.syncBP,720);assert.equal(s.completed,4);assert.equal(s.shards,2);assert.equal(s.story.index,0);
 assert.equal(s.events.filter(e=>e.kind==='story_migrated').length,1);settle(s,startDate+1);assert.equal(s.events.filter(e=>e.kind==='story_migrated').length,1);
});
test('all twenty canonical chapter identifiers are unique across campaigns',()=>{
 const ids=ready.flatMap(id=>{const p=projection(create(id),startDate);return p.story.steps.map(s=>s.id)});
 assert.equal(ids.length,100);assert.equal(new Set(ids).size,ids.length);
});
test('all five prior rare drafts with legacy story v1 migrate once and retain progress',()=>{
 for(const [id,version] of [['thunder-ram',14],['iron-scarab',15],['moss-turtle',16],['ice-serpent',17],['dream-moth',18]]){
  const s=newState(startDate);s.pet=id;s.storyVersion=1;s.story={index:0,progress:0,activatedAt:startDate};s.syncBP=740;s.completed=3;s.shards=2;
  settle(s,startDate);assert.equal(s.storyVersion,version);assert.equal(s.syncBP,740);assert.equal(s.completed,3);assert.equal(s.shards,2);assert.equal(s.story.index,0);
  settle(s,startDate+1);assert.equal(s.events.filter(e=>e.kind==='story_migrated').length,1);
 }
});
