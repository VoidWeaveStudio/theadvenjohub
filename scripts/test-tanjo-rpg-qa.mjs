import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile, stat} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {SPECIES,FLOORS,PORTALS,ELEMENTS,ENERGIES,GATES,TIERS,xpThresholds,levelOf,UNIT_SKILLS,SKILLS} from '../src/features/tanjo-rpg/shared/catalog.mjs';
import {requestSchema} from '../src/features/tanjo-rpg/server/protocol.mjs';

const root=new URL('../',import.meta.url);
const ts=Date.UTC(2026,11,25,12);
const op=(revision,action,operationId=randomUUID())=>({revision,action,operationId});
const select={type:'summon',elements:['earth','fire','water'],energies:['vitality','focus','spirit']};
const num=(v)=>Number.isSafeInteger(v)&&v>=0;
const unique=v=>new Set(v).size===v.length;

test('catalog: 20 distinct companions have actual art, valid attributes, all 8 elements represented',async()=>{
 assert.ok(SPECIES.length>=20);
 assert.ok(unique(SPECIES.map(x=>x.id))&&unique(SPECIES.map(x=>x.name)));
 assert.deepEqual([...new Set(SPECIES.map(x=>x.element))].sort(),[...ELEMENTS].sort());
 for(const p of SPECIES){
  assert.ok(TIERS.includes(p.rarity)&&UNIT_SKILLS[p.role]&&p.body);
  const a=new URL('public'+p.image,root);
  assert.ok((await stat(a)).size>32);
  assert.equal((await readFile(a)).subarray(8,12).toString(),'WEBP');
 }
});
test('catalog: 15 numbered Deep floors and 5 temporary rifts, distinct bosses, power/reward curves',()=>{
 assert.deepEqual(FLOORS.map(f=>f.id),Array.from({length:15},(_,i)=>i+1));
 assert.equal(new Set(FLOORS.map(x=>x.boss)).size,15);
 assert.equal(PORTALS.length,5);assert.ok(unique(PORTALS.map(x=>x.id)));
 for(const [i,f] of FLOORS.entries()){
  assert.ok(ELEMENTS.includes(f.element)&&f.theme&&f.ability&&f.name&&f.boss);
  assert.ok(num(f.power)&&f.power>0&&num(f.shards)&&f.shards>0&&num(f.xp)&&f.xp>0);
  if(i)assert.ok(f.power>FLOORS[i-1].power);
 }
 for(const p of PORTALS){
  assert.ok(p.difficulty>0&&Number.isFinite(p.mapX)&&p.mapX>=0&&p.mapX<=100&&Number.isFinite(p.mapY)&&p.mapY>=0&&p.mapY<=100&&ELEMENTS.includes(p.element));
 }
});
test('catalog: 100 monotone XP levels, four hard evolution gates, complete 4 + ultimate loadouts',()=>{
 assert.equal(xpThresholds.length,100);assert.equal(xpThresholds[0],0);
 assert.deepEqual(GATES,[15,40,70,100]);assert.equal(TIERS.length,4);
 for(let l=1;l<=100;l++){
  assert.ok(num(xpThresholds[l-1]));
  if(l>1){assert.ok(xpThresholds[l-1]>xpThresholds[l-2]);assert.equal(levelOf(xpThresholds[l-1]-1),l-1);}
  assert.equal(levelOf(xpThresholds[l-1]),l);
 }
 for(const [i,g] of GATES.entries())assert.equal(levelOf(xpThresholds[99],i),g);
 assert.equal(levelOf(xpThresholds[99]+1000),100);
 for(const role of ['summoner',...new Set(SPECIES.map(p=>p.role))]){
  const skills=UNIT_SKILLS[role];assert.equal(skills.length,5);assert.ok(unique(skills));assert.equal(skills.at(-1),'ultimate');
  for(const id of skills)assert.ok(SKILLS.some(s=>s.id===id));
 }
});
test('action contract: exactly three different elements and three energies; nickname/team and battle/crafting requests bounded',()=>{
 const good=(a)=>assert.ok(requestSchema.safeParse(op(0,a)).success,JSON.stringify(a));
 const bad=(a)=>assert.equal(requestSchema.safeParse(op(0,a)).success,false,JSON.stringify(a));
 good(select);good({type:'act',skill:'heal',target:'s',turnId:1});bad({type:'act',skill:'heal',target:'s'});bad({type:'act',skill:'heal',target:'s',turnId:0});good({type:'team',ids:[randomUUID()]});
 for(const key of ['elements','energies']){
  for(const arr of [[],select[key].slice(1),[...select[key],select[key][0]],[select[key][0],select[key][0],select[key][2]]])bad({...select,[key]:arr});
 }
 assert.equal(ELEMENTS.length,8);assert.ok(ENERGIES.length>=3);
 bad({...select,character:'curious'});bad({type:'act',skill:'attack',target:'e0',damage:1});
 for(const q of [-1,0,1.1,101])bad({type:'dismantle',element:'fire',tier:1,qty:q});
 for(const price of [-1,0,1.1,1000001])bad({type:'list',item:'core:water:0',qty:1,price});
 const id=randomUUID();bad({type:'team',ids:[id,id]});bad({type:'team',ids:[]});
});

