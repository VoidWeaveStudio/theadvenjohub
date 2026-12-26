import { test } from 'node:test';
import assert from 'node:assert/strict';
import {newState,applyAction,publicState,portalSchedule,portalsAt,portalSlotMs,claimReward} from '../src/features/tanjo-rpg/server/engine.mjs';
import {requestSchema} from '../src/features/tanjo-rpg/server/protocol.mjs';
import {ELEMENTS,ENERGIES,FLOORS,PORTALS,SKILLS,SPECIES,xpThresholds} from '../src/features/tanjo-rpg/shared/catalog.mjs';
import {skillFor} from '../src/features/tanjo-rpg/shared/balance.mjs';
const t=1766620800000,seed='04'.repeat(32);
function home(level=100){const s=newState(t);s.intro='home';s.summoner.xp=xpThresholds[level-1];s.companions=[{id:'fixture',petId:11,name:'Fen',xp:xpThresholds[level-1],evolution:[15,40,70,100].filter(i=>i<=level).length,trust:0,creditEarned:false}];s.team=['fixture'];s.portalSeed=seed;return s;}
const runOpts={seed:()=> 'd3'.repeat(32),random:()=>.4};
const go=(s,a,when=t)=>applyAction(s,a,when,runOpts);
const live=s=>s.run&&['travel','combat'].includes(s.run.phase);
function run(s,a,when){go(s,a,when);const mail=[];let n=0;while(live(s)&&n++<600)mail.push(...go(s,{type:'tick'},s.run.deadline).mail);assert.ok(n<600);return mail;}
const pickRift=(s,after=t)=>{for(let i=0;i<48;i++){const p=portalSchedule(s,Math.floor(after/portalSlotMs)*portalSlotMs+i*portalSlotMs)[0];if(p&&p.start>=after)return p;}throw Error('no episodes');};
test('no mana or stamina in active battle or DTO; all 105 skills free, but ultimate and standard cooldowns persist',()=>{
 for(const p of [{id:0,role:'summoner'},...SPECIES])for(const a of SKILLS)assert.equal(skillFor(p.role,p.id,a.id).cost,0);
 const s=home(12);go(s,{type:'enter',kind:'floor',id:1,mode:'manual'});while(s.run.phase==='travel'||s.run.current.startsWith('e'))go(s,{type:'tick'},s.run.deadline);
 const r=s.run,u=r.party.find(x=>x.id===r.current);assert.equal(u.mana,undefined);u.mana=0;
 const snap=publicState(s,r.turnReadyAt).run.party.find(x=>x.id===u.id);assert.ok(!Object.hasOwn(snap,'mana'));assert.ok(snap.skills.find(x=>x.id==='strike').ready);assert.ok(snap.skills.find(x=>x.id==='ultimate').ready);
 const target=r.enemies[0].id,id=r.turnId;go(s,{type:'act',turnId:id,skill:'ultimate',target},r.turnReadyAt);
 assert.equal(u.mana,undefined);assert.ok(u.cd.ultimate>=4);assert.notEqual(r.turnId,id);assert.throws(()=>go(s,{type:'act',turnId:id,skill:'ultimate',target},r.turnReadyAt??t),/not_ready|changed/);
});
test('repeated room care freely succeeds, no duplicate trust/XP/stats or reward; next day eligible',()=>{
 const s=home(15),p=s.companions[0];const xp=p.xp;
 for(let i=0;i<100;i++)go(s,{type:'care',station:'hearth'},t+i);
 assert.equal(p.trust,2);assert.equal(s.stats.care,1);assert.equal(p.xp,xp);assert.deepEqual(s.daily.care,['hearth']);
 const reward=go(s,{type:'quest',id:'dailyCare'},t+200);assert.equal(reward.mail.length,1);
 assert.throws(()=>go(s,{type:'quest',id:'dailyCare'},t+201),/claimed/);
 go(s,{type:'care',station:'hearth'},t+86400000);assert.equal(p.trust,4);assert.equal(s.stats.care,2);assert.deepEqual(s.daily.care,['hearth']);
});
test('three distinct ritual energies remain required weights only; first summon receives private seed',()=>{
 const s=newState(t);go(s,{type:'intro',choice:'accept'});const a={type:'summon',elements:ELEMENTS.slice(0,3),energies:ENERGIES.slice(0,3)};go(s,a);assert.match(s.portalSeed,/^[0-9a-f]{64}$/);
 assert.deepEqual(s.companions[0].selection.energies,a.energies);assert.ok(!Object.hasOwn(publicState(s,t),'portalSeed'));assert.throws(()=>go(s,a),/summon_locked/);
});
test('random temporary rifts are stable server episodes, at most 2 visible, all five templates sampled over 7 days, no future leakage',()=>{
 const s=home(),seen=new Set(),counts=[0,0,0];const slots=7*24*60/30;let activeChecks=0;
 for(let i=0;i<slots;i++){const when=Math.floor(t/portalSlotMs)*portalSlotMs+i*portalSlotMs,episodes=portalSchedule(s,when);counts[episodes.length]++;assert.ok(episodes.length<=2);assert.equal(new Set(episodes.map(p=>p.id)).size,episodes.length);assert.deepEqual(episodes,portalSchedule(structuredClone(s),when));
 for(const p of episodes){seen.add(p.id);assert.ok(p.start>=when+60000&&p.start<=when+180000);assert.ok(p.end-p.start>=15*60000&&p.end-p.start<=20*60000);assert.ok(p.next-p.end>=4*60000&&p.next-p.end<=7*60000);assert.ok(p.next<=when+portalSlotMs);assert.ok(p.difficulty>=1&&p.difficulty<=5&&p.power>0);assert.ok(p.mapX>=0&&p.mapX<=100&&p.mapY>=0&&p.mapY<=100);
 assert.ok(!portalsAt(s,p.start-1).some(x=>x.id===p.id&&x.cycle===p.cycle));assert.equal(portalsAt(s,p.start).find(x=>x.id===p.id).status,'open');assert.equal(portalsAt(s,p.end).find(x=>x.id===p.id).status,'breach');assert.ok(!portalsAt(s,p.next).some(x=>x.id===p.id&&x.cycle===p.cycle));
 for(const at of [when,p.start,p.end,p.next-1]){const dto=publicState(s,at);assert.ok(dto.portals.length<=2);assert.ok(dto.portals.every(x=>['open','breach'].includes(x.status)));assert.ok(!Object.hasOwn(dto,'portalSeed'));activeChecks++;}
 }}
 assert.equal(seen.size,5);assert.ok(counts.every(n=>n>0));console.log('RIFT_SAMPLE '+JSON.stringify({slots,counts,templates:seen.size,activeChecks}));
 const legacy=home();delete legacy.portalSeed;const reloaded=structuredClone(legacy);reloaded.team=[];assert.deepEqual(portalSchedule(legacy,t),portalSchedule(reloaded,t));
});
test('only a current authorized rift cycle can be entered; closed, stale, early or repeat denied; breach reward once',()=>{
 const s=home(),p=pickRift(s),a={type:'enter',kind:'portal',id:p.id,cycle:p.cycle,mode:'auto'};
 assert.throws(()=>go(s,a,p.start-1),/portal_closed/);assert.throws(()=>go(s,{...a,cycle:p.cycle-1},p.start),/portal_closed/);assert.throws(()=>go(s,{type:'enter',kind:'portal',id:p.id,mode:'auto'},p.start),/portal_closed/);
 const mail=run(s,a,p.start),r=s.run;assert.equal(r.phase,'won');assert.equal(r.wave,2);assert.ok(r.finishedAt<p.end);assert.equal(mail.length,1);assert.ok(mail[0].payload.core);const xp=s.summoner.xp,shards=s.inventory.shards;assert.ok(shards>0);assert.throws(()=>go(s,{type:'tick'},r.finishedAt+1),/no_active/);assert.deepEqual([s.summoner.xp,s.inventory.shards],[xp,shards]);go(s,{type:'finish'},r.finishedAt+1);assert.equal(s.run,null);assert.ok(!portalsAt(s,r.finishedAt+1).some(x=>x.id===p.id));assert.throws(()=>go(s,a,r.finishedAt+1),/portal_closed/);
 const missed=home(),b={...a,kind:'breach'};go(missed,a,p.end-1);assert.equal(go(missed,{type:'tick'},p.end).mail.length,0);assert.equal(missed.run.phase,'breach');assert.equal(missed.inventory.shards,0);go(missed,{type:'finish'},p.end);const defense=run(missed,b,p.end+1);assert.equal(missed.run.phase,'won');assert.equal(missed.run.wave,0);assert.equal(defense.length,1);assert.equal(defense[0].payload.core,undefined);assert.ok(missed.inventory.shards<shards);const done=missed.run.finishedAt;go(missed,{type:'finish'},done+1);assert.throws(()=>go(missed,b,done+2),/portal_closed/);
});
test('ordinary floor replay has no entry energy cap, progress and rewards only on actual independent victories',()=>{
 const s=home(),a={type:'enter',kind:'floor',id:1,mode:'auto'};let cursor=t,keys=[];
 for(let i=0;i<3;i++){const before=s.inventory.shards,m=run(s,a,cursor);assert.equal(s.run.phase,'won');assert.ok(s.inventory.shards>before);assert.equal(m.length,1);keys.push(m[0].key);cursor=s.run.finishedAt+1;go(s,{type:'finish'},cursor);}
 assert.equal(new Set(keys).size,3);assert.equal(s.stats.wins,3);assert.equal(s.highestFloor,1);assert.throws(()=>go(s,{...a,id:15},cursor+1),/locked/);
});
test('plain letters are non-rewards; malicious rift/energy/turn fields rejected in strict mutation schema',()=>{
 const s=home(),before=structuredClone(s.inventory);for(const payload of [{},{text:'mail'},{shards:0}])assert.throws(()=>claimReward(s,payload),/no_reward/);assert.deepEqual(s.inventory,before);
 const env=action=>({revision:0,operationId:'02588e67-71b0-4385-9799-e69df9d0c9cf',action});const a={type:'enter',kind:'portal',id:'p1',cycle:1,mode:'manual'};assert.ok(requestSchema.safeParse(env(a)).success);for(const input of [{...a,cycle:-1},{...a,difficulty:1},{...a,portalSeed:seed},{type:'care',station:'hearth',energy:5},{type:'act',turnId:1,skill:'attack',target:'e0',mana:100}])assert.equal(requestSchema.safeParse(env(input)).success,false);
});
