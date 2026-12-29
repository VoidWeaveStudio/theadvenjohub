import {createHmac} from 'node:crypto';
import {skillFor,matchup} from '../shared/balance.mjs';
export const STEP_MS=100, MAX_MS=15*60_000;
const moves=['attack','strike','heal','ward','ultimate'];
const active=r=>r.status==='running',living=a=>a.filter(u=>u.hp>0);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const find=(r,id)=>[...r.party,...r.enemies].find(u=>u.id===id);
const point=(x,z)=>({x,z});
const reject=code=>{throw new Error(code)};
const interval={attack:1100,strike:4000,heal:6500,ward:7000,ultimate:12000};
const hitRange={attack:1.65,strike:5,heal:6,ward:6,ultimate:5};
const seedRoll=(r)=>createHmac('sha256',Buffer.from(r.seed,'hex')).update(String(r.counter++)).digest().readUInt32BE(0)/4294967296;
const row=(u,pos)=>({...u,...pos,readyAt:Object.fromEntries(moves.map(k=>[k,0])),nextActionAt:0,guardUntil:0,boostUntil:0,burnUntil:0,burnNext:0,goal:null,target:null,command:null});
const log=(r,kind,data={})=>{r.events.push({seq:++r.seq,at:r.clock,kind,...data});if(r.events.length>160)r.events.shift()};
const area=r=>({lo:r.room*24-8,hi:(r.room+1)*24-6});
function legal(r,x,z){if(!Number.isFinite(x)||!Number.isFinite(z))return false;const a=area(r);return Math.abs(x)<=5 && z>=a.lo && z<=a.hi}
const walk=(u,goal,speed,stop=0)=>{const d=distance(u,goal),step=Math.min(Math.max(0,d-stop),speed*STEP_MS/1000);if(d>0&&step){u.x+=step*(goal.x-u.x)/d;u.z+=step*(goal.z-u.z)/d}return d<=stop+.15};
const spec=(u,k)=>skillFor(u.role,u.petId??0,k);
const ready=(r,u,k)=>r.clock>=u.nextActionAt&&r.clock>=u.readyAt[k]&&(k!=='ultimate'||u.level>=5);
const isEnemy=u=>u.side==='enemy';
const weakest=list=>living(list).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp||a.id.localeCompare(b.id))[0];
const closest=(u,list)=>living(list).sort((a,b)=>distance(u,a)-distance(u,b)||a.hp-b.hp||a.id.localeCompare(b.id))[0];
function own(r,u){return isEnemy(u)?r.enemies:r.party}
function foes(r,u){return isEnemy(u)?r.party:r.enemies}
function damage(r,u,v,m,fx,skill){if(v.hp<=0)return;let n=Math.round(u.atk*m*matchup(u.element,v.element)*100/(100+v.armor)*(r.clock<v.guardUntil?.65:1)*(r.clock<u.boostUntil?1.25:1)*(seedRoll(r)<.08?1.5:1));n=Math.min(v.hp,Math.max(1,n));v.hp-=n;log(r,'attack',{actor:u.id,target:v.id,damage:n,skill});if(fx==='drain')u.hp=Math.min(u.maxHp,u.hp+Math.floor(n*.32));if(fx==='burn'&&v.hp>0){if(r.clock>=v.burnUntil)v.burnNext=r.clock+1000;v.burnUntil=r.clock+3000}if(v.hp<=0){v.command=null;log(r,'death',{target:v.id})}}
function perform(r,u,k,v){if(!ready(r,u,k)||!v||v.hp<=0||distance(u,v)>hitRange[k]+.06)return false;
 const s=spec(u,k),same=u.side===v.side;if(!s||same!==(s.target==='ally'))return false;
 u.readyAt[k]=r.clock+interval[k];u.nextActionAt=r.clock+650;if(u.side==='party')r.partyActions++;
 if(s.target==='ally'){if(k==='heal'||(k==='ultimate'&&u.role==='healer')){const n=Math.min(v.maxHp-v.hp,Math.round(u.atk*s.multiplier));v.hp+=n;log(r,'heal',{actor:u.id,target:v.id,heal:n,skill:k})}else {if(s.effect==='boost')v.boostUntil=r.clock+4500;else v.guardUntil=r.clock+4500;log(r,'support',{actor:u.id,target:v.id,skill:k})}if(s.effect==='cleanse')v.burnUntil=0}
 else{damage(r,u,v,s.multiplier,s.effect,k);if(s.effect==='aoe')for(const w of living(foes(r,u)))if(w.id!==v.id&&distance(w,v)<=2.5)damage(r,u,w,s.multiplier*.42,s.effect,k)}
 return true
}
function choose(r,u){const low=weakest(own(r,u)),foe=closest(u,foes(r,u));if(!low)return null;
 if(u.role==='healer'&&low.hp/low.maxHp<=.5){if(ready(r,u,'heal'))return {skill:'heal',target:low.id};if(ready(r,u,'ultimate')&&spec(u,'ultimate').target==='ally')return {skill:'ultimate',target:low.id}}
 if(u.role==='guardian'&&low.hp/low.maxHp<=.65&&low.guardUntil<=r.clock&&ready(r,u,'ward'))return {skill:'ward',target:low.id};
 if(u.role==='summoner'&&low.hp/low.maxHp<=.45&&ready(r,u,'heal'))return {skill:'heal',target:low.id};
 if(!foe)return null;
 for(const k of ['ultimate','strike','attack'])if(ready(r,u,k)&&spec(u,k).target==='enemy')return {skill:k,target:foe.id};
 return {skill:'attack',target:foe.id}
}
function targetAction(r,u,cmd){const v=find(r,cmd.target);if(!v||v.hp<=0||v.side===u.side!==(spec(u,cmd.skill)?.target==='ally')){u.command=null;return}
 if(distance(u,v)>hitRange[cmd.skill]){walk(u,v,isEnemy(u)?2.2:u.id==='s'?4.2:3.6,hitRange[cmd.skill]-.09);return}
 if(perform(r,u,cmd.skill,v)&&u.id==='s'&&r.mode==='manual'&&cmd.skill!=='attack')u.command=null
}
function roomEnemies(r){const room=r.rooms[r.room],base=r.room*24;return room.map((u,i)=>row({...u,id:'e'+r.room+'_'+i,side:'enemy'},point((i-(room.length-1)/2)*2.8,base+7+(i%2)*1.25)))}
export function createRun({party,rooms,seed,startAt,mode='manual',runId}){if(!Array.isArray(party)||party[0]?.id!=='s'||party.length>4||!Array.isArray(rooms)||!rooms.length||rooms.length>3||rooms.some(a=>!Array.isArray(a)||!a.length||a.length>4)||!/^[a-f0-9]{64}$/i.test(seed)||!Number.isSafeInteger(startAt)||!['manual','auto'].includes(mode))reject('bad_run'); 
 const r={version:1,runId,startedAt:startAt,clock:startAt,room:0,status:'running',mode,party:party.map((u,i)=>row({...u,side:'party'},point(i===0?0:i%2?1:-1,-5-i*.45))),rooms:structuredClone(rooms),enemies:[],seed,counter:0,seq:0,partyActions:0,events:[],lastInputAt:startAt,cleared:0};r.enemies=roomEnemies(r);log(r,'start');return r
}
function finish(r,reason){if(!active(r))return;r.status=reason;r.finishedAt=r.clock;for(const u of r.party){u.command=null;u.goal=null}log(r,reason)}
function advanceRoom(r){if(living(r.enemies).length)return;const hero=r.party[0];if(r.cleared<=r.room){r.cleared=r.room+1;log(r,'room_cleared',{room:r.room})}
 if(r.room===r.rooms.length-1){finish(r,'won');return}
 const exit=point(0,(r.room+1)*24-6);
 if(r.mode==='auto')hero.goal=exit;
 if(distance(hero,exit)>0.4)return;
 r.room++;r.enemies=roomEnemies(r);hero.goal=null;hero.command=null;for(const p of r.party)p.command=null;log(r,'room_enter',{room:r.room});
}
function step(r){const hero=r.party[0];if(r.clock-r.startedAt>=MAX_MS){finish(r,'expired');return}
 if(hero.hp<=0){finish(r,'lost');return}
 for(const u of [...r.party,...r.enemies])if(u.hp>0&&u.burnUntil>=r.clock&&u.burnNext>0&&u.burnNext<=r.clock){u.burnNext+=1000;u.hp=Math.max(0,u.hp-Math.max(1,Math.round(u.maxHp*.035)));log(r,'burn',{target:u.id});if(u.hp===0)log(r,'death',{target:u.id})}
 if(hero.hp<=0){finish(r,'lost');return}
 for(const u of [...r.party,...r.enemies]){
  if(u.hp<=0)continue;
  if(u.id==='s'&&r.mode==='manual'){if(u.command)targetAction(r,u,u.command);else if(u.goal&&walk(u,u.goal,4.2))u.goal=null;continue}
  const ai=choose(r,u);if(ai){if(u.side==='party'&&u.id!=='s'&&distance(u,hero)>9){walk(u,hero,3.8,2.4);continue}targetAction(r,u,ai);continue}
  if(isEnemy(u))continue;
  if(u.id==='s'){if(u.goal&&walk(u,u.goal,4.2))u.goal=null}
  else if(distance(u,hero)>2.5)walk(u,hero,3.8,2)
 }
 if(hero.hp<=0){finish(r,'lost');return}advanceRoom(r);
}
export function advanceTo(r,now){if(!Number.isSafeInteger(now)||now<r.clock)reject('bad_clock');const end=Math.min(now,r.startedAt+MAX_MS);while(active(r)&&r.clock+STEP_MS<=end){r.clock+=STEP_MS;step(r)}return r}
export function input(r,command,serverNow){advanceTo(r,serverNow);if(!active(r))return r;
 const hero=r.party[0];if(command?.type==='mode'){if(!['manual','auto'].includes(command.mode))reject('bad_mode');r.mode=command.mode;hero.goal=null;hero.command=null;log(r,'mode',{mode:r.mode});return r}
 if(command?.type==='retreat'){finish(r,'retreat');return r}
 if(r.mode!=='manual')reject('not_manual');if(command?.actor!==undefined&&command.actor!=='s')reject('companion_autonomous');
 if(command?.type==='move'){if(!legal(r,command.x,command.z))reject('invalid_destination');hero.command=null;hero.goal=point(command.x,command.z)}
 else if(command?.type==='attack'){if(!moves.includes(command.skill))reject('invalid_skill');const v=find(r,command.target),s=spec(hero,command.skill);if(!v||v.hp<=0||(v.side===hero.side)!==(s.target==='ally'))reject('invalid_target');if(command.skill==='ultimate'&&hero.level<5)reject('locked_skill');hero.goal=null;hero.command={skill:command.skill,target:v.id}}
 else if(command?.type==='cancel'){hero.goal=null;hero.command=null}
 else reject('invalid_input');r.lastInputAt=serverNow;return r
}
export function snapshot(r){const {seed,counter,rooms,...out}=r;return structuredClone(out)}