import {marketState,marketAction} from '../src/features/tanjo-rpg/server/market.mjs';
const runInMemory=async(fn)=>{
 const {PGlite}=await import(process.env.TANJO_RPG_QA_PGLITE||'@electric-sql/pglite');
 const db=new PGlite();
 try{
  await db.exec('CREATE TABLE users(id uuid PRIMARY KEY,wallet varchar(44) NOT NULL UNIQUE,is_banned boolean NOT NULL DEFAULT false);CREATE TABLE isolated_control(id integer PRIMARY KEY);INSERT INTO isolated_control VALUES(41)');
  for(const f of ['0052_tanjo_pets_manual.sql','0053_tanjo_rpg_manual.sql','0054_tanjo_rpg_mail_read_manual.sql','0055_tanjo_rpg_identities_manual.sql','0056_last_summoners_guest_provenance_manual.sql'])await db.exec(await readFile(new URL('src/core/database/drizzle/'+f,root),'utf8'));
  const people=Array.from({length:3},(_,i)=>({userId:randomUUID(),wallet:'A'.repeat(39)+['B','C','D'][i]}));
  for(const p of people){p.kind='wallet';p.siteUserId=p.userId;await db.query('INSERT INTO users(id,wallet) VALUES($1,$2)',[p.userId,p.wallet]);await db.query('INSERT INTO tanjo_rpg_identities(id,site_user_id,linked_at) VALUES($1,$1,now())',[p.userId]);}
  assert.deepEqual((await db.query('SELECT * FROM isolated_control')).rows,[{id:41}]);
  const adapt=(tx)=>async(text,args=[])=> (await tx.query(text,args)).rows;
  const read=f=>db.transaction(tx=>f(adapt(tx))),write=read;
  return await fn({db,people,read,write});
 }finally{await db.close();}
};
test('market module and PostgreSQL tables: escrow, one settlement, one addressed mail, cancel/rollback and unreadable foreign identity',async()=>{
 await runInMemory(async({db,people:[a,b,c],write,read})=>{
  const inv=(shards=0)=>({schema:1,inventory:{xpCores:0,cores:{fire:[8,0,0,0]},shards}});
  for(const [p,n] of [[a,0],[b,30],[c,30]])await db.query('INSERT INTO tanjo_rpg_players(user_id,state) VALUES($1,$2::jsonb)',[p.userId,JSON.stringify(inv(n))]);
  const get=async(p)=> (await db.query('SELECT state FROM tanjo_rpg_players WHERE user_id=$1',[p.userId])).rows[0].state;
  const go=(p,action,stop=false)=>write(async q=>{
   const [{state}]=await q('SELECT state FROM tanjo_rpg_players WHERE user_id=$1 FOR UPDATE',[p.userId]);
   const effect=await marketAction(q,p.userId,state,action,ts);
   if(stop)throw Error('test transaction cancelled by fixture');
   await q('UPDATE tanjo_rpg_players SET state=$2::jsonb WHERE user_id=$1',[p.userId,JSON.stringify(state)]);
   return effect;
  });
  const listing={type:'list',item:'core:fire:0',qty:3,price:30};
  const lot=(await go(a,listing)).listingId;
  assert.equal((await get(a)).inventory.cores.fire[0],5);
  const abroad=await read(q=>marketState(q,b.userId));
  assert.equal(abroad.length,1);assert.equal(abroad[0].mine,false);
  assert.ok(!JSON.stringify(abroad).includes(a.userId)&&!JSON.stringify(abroad).includes(a.wallet));
  assert.equal((await read(q=>marketState(q,a.userId)))[0].mine,true);
  const purchase={type:'buy',listingId:lot};
  await assert.rejects(go(a,purchase),/self_trade/);
  await assert.rejects(go(b,{type:'cancel',listingId:lot}),/not_found/);
  await assert.rejects(go(b,purchase,true),/fixture/);
  assert.equal((await get(b)).inventory.shards,30);
  assert.equal((await db.query('SELECT status FROM tanjo_rpg_market WHERE id=$1',[lot])).rows[0].status,'open');
  assert.equal((await db.query('SELECT count(*)::int n FROM tanjo_rpg_mail')).rows[0].n,0);
  const race=await Promise.allSettled([go(b,purchase),go(c,purchase)]);
  assert.equal(race.filter(x=>x.status==='fulfilled').length,1);
  assert.equal((await db.query('SELECT status FROM tanjo_rpg_market WHERE id=$1',[lot])).rows[0].status,'sold');
  const sb=(await get(b)).inventory,sc=(await get(c)).inventory,sa=(await get(a)).inventory;
  assert.equal(sa.cores.fire[0]+sb.cores.fire[0]+sc.cores.fire[0],24);
  assert.equal(sb.shards+sc.shards,30);
  const {rows:mail}=await db.query('SELECT user_id,kind,payload,claimed FROM tanjo_rpg_mail WHERE event_key=$1',['sale:'+lot]);
  assert.equal(mail.length,1);assert.equal(mail[0].user_id,a.userId);assert.equal(mail[0].kind,'market_sale');assert.equal(mail[0].claimed,false);
  assert.deepEqual(mail[0].payload,{shards:30,item:'core:fire:0',qty:3});
  assert.equal(sa.shards+sb.shards+sc.shards+mail[0].payload.shards,60);
  const free=await go(a,{...listing,qty:1});assert.equal((await get(a)).inventory.cores.fire[0],4);
  await go(a,{type:'cancel',listingId:free.listingId});assert.equal((await get(a)).inventory.cores.fire[0],5);
  await assert.rejects(go(a,{type:'cancel',listingId:free.listingId}),/listing_unavailable/);
  assert.equal((await read(q=>marketState(q,b.userId))).length,0);
 });
});

