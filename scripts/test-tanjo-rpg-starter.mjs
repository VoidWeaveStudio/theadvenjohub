import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {newState,applyAction,publicState} from '../src/features/tanjo-rpg/server/engine.mjs';
import {createRpgService} from '../src/features/tanjo-rpg/server/game-service.mjs';
import {requestSchema} from '../src/features/tanjo-rpg/server/protocol.mjs';
import {SPECIES,xpThresholds} from '../src/features/tanjo-rpg/shared/catalog.mjs';
import {STARTER_RIFT,STARTER_REWARD,STARTER_STAGES,starterMailKey} from '../src/features/tanjo-rpg/shared/starter.mjs';
import {acceptStarterReward} from '../src/features/tanjo-rpg/server/starter.mjs';
import {starterTexts} from '../src/features/tanjo-rpg/client/starter-i18n.mjs';
const initial=1770000000000,select={type:'summon',elements:['fire','water','earth'],energies:['vitality','fury','focus']},enter={type:'enter',kind:'starter',id:STARTER_RIFT.id,mode:'auto'},firstFloor={type:'enter',kind:'floor',id:1,mode:'auto'},op=(s,a)=>({revision:s.revision,operationId:randomUUID(),action:a}),live=r=>r&&['travel','combat'].includes(r.phase);
test('training is winnable with all 20 species, after which floor 1 retains its original mechanics',()=>{
 let victories=0,main=0;
 for(const sp of SPECIES)for(let i=0;i<8;i++){
  const s=newState(initial),opt={random:()=>.4,seed:()=>i.toString(16).padStart(64,'0')};let clock=initial;
  const go=a=>applyAction(s,a,clock,opt);
  go({type:'intro',choice:'accept'});go(select);const p=s.companions[0];p.petId=sp.id;go({type:'name',companionId:p.id,name:'Hero'});
  assert.equal(s.starter.stage,'mentor');assert.throws(()=>go(firstFloor),/starter_locked/);assert.throws(()=>go(enter),/locked/);
  go({type:'meetMentor'});go(enter);assert.equal(s.run.expiresAt,null);
  let result;for(let n=0;n<500&&live(s.run);n++){clock=s.run.deadline;result=go({type:'tick'})}
  assert.equal(s.run.phase,'won',sp.name);assert.equal(s.run.wave,2);assert.equal(s.highestFloor,0);assert.equal(s.starter.stage,'surfaceReward');
  assert.equal(result.mail[0].payload.core.element,sp.element);assert.equal(result.mail[0].payload.core.qty,2);assert.equal(result.mail[0].payload.core.tier,0);assert.equal(s.inventory.shards,STARTER_REWARD.shards);
  victories++;go({type:'finish'});assert.throws(()=>go(firstFloor),/starter_locked/);assert.throws(()=>go(enter),/locked/);
  acceptStarterReward(s,result.mail[0].key);go(firstFloor);for(let n=0;n<500&&live(s.run);n++){clock=s.run.deadline;go({type:'tick'})}
  assert.equal(s.run.phase,'won',sp.name);assert.equal(s.starter.stage,'evolve');assert.equal(s.highestFloor,1);main++;
 }
 assert.equal(victories,160);assert.equal(main,160);
});
test('starter progression and rewards are durable, owner-scoped, strict, and exactly once in PGlite',async()=>{
 const {PGlite}=await import(process.env.TANJO_RPG_QA_PGLITE||'@electric-sql/pglite'),db=new PGlite();let clock=initial;
 try{
  await db.exec('CREATE TABLE users(id uuid PRIMARY KEY,wallet text NOT NULL UNIQUE,is_banned boolean NOT NULL DEFAULT false)');
  for(const f of ['0052_tanjo_pets_manual.sql','0053_tanjo_rpg_manual.sql','0054_tanjo_rpg_mail_read_manual.sql','0055_tanjo_rpg_identities_manual.sql','0056_last_summoners_guest_provenance_manual.sql'])await db.exec(await readFile(new URL('../src/core/database/drizzle/'+f,import.meta.url),'utf8'));
  const identity={userId:randomUUID(),wallet:'fixture_a'},other={userId:randomUUID(),wallet:'fixture_b'},legacy={userId:randomUUID(),wallet:'fixture_legacy'};
  for(const x of [identity,other,legacy]){x.kind='wallet';x.siteUserId=x.userId;await db.query('INSERT INTO users(id,wallet) VALUES($1,$2)',[x.userId,x.wallet]);await db.query('INSERT INTO tanjo_rpg_identities(id,site_user_id,linked_at) VALUES($1,$1,now())',[x.userId]);}
  const tx=fn=>db.transaction(t=>fn(async(sql,params=[])=>(await t.query(sql,params)).rows)),opts={now:async()=>clock,random:()=>.4,seed:()=> '39'.repeat(32)};let service=createRpgService({read:tx,write:tx},opts);
  let s=await service.state(identity);
  const go=async(a)=>s=await service.mutate(identity,op(s,a));
  const deny=async(a,err)=>{const rev=s.revision;await assert.rejects(service.mutate(identity,op(s,a)),err);assert.equal((await service.state(identity)).revision,rev);};
  await go({type:'intro',choice:'accept'});await go(select);const id=s.pendingName;await go({type:'name',companionId:id,name:'Granite'});
  assert.equal(s.starter.stage,'mentor');assert.equal(s.greatDungeonUnlocked,false);assert.equal(s.companions[0].level,1);
  for(const forged of [{type:'win',id:STARTER_RIFT.id},{...enter,won:true},{type:'meetMentor',stage:'complete'},{type:'evolve',companionId:id,level:15}])assert.equal(requestSchema.safeParse(op(s,forged)).success,false);
  await deny(enter,/locked/);await deny(firstFloor,/starter_locked/);await deny({type:'evolve',companionId:id},/level_gate/);
  const mentor=op(s,{type:'meetMentor'});s=await service.mutate(identity,mentor);assert.equal(s.starter.stage,'surface');assert.equal((await service.mutate(identity,mentor)).replayed,true);await deny({type:'meetMentor'},/not_ready/);
  await go(enter);await go({type:'retreat'});assert.equal(s.starter.stage,'surface');assert.equal(s.inventory.shards,0);await go({type:'finish'});
  await go(enter);await deny({type:'finish'},/not_ready/);await deny({type:'tick'},/not_ready/);assert.equal(s.run.wave,0);
  let steps=0;while(live(s.run)&&steps++<500){clock=s.run.deadline;await go({type:'tick'})}
  assert.equal(s.run.phase,'won');assert.equal(s.starter.stage,'surfaceReward');assert.equal(s.highestFloor,0);const reward=s.mail.find(m=>m.payload.source===STARTER_RIFT.id);assert.ok(reward&&!reward.claimed);assert.equal(s.inventory.cores[s.companions[0].element][0],0);
  await go({type:'finish'});assert.equal(s.greatDungeonUnlocked,false);await deny(firstFloor,/starter_locked/);await deny(enter,/locked/);
  service=createRpgService({read:tx,write:tx},opts);s=await service.state(identity);assert.equal(s.starter.stage,'surfaceReward');
  const b=await service.state(other);await assert.rejects(service.mutate(other,op(b,{type:'claimMail',id:reward.id})),/active|not_found/);
  await go({type:'readMail',id:reward.id});assert.equal(s.starter.stage,'surfaceReward');
  const claim=op(s,{type:'claimMail',id:reward.id});s=await service.mutate(identity,claim);const inventory=structuredClone(s.inventory);assert.equal(s.starter.stage,'floor1');assert.equal(s.greatDungeonUnlocked,true);assert.equal(inventory.cores[s.companions[0].element][0],2);
  assert.equal((await service.mutate(identity,claim)).replayed,true);await deny({type:'claimMail',id:reward.id},/claimed/);assert.deepEqual((await service.state(identity)).inventory,inventory);
  const mails=(await db.query('SELECT event_key FROM tanjo_rpg_mail WHERE user_id=$1 AND event_key=$2',[identity.userId,starterMailKey(id)])).rows;assert.equal(mails.length,1);
  await go(firstFloor);steps=0;while(live(s.run)&&steps++<500){clock=s.run.deadline;await go({type:'tick'})}
  assert.equal(s.run.phase,'won');assert.equal(s.highestFloor,1);assert.equal(s.starter.stage,'evolve');await go({type:'finish'});await deny({type:'evolve',companionId:id},/level_gate/);
  const record=(await db.query('SELECT state FROM tanjo_rpg_players WHERE user_id=$1',[identity.userId])).rows[0].state;
  record.summoner.xp=xpThresholds[14];await db.query('UPDATE tanjo_rpg_players SET state=$1::jsonb WHERE user_id=$2',[JSON.stringify(record),identity.userId]);s=await service.state(identity);await deny({type:'evolve',companionId:id},/level_gate/);
  record.companions[0].xp=xpThresholds[14];await db.query('UPDATE tanjo_rpg_players SET state=$1::jsonb WHERE user_id=$2',[JSON.stringify(record),identity.userId]);s=await service.state(identity);
  const evolved=op(s,{type:'evolve',companionId:id});s=await service.mutate(identity,evolved);assert.equal(s.starter.stage,'complete');assert.equal(s.companions[0].level,15);assert.equal(s.companions[0].evolution,1);assert.equal(s.inventory.cores[s.companions[0].element][0],1);
  assert.equal((await service.mutate(identity,evolved)).replayed,true);await deny({type:'evolve',companionId:id},/level_gate/);
  s=await createRpgService({read:tx,write:tx},opts).state(identity);assert.equal(s.starter.stage,'complete');assert.equal(s.companions[0].evolution,1);
  const old=newState(clock);old.intro='home';old.companions=[{id:randomUUID(),petId:15,name:'Existing',xp:0,evolution:0,trust:0,creditEarned:false}];old.team=[old.companions[0].id];old.stats.summons=1;await db.query('INSERT INTO tanjo_rpg_players(user_id,revision,state) VALUES($1,1,$2::jsonb)',[legacy.userId,JSON.stringify(old)]);
  const current=await service.state(legacy);assert.equal(current.starter,null);assert.equal(current.greatDungeonUnlocked,true);const started=await service.mutate(legacy,op(current,firstFloor));assert.equal(started.run.kind,'floor');
 }finally{await db.close()}
});
test('starter text is present in all twelve project languages',()=>{
 assert.deepEqual(Object.keys(starterTexts).sort(),['en','ru','be','es','it','zh','zh-tw','ja','ko','vi','id','fil'].sort());
 const keys=Object.keys(starterTexts.en).sort();for(const language of Object.keys(starterTexts)){
  assert.deepEqual(Object.keys(starterTexts[language]).sort(),keys);
  for(const stage of STARTER_STAGES)for(const key of ['starter_'+stage,'hint_'+stage])assert.ok(starterTexts[language][key]?.length>3);
  for(const v of Object.values(starterTexts[language]))assert.ok(v&&!/[\uFFFD]|\?{3,}/.test(v));
 }
});
