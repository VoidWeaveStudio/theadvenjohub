import {applyAction as legacyAction,publicState as legacyPublic,arpgRooms,arpgSettle} from './engine.mjs';
import {createRun,advanceTo,input,snapshot,STEP_MS} from './arpg-simulation.mjs';
import {GameError} from './protocol.mjs';
const active=r=>r&&['travel','combat'].includes(r.phase),error=(code,status=409)=>{throw new GameError(code,status)};
function sync(s,now,mail){const r=s.run,c=r.combat;const until=r.expiresAt==null?now:Math.min(now,r.expiresAt);advanceTo(c,until);
 r.party=c.party;r.enemies=c.enemies;r.wave=c.room;r.mode=c.mode;r.deadline=c.clock+STEP_MS;
 const used=c.partyActions??0;if(used>(r.statsActions??0)){s.stats.skills+=used-(r.statsActions??0);r.statsActions=used}
 if(c.status==='running'&&r.expiresAt!==null&&now>=r.expiresAt){arpgSettle(s,'breach',r.expiresAt,mail);return}
 if(c.status!=='running')arpgSettle(s,c.status==='expired'?'lost':c.status,c.finishedAt,mail);
}
export function applyArpgAction(s,a,now,opts={}){
 if(a.type==='enter'){const result=legacyAction(s,a,now,opts);const r=s.run,rooms=arpgRooms(r);r.combat=createRun({party:r.party,rooms,seed:r.seed,startAt:now,mode:r.mode,runId:r.runId});r.phase='combat';r.mode=r.combat.mode;r.wave=0;r.party=r.combat.party;r.enemies=r.combat.enemies;r.deadline=now+STEP_MS;r.current=null;r.order=[];r.turnId=0;r.turnReadyAt=null;r.turnWindowMs=null;r.manualDeadline=null;r.log=[];r.seq=0;r.lastEvent=null;return result}
 const r=s.run;if(!r?.combat){if(['move','aim','cancelInput'].includes(a.type))error('no_active');return legacyAction(s,a,now,opts)}
 if(!active(r)){if(a.type==='tick')return {event:{kind:'tick'},mail:[]};return legacyAction(s,a,now,opts)}
 const mail=[];sync(s,now,mail);if(!active(r))return {event:{kind:'completed'},mail};
 if(a.type==='tick')return {event:{kind:'tick'},mail};
 if(a.type==='act')error('turn_protocol_disabled',400);
 let cmd=null;if(a.type==='mode')cmd={type:'mode',mode:a.mode};else if(a.type==='move')cmd={type:'move',x:a.x,z:a.z};else if(a.type==='aim')cmd={type:'attack',skill:a.skill,target:a.target};else if(a.type==='cancelInput')cmd={type:'cancel'};else if(a.type==='retreat')cmd={type:'retreat'};
 if(!cmd){if(['readMail'].includes(a.type))return {event:{kind:a.type},mail};error('active')}
 try{input(r.combat,cmd,now)}catch(e){error(e.message==='bad_clock'?'state_invalid':'invalid_request',400)}
 sync(s,now,mail);return {event:{kind:a.type},mail};
}
export function arpgPublicState(s,now){if(!s.run?.combat)return legacyPublic(s,now);const r=s.run,c=r.combat;const out=legacyPublic({...s,run:null},now);const dto=snapshot(c);out.run={runId:r.runId,kind:r.kind,id:r.id,name:r.name,theme:r.theme,element:r.element,difficulty:r.difficulty,recommended:r.recommended,cycle:r.cycle,expiresAt:r.expiresAt,phase:r.phase,mode:r.mode,wave:r.wave,deadline:active(r)?r.deadline:null,startedAt:r.startedAt,finishedAt:r.finishedAt??null,combat:dto,party:dto.party,enemies:dto.enemies,seq:dto.seq,lastEvent:dto.events.at(-1)??null};return out}