import {newState,applyAction,publicState,portalInfo,portalSchedule,portalsAt,portalSlotMs} from '../src/features/tanjo-rpg/server/engine.mjs';
const opt={seed:()=> '17'.repeat(32),random:()=>.25};
const act=(s,a,t=ts)=>applyAction(s,a,t,opt);
const makeHome=(ids=[1],level=1)=>{
 const s=newState(ts);
 act(s,{type:'intro',choice:'accept'});act(s,select);
 const first=s.companions[0];act(s,{type:'name',companionId:first.id,name:'Astra'});delete s.starter;
 s.companions=ids.map((petId,i)=>({...first,id:i?randomUUID():first.id,petId,name:'Hero '+(i+1),xp:xpThresholds[level-1],evolution:level===100?4:0}));
 s.team=s.companions.map(p=>p.id);s.summoner.xp=xpThresholds[level-1];return s;
};
test('refusal/retry preserves the player; accepted first summon is single, named and visible without trust/entropy',()=>{
 const s=newState(ts);act(s,{type:'intro',choice:'refuse'});assert.equal(s.intro,'refused');assert.equal(s.companions.length,0);
 assert.throws(()=>act(s,select));act(s,{type:'intro',choice:'retry'});assert.equal(s.intro,'pending');
 act(s,{type:'intro',choice:'accept'});act(s,select);assert.equal(s.intro,'name');assert.equal(s.companions.length,1);assert.throws(()=>act(s,select));
 const p=s.companions[0];act(s,{type:'name',companionId:p.id,name:'Lumi'});assert.equal(s.intro,'home');
 assert.throws(()=>act(s,{type:'newRitual'}));assert.deepEqual(s.team,[p.id]);
 assert.ok(!Object.hasOwn(publicState(s,ts).companions[0],'trust'));
});
test('cores & milestones: 3:1 fusion, tier conversion, XP cores cannot cross gates or level 70, one level-100 credit with old companion retained',()=>{
 const s=makeHome(),p=s.companions[0],e=SPECIES.find(x=>x.id===p.petId).element;
 s.inventory.cores[e]=[3,1,2,2];act(s,{type:'fuse',element:e,tier:0});assert.deepEqual(s.inventory.cores[e],[0,2,2,2]);
 act(s,{type:'dismantle',element:e,tier:2,qty:1});assert.equal(s.inventory.xpCores,9);assert.equal(s.inventory.cores[e][2],1);
 for(const [i,gate] of GATES.entries()){
   p.evolution=i;p.xp=xpThresholds[gate-1]-1;
   if(gate<=70){
    s.inventory.xpCores=4;act(s,{type:'useXP',companionId:p.id,qty:4});
    assert.equal(p.xp,xpThresholds[gate-1]);assert.equal(s.inventory.xpCores,3);
    assert.throws(()=>act(s,{type:'useXP',companionId:p.id,qty:1}));assert.equal(s.inventory.xpCores,3);
   }else{
    assert.throws(()=>act(s,{type:'useXP',companionId:p.id,qty:1}));p.xp=xpThresholds[99];
   }
   s.inventory.cores[e][i]=1;act(s,{type:'evolve',companionId:p.id});
   assert.equal(p.evolution,i+1);assert.equal(s.inventory.cores[e][i],0);
 }
 assert.deepEqual(s.freeCredits,[p.id]);assert.throws(()=>act(s,{type:'evolve',companionId:p.id}));
 act(s,{type:'newRitual'});act(s,select);const child=s.companions.at(-1);
 assert.equal(s.freeCredits.length,0);assert.equal(s.companions.length,2);assert.equal(p.xp,xpThresholds[99]);assert.notEqual(p.id,child.id);
 act(s,{type:'name',companionId:child.id,name:'Nova'});assert.throws(()=>act(s,{type:'newRitual'}));
});
test('calendar restricted to active element; ordinary quest loot can differ; trust increases XP rather than client stats',()=>{
 const one=makeHome(),two=structuredClone(one),p=two.companions[0];p.trust=100;
 for(const s of [one,two]){s.daily.care=['sofa'];act(s,{type:'quest',id:'dailyCare'});}
 assert.ok(two.companions[0].xp>one.companions[0].xp);
 const s=makeHome();const cal=act(s,{type:'calendar'});const el=SPECIES.find(p=>p.id===s.companions[0].petId).element;
 assert.equal(cal.mail[0].payload.core.element,el);assert.throws(()=>act(s,{type:'calendar'}));
 s.daily.care=['sofa'];let loot=act(s,{type:'quest',id:'dailyCare'});assert.notEqual(loot.mail[0].payload.core.element,el);
});
const live=r=>r.phase==='travel'||r.phase==='combat';
function findPortalSlot(s,id,at=ts){
 const base=Math.floor(at/portalSlotMs)*portalSlotMs;
 for(let i=0;i<350;i++){const p=portalSchedule(s,base+i*portalSlotMs).find(x=>x.id===id);if(p&&p.start>=at)return p;}
 throw Error('fixture portal absent '+id);
}
function simulate(s,req,t=ts){
 act(s,req,t);const waves=[],mails=[];let steps=0;
 while(live(s.run)&&steps++<1200){
  const r=s.run,before=r.seq;const now=r.deadline;
  const out=act(s,{type:'tick'},now);mails.push(...out.mail);
  for(const x of r.log.filter(x=>x.seq>before&&x.kind==='wave'))waves.push([x.wave,r.enemies.length,r.enemies.filter(u=>u.boss).length]);
  for(const u of [...r.party,...r.enemies])assert.ok(num(u.hp)&&u.hp<=u.maxHp&&!Object.hasOwn(u,'mana'));
 }
 assert.ok(steps<1200,'autobattle stuck');return {waves,mails,r:s.run};
}
test('all 15 Deep floors and all 5 temporary dungeons are playable: two packs then 1 boss with a retinue, only one completion award',()=>{
 for(const entry of [...FLOORS.map(x=>({kind:'floor',d:x})),...PORTALS.map(x=>({kind:'portal',d:x}))]){
  const {kind,d}=entry,s=makeHome([1,6,17],100);s.highestFloor=kind==='floor'?d.id-1:0;
  const portal=kind==='portal'?findPortalSlot(s,d.id):null;const when=portal?portal.start+1:ts;
  const {r,waves,mails}=simulate(s,{type:'enter',kind,id:d.id,mode:'auto',...(portal?{cycle:portal.cycle}:{})},when);
  assert.equal(r.phase,'won',kind+' '+d.id+': '+r.phase);
  assert.deepEqual(waves,[[0,2,0],[1,2,0],[2,3,1]]);
  assert.equal(s.stats.wins,1);assert.equal(mails.filter(x=>x.kind==='dungeon_reward').length,1);assert.ok(s.inventory.shards>0);
  assert.throws(()=>act(s,{type:'tick'},r.finishedAt+1));act(s,{type:'finish'},r.finishedAt+1);assert.equal(s.run,null);
 }
});
test('manual skill window is exactly 10 seconds; late input auto-selects only once, seeded schedule survives serialization',()=>{
 const s=makeHome([11],12);act(s,{type:'enter',kind:'floor',id:1,mode:'manual'});
 act(s,{type:'tick'},s.run.deadline);const r=s.run;
 while(r.current.startsWith('e'))act(s,{type:'tick'},r.deadline);
 const from=r.turnReadyAt;assert.equal(r.deadline-from,10000);assert.ok(from>ts);const turnId=r.turnId;
 const early=structuredClone(s),due=structuredClone(s),dup=JSON.parse(JSON.stringify(s));
 assert.throws(()=>act(s,{type:'tick'},r.deadline-1));assert.throws(()=>act(s,{type:'act',skill:'attack',target:'e0',turnId},from-1),/not_ready/);assert.throws(()=>act(s,{type:'act',skill:'attack',target:'e0',turnId:turnId+1},from),/changed/);
 assert.notEqual(act(early,{type:'act',skill:'attack',target:'e0',turnId},r.deadline-1).event.kind,'timeout_auto');
 const at=r.deadline;assert.equal(act(due,{type:'act',skill:'attack',target:'e0',turnId},at).event.kind,'timeout_auto');
 act(dup,{type:'tick'},at);assert.deepEqual(JSON.parse(JSON.stringify(due)),dup);assert.ok(!live(due.run)||due.run.deadline>at);
 assert.throws(()=>act(due,{type:'tick'},at));
 const pub=publicState(s,at).run;assert.ok(!Object.hasOwn(pub,'seed')&&!Object.hasOwn(pub,'counter'));
});
test('allied healer and guardian ultimates: help allies in manual mode, legal turn target in auto',()=>{
 for(const id of [2,3]){
  const s=makeHome([id],100);s.highestFloor=14;act(s,{type:'enter',kind:'floor',id:15,mode:'manual'});
  act(s,{type:'tick'},s.run.deadline);const r=s.run,p=r.party.find(x=>x.id==='p1');
  r.current=p.id;r.turnIndex=r.order.indexOf(p.id);r.deadline=r.turnReadyAt+10000;r.turnWindowMs=10000;r.manualDeadline=r.deadline;p.mana=0;
  const ally=r.party[0];ally.hp=Math.max(1,ally.maxHp-40);const hp=ally.hp;
  const backup=structuredClone(s);act(s,{type:'act',skill:'ultimate',target:ally.id,turnId:r.turnId},r.deadline-1);
  assert.ok(ally.hp>=hp&&((ally.hp>hp)||ally.guard>0||ally.boost>0),'friendly ultimate hurt or ignored '+p.role);
  act(backup,{type:'mode',mode:'auto'},backup.run.turnReadyAt);assert.doesNotThrow(()=>act(backup,{type:'tick'},backup.run.deadline));
 }
});
test('expired temporary dungeon does not pay loot; breach can be defended once and clears only this instance',()=>{
 const s=makeHome([1,6],100),d=PORTALS[0],open=findPortalSlot(s,d.id),when=open.start+1;
 act(s,{type:'enter',kind:'portal',id:d.id,mode:'auto',cycle:open.cycle},when);assert.equal(act(s,{type:'tick'},open.end).mail.length,0);
 assert.equal(s.run.phase,'breach');assert.equal(s.inventory.shards,0);act(s,{type:'finish'},open.end);
 assert.equal(portalSchedule(s,open.end).find(x=>x.id===d.id).status,'breach');
 const {r}=simulate(s,{type:'enter',kind:'breach',id:d.id,mode:'auto',cycle:open.cycle},open.end+1);assert.equal(r.phase,'won');
 assert.equal(portalSchedule(s,r.finishedAt).find(x=>x.id===d.id).status,'contained');act(s,{type:'finish'},r.finishedAt+1);
 assert.throws(()=>act(s,{type:'enter',kind:'breach',id:d.id,mode:'auto',cycle:open.cycle},r.finishedAt+2));
});

import {createRpgService} from '../src/features/tanjo-rpg/server/game-service.mjs';
import {INTRO_CUES,REFUSAL_CUES,ACCEPTANCE_CUES} from '../src/features/tanjo-rpg/shared/intro.mjs';
import {bossName,enemyName,skillName} from '../src/features/tanjo-rpg/shared/content-names.mjs';
const locales=['en','ru','be','es','it','zh','zh-tw','ja','ko','vi','id','fil'];
test('intro cinematic subtitling and roster: 7 candidates in correct order, separate refusal ending, named acceptance, all 12 locales',()=>{
 const all=[...INTRO_CUES,...REFUSAL_CUES,...ACCEPTANCE_CUES];assert.ok(unique(all.map(x=>x.id)));
 for(const c of all){
  assert.deepEqual(Object.keys(c.texts).sort(),[...locales].sort());assert.ok(c.audioCue&&c.durationMs>=500);
  for(const l of locales){const text=c.texts[l];assert.ok(text.trim().length>1&&!/[\uFFFD]|\?{3,}/.test(text),c.id+' '+l);}
 }
 for(const [l,re] of [['ru',/\p{Script=Cyrillic}/u],['be',/\p{Script=Cyrillic}/u],['ko',/\p{Script=Hangul}/u],['zh',/\p{Script=Han}/u],['ja',/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u]]){
  assert.ok(re.test(all.map(x=>x.texts[l]).join(' ')),l);
 }
 assert.deepEqual(INTRO_CUES.filter(x=>x.effect==='dissolve').map(x=>x.id),['second_fade','third','fourth']);
 assert.deepEqual(INTRO_CUES.filter(x=>x.effect==='leave').map(x=>x.id),['fifth','sixth']);
 assert.equal(INTRO_CUES.at(-1).id,'seventh');assert.ok(REFUSAL_CUES.length>=2);
 assert.deepEqual(ACCEPTANCE_CUES.map(x=>x.id),['bond','name','home']);
 for(const l of locales)for(const p of SPECIES){
   for(const k of SKILLS){const text=skillName(p.id,k.id,l);assert.ok(text&&!/[\uFFFD]|\?{3,}/.test(text),l+' '+p.id+' '+k.id);}
   assert.ok(bossName((p.id-1)%15+1,false,l));assert.ok(enemyName({siteId:(p.id-1)%15+1,index:0},l));
 }
});
test('service: The Last Summoners starts clean for a wallet with old TANJO saves; legacy rows untouched, replay and restart',async()=>{
 await runInMemory(async({db,people:[a,b],read,write})=>{
  const service=createRpgService({read,write},{now:async()=>ts,random:opt.random,seed:opt.seed});
  const id=randomUUID(),m=randomUUID(),progress={xp:xpThresholds[99],evolution:4,trust:99,crystals:21,essences:7,cores:{water:[2,3,0,0]},achievements:['firstQuest','maxTrust'],stats:{gifts:2}};
  await db.query('INSERT INTO tanjo_pet_players(user_id,revision) VALUES($1,7)',[a.userId]);
  await db.query("INSERT INTO tanjo_pet_companions(id,user_id,species,selection,name,name_mode,progress,level100_at) VALUES($1,$2,5,'{}','Selene','custom',$3::jsonb,now())",[id,a.userId,JSON.stringify(progress)]);
  await db.query('UPDATE tanjo_pet_players SET active_companion_id=$1 WHERE user_id=$2',[id,a.userId]);
  await db.query('INSERT INTO tanjo_pet_summon_credits(companion_id,user_id) VALUES($1,$2)',[id,a.userId]);
  await db.query('INSERT INTO tanjo_pet_mail(id,user_id,companion_id,internal_id,message,read) VALUES($1,$2,$3,$4,$5::jsonb,true)',[m,a.userId,id,'old-gift',JSON.stringify({type:'calendar',core:{element:'water',tier:1,qty:1}})]);
  let s=await service.state(a);
  assert.equal(s.legacyImported,false);assert.equal(s.companions.length,0);assert.equal(s.freeSummons,1);assert.equal(s.intro,'pending');assert.equal(s.inventory.shards,0);assert.deepEqual(s.inventory.cores.water,[0,0,0,0]);assert.equal(s.mail.length,0);
  const other=await service.state(b);assert.equal(other.companions.length,0);assert.equal(other.inventory.shards,0);assert.equal(other.legacyImported,false);
  await assert.rejects(service.mutate(a,op(s.revision,{type:'adoptLegacy'})),/invalid_request/);
  const action=op(s.revision,{type:'intro',choice:'accept'});const res=await service.mutate(a,action);assert.equal(res.revision,1);assert.equal(res.intro,'ritual');assert.equal((await service.mutate(a,action)).replayed,true);
  const rebooted=createRpgService({read,write},{now:async()=>ts});s=await rebooted.state(a);assert.equal(s.revision,1);assert.equal(s.intro,'ritual');assert.equal(s.freeSummons,1);assert.deepEqual(s.inventory.cores.water,[0,0,0,0]);
  assert.deepEqual((await db.query('SELECT progress FROM tanjo_pet_companions WHERE id=$1',[id])).rows[0].progress,progress);
  assert.equal((await db.query('SELECT claimed FROM tanjo_pet_mail WHERE id=$1',[m])).rows[0].claimed,false);
 });
});

import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
test('live route entry points in isolated process: disabled by default; anonymous requests cannot access state or act, reads private and uncached',()=>{
 const env=Object.fromEntries(['SystemRoot','TEMP','TMP','PATH','Path','HOME','USERPROFILE'].filter(k=>process.env[k]).map(k=>[k,process.env[k]]));env.TSX_DISABLE_CACHE='true';env.NODE_ENV='production';env.JWT_SECRET='unused-local-fixture-only';
 const child=spawnSync(process.execPath,['--import','tsx','--input-type=module','-e',`
  import assert from 'node:assert/strict';
  import {NextRequest} from 'next/server.js';
  import * as route from './app/api/the-last-summoners/route.ts';
  globalThis.fetch=()=>{throw Error('unexpected network access in QA')};
  const request=()=>new NextRequest('https://theadvenjo.online/api/the-last-summoners');
  assert.equal((await route.GET(request())).status,503);
  process.env.LAST_SUMMONERS_ENABLED='1';
  assert.equal((await route.GET(request())).status,503);process.env.LAST_SUMMONERS_BETA_PASSWORD='fixture-password';process.env.LAST_SUMMONERS_BETA_SECRET='x'.repeat(64);const unauth=await route.GET(request());assert.equal(unauth.status,403);assert.match(unauth.headers.get('cache-control'),/private.*no-store/);
  const res=await route.POST(new NextRequest('https://theadvenjo.online/api/the-last-summoners',{method:'POST'}));assert.equal(res.status,403);
  const body=await res.json();assert.deepEqual(Object.keys(body),['error']);
  console.log('route contracts OK');
 `],{encoding:'utf8',cwd:fileURLToPath(root),env,timeout:30000});
 assert.equal(child.status,0,child.stderr+child.stdout);assert.ok(child.stdout.includes('route contracts OK'));
});
test('new players can access a real first floor; higher floor and underpower are distinct gates, losing or retreating gives no loot',()=>{
 for(const spec of SPECIES){
   const s=makeHome([spec.id],1);assert.throws(()=>act(s,{type:'enter',kind:'floor',id:2,mode:'manual'}),/locked/);
   s.highestFloor=14;assert.throws(()=>act(s,{type:'enter',kind:'floor',id:15,mode:'manual'}),/power_gate/);
   s.highestFloor=0;act(s,{type:'enter',kind:'floor',id:1,mode:'manual'});act(s,{type:'retreat'});
   assert.equal(s.run.phase,'retreat');assert.equal(s.lastReward,null);assert.equal(s.inventory.shards,0);
 }
 const s=makeHome(),m=[];act(s,{type:'enter',kind:'floor',id:1,mode:'manual'});
 act(s,{type:'tick'},s.run.deadline);for(const [i,u] of s.run.party.entries())u.hp=i?0:1; s.run.current=s.run.enemies[0].id; s.run.turnIndex=s.run.order.indexOf(s.run.current);
 m.push(...act(s,{type:'tick'},s.run.deadline).mail);
 assert.equal(s.run.phase,'lost');assert.equal(s.stats.losses,1);assert.equal(s.highestFloor,0);assert.equal(s.lastReward,null);assert.equal(m.length,0);
});

test('v3 portal schedule is private, deterministic, sparse, varied and cycle-bound',()=>{
 const s=makeHome([4],100);s.portalSeed='2b'.repeat(32);const first=Math.floor(ts/portalSlotMs)*portalSlotMs;
 const ids=new Set(),counts=new Set();let active=0,empty=0;
 for(let i=0;i<300;i++){const when=first+i*portalSlotMs;const slots=portalSchedule(s,when);counts.add(slots.length);
  assert.ok(slots.length<=2);assert.ok(unique(slots.map(p=>p.id)));
  assert.deepEqual(slots,portalSchedule(JSON.parse(JSON.stringify(s)),when));
  for(const p of slots){ids.add(p.id);assert.ok(p.start<p.end&&p.end<p.next&&p.power>0);
   const visible=portalsAt(s,p.start+1);assert.ok(visible.some(v=>v.id===p.id));assert.ok(visible.length<=2);active++;
   assert.ok(!JSON.stringify(publicState(s,p.start+1)).includes(s.portalSeed));assert.ok(!Object.hasOwn(publicState(s,p.start+1),'portalSeed'));
  }if(!slots.length)empty++;
 }
 assert.ok(ids.size>=4&&counts.size===3&&active>0&&empty>0);
 const p=findPortalSlot(s,PORTALS[0].id);assert.throws(()=>act(s,{type:'enter',kind:'portal',id:p.id,mode:'manual',cycle:p.cycle-1},p.start+1),/portal_closed/);
 assert.throws(()=>act(s,{type:'enter',kind:'portal',id:p.id,mode:'manual'},p.start+1),/portal_closed/);
 act(s,{type:'enter',kind:'portal',id:p.id,mode:'manual',cycle:p.cycle},p.start+1);assert.equal(s.run.cycle,p.cycle);
});
test('v3 unlimited care does not farm trust/stats or double reward, no old mana in the DTO, cooldown and one-turn guards remain',()=>{
 const s=makeHome([11],7),p=s.companions[0];const at=ts;
 const initial=p.trust;act(s,{type:'care',station:'bed'},at);assert.equal(p.trust,initial+2);
 for(let i=0;i<8;i++)assert.doesNotThrow(()=>act(s,{type:'care',station:'bed'},at+i+1));
 assert.equal(p.trust,initial+2);assert.equal(s.stats.care,1);assert.equal(s.daily.care.length,1);
 act(s,{type:'quest',id:'dailyCare'},at+50);assert.throws(()=>act(s,{type:'quest',id:'dailyCare'},at+51),/claimed/);
 act(s,{type:'care',station:'bed'},at+86400000);assert.equal(s.stats.care,2);assert.equal(p.trust,initial+4);
 const t=at+86400000+100;act(s,{type:'enter',kind:'floor',id:1,mode:'manual'},t);act(s,{type:'tick'},s.run.deadline);
 while(s.run.current.startsWith('e'))act(s,{type:'tick'},s.run.deadline);
 const r=s.run,actor=r.party.find(u=>u.id===r.current),id=r.turnId,when=r.turnReadyAt,target=r.enemies.find(u=>u.hp>0).id;actor.mana=0;
 const d=publicState(s,when).run.party.find(u=>u.id===actor.id);assert.ok(!Object.hasOwn(d,'mana'));assert.ok(d.skills.every(x=>x.cost===0));
 assert.throws(()=>act(s,{type:'act',skill:'attack',target:actor.id,turnId:id},when),/target/);
 const prior=structuredClone(s);actor.cd.strike=1;assert.throws(()=>act(s,{type:'act',skill:'strike',target,turnId:id},when),/skill_unavailable/);actor.cd.strike=0;
 act(s,{type:'act',skill:'strike',target,turnId:id},when);assert.equal(s.run.lastAction.actor,actor.id);assert.equal(s.run.lastAction.source,'manual');
 assert.throws(()=>act(s,{type:'act',skill:'strike',target,turnId:id},when+1),/changed|not_ready/);
 assert.ok(!Object.hasOwn(publicState(s,when+1).run.party.find(u=>u.id===actor.id),'mana'));
});
test('v3 0054 mail: opening and claiming are independent transactions, replay cannot duplicate attachments or expose another mailbox',async()=>{
 await runInMemory(async({db,people:[a,b],read,write})=>{
  const service=createRpgService({read,write},{now:async()=>ts,random:opt.random,seed:opt.seed});
  async function play(p){let s=await service.state(p);for(const x of [{type:'intro',choice:'accept'},select])s=await service.mutate(p,op(s.revision,x));s=await service.mutate(p,op(s.revision,{type:'name',companionId:s.companions[0].id,name:'Hero'}));return s;}
  let sa=await play(a),sb=await play(b);const welcome=sa.mail.find(m=>m.kind==='welcome');assert.ok(welcome&&!welcome.read&&!welcome.claimed);
  sa=await service.mutate(a,op(sa.revision,{type:'readMail',id:welcome.id}));assert.equal(sa.mail.find(m=>m.id===welcome.id).read,true);assert.equal(sa.mail.find(m=>m.id===welcome.id).claimed,false);
  await assert.rejects(service.mutate(a,op(sa.revision,{type:'claimMail',id:welcome.id})),/no_reward/);assert.equal((await service.state(a)).revision,sa.revision);
  sa=await service.mutate(a,op(sa.revision,{type:'calendar'}));const gift=sa.mail.find(m=>m.kind==='calendar');assert.ok(gift&&!gift.read&&!gift.claimed);
  const inv=structuredClone(sa.inventory);const readOp=op(sa.revision,{type:'readMail',id:gift.id});sa=await service.mutate(a,readOp);
  assert.deepEqual(sa.inventory,inv);assert.ok(sa.mail.find(m=>m.id===gift.id).read&&!sa.mail.find(m=>m.id===gift.id).claimed);
  assert.equal((await service.mutate(a,readOp)).replayed,true);
  await assert.rejects(service.mutate(b,op(sb.revision,{type:'readMail',id:gift.id})),/not_found/);
  await assert.rejects(service.mutate(b,op(sb.revision,{type:'claimMail',id:gift.id})),/not_found/);
  assert.equal((await service.state(b)).revision,sb.revision);assert.ok(!(await service.state(b)).mail.some(m=>m.id===gift.id));
  const claim=op(sa.revision,{type:'claimMail',id:gift.id});sa=await service.mutate(a,claim);assert.ok(sa.mail.find(m=>m.id===gift.id).claimed);const g=gift.payload.core;
  assert.equal(sa.inventory.cores[g.element][g.tier],inv.cores[g.element][g.tier]+g.qty);assert.equal(sa.inventory.shards,inv.shards+gift.payload.shards);assert.equal((await service.mutate(a,claim)).replayed,true);
  await assert.rejects(service.mutate(a,op(sa.revision,{type:'claimMail',id:gift.id})),/claimed/);
  const stored=(await service.state(a));assert.deepEqual(stored.inventory,sa.inventory);
 });
});
