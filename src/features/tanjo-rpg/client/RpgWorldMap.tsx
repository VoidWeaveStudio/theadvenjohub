'use client';

import {useState} from 'react';
import {Compass,House,Landmark,Mountain,Orbit,Flame,Check,Lock,ChevronLeft,Swords} from 'lucide-react';
import {regionText} from '../../tanjo-pets/client/adventure-i18n.js';
import {FLOORS} from '../shared/catalog.mjs';
import {bossName} from '../shared/content-names.mjs';
import {rewardFor} from '../shared/balance.mjs';
import {STARTER_RIFT,STARTER_REWARD} from '../shared/starter.mjs';
import type {StarterData} from './StarterQuests';

type Portal={id:string;status:string;power:number;end:number;next:number;element:string;difficulty:number;recommended?:number;mapX?:number;mapY?:number;cycle:number};
type Mode='manual'|'auto';
type Props={locale:string;tr:(key:string)=>string;data:{portals:Portal[];teamPower:number;starter?:StarterData|null;greatDungeonUnlocked?:boolean};busy:boolean;now:number;mode:Mode;setMode:(m:Mode)=>void;onEnter:(id:string,kind:'portal'|'breach',cycle:number)=>void;onEnterStarter:()=>void;onHome:()=>void;onTownHall:()=>void;onReward:()=>void;onJournal:()=>void;onDungeon:()=>void};
const regions:Record<string,{key:string;x:number;y:number}>={p1:{key:'whisperwood',x:22,y:24},p2:{key:'sky',x:83,y:19},p3:{key:'ruins',x:22,y:65},p4:{key:'crystal',x:82,y:65},p5:{key:'ruins',x:52,y:73}};
const period=(ms:number)=>{const n=Math.max(0,Math.ceil(ms/1000));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')};
const between=(n:number|undefined,d:number)=>typeof n==='number'&&Number.isFinite(n)?Math.max(5,Math.min(95,n)):d;
const stateAt=(p:Portal,now:number)=>now>=p.next?'closed':p.status==='breach'||p.status==='open'&&now>=p.end?'breach':p.status;
function ModeSelector({mode,setMode,tr}:{mode:Mode;setMode:(m:Mode)=>void;tr:(k:string)=>string}){return <div className="rpg-map-mode" role="group" aria-label={tr('chooseAction')}><button type="button" aria-pressed={mode==='manual'} onClick={()=>setMode('manual')}>{tr('manual')}</button><button type="button" aria-pressed={mode==='auto'} onClick={()=>setMode('auto')}>{tr('auto')}</button></div>}
export function RpgWorldMap({locale,tr,data,busy,now,mode,setMode,onEnter,onEnterStarter,onHome,onTownHall,onReward,onJournal,onDungeon}:Props){
 const stage=data.starter?.stage;
 const [selected,setSelected]=useState<string>(stage==='mentor'?'settlement':stage==='surface'||stage==='surfaceReward'?STARTER_RIFT.id:'home');
 const tutorial=!!data.starter,trainingStatus=stage==='mentor'?'locked':stage==='surface'?'open':'done',selectedTutorial=tutorial&&selected===STARTER_RIFT.id;
 const table=(regionText as Record<string,Record<string,{name:string;tagline:string}>>)[locale]??regionText.en;
 const active=data.portals.filter(p=>['open','breach'].includes(stateAt(p,now)));
 const portal=active.find(p=>p.id===selected);const status=portal?stateAt(portal,now):'closed',breach=status==='breach',gate=portal?(breach?Math.floor(portal.power*.8):portal.power):0;
 const selectedStatic=selected==='settlement'?'settlement':'home';
 const portalLabel=(p:Portal)=>bossName(p.id,true,locale);
 return <div className="rpg-map" data-world-map>
 <header className="rpg-map-heading"><span><Compass size={18} aria-hidden/>{tr('mapDescription')}</span><span>{tr('teamPower')}: <b>{data.teamPower}</b></span></header>
 <div className="rpg-map-art">
 <img src="/tanjo-pets-assets/adventure/world-map.webp" alt="" draggable={false} decoding="async"/>
 <button type="button" data-map-dungeon className="rpg-map-pin rpg-map-dungeon" style={{left:'48%',top:'18%'}} aria-label={tr('mapDungeon')} data-locked={data.greatDungeonUnlocked===false} title={data.greatDungeonUnlocked===false?tr('starter_locked'):tr('mapDungeon')} onClick={onDungeon}><Mountain size={22} aria-hidden/><span>{tr('mapDungeon')}</span></button>
 <button type="button" data-pin="home" className="rpg-map-pin rpg-map-home" style={{left:'50%',top:'43%'}} aria-label={tr('mapHome')} aria-pressed={selected==='home'} onClick={()=>setSelected('home')}><House size={21} aria-hidden/><span>{tr('mapHome')}</span></button>
 <button type="button" data-pin="settlement" data-quest-marker={data.starter?.stage==='mentor'?'mentor':undefined} className="rpg-map-pin rpg-map-settlement" style={{left:'61%',top:'53%'}} aria-label={tr('townHall')} aria-pressed={selected==='settlement'} onClick={()=>setSelected('settlement')}><Landmark size={19} aria-hidden/><span>{tr('townHall')}</span></button>
 {tutorial&&<button type="button" data-pin={STARTER_RIFT.id} data-quest-marker="rift" data-rift={trainingStatus} className="rpg-map-pin rpg-map-rift" style={{left:STARTER_RIFT.mapX+'%',top:STARTER_RIFT.mapY+'%'}} aria-label={tr('trainingRift')} aria-pressed={selectedTutorial} onClick={()=>setSelected(STARTER_RIFT.id)}>{trainingStatus==='locked'?<Lock size={22} aria-hidden/>:trainingStatus==='done'?<Check size={22} aria-hidden/>:<Orbit size={22} aria-hidden/>}<span>{tr('trainingRift')}</span></button>}
 {active.map(p=>{const r=regions[p.id]??{x:50,y:70};const st=stateAt(p,now);return <button key={p.id+':'+(p.cycle??p.end)} type="button" data-pin={p.id} data-rift={st} className="rpg-map-pin rpg-map-rift" style={{left:between(p.mapX,r.x)+'%',top:between(p.mapY,r.y)+'%'}} aria-label={portalLabel(p)+' · '+tr(st)} title={portalLabel(p)} aria-pressed={p.id===selected} onClick={()=>setSelected(p.id)}><Orbit size={22} aria-hidden/><span>{portalLabel(p)}</span></button>})}
 </div>
 <div className="rpg-map-regions" aria-label={tr('chooseLocation')}>
 <button type="button" onClick={onDungeon}><Mountain size={18} aria-hidden/>{tr('mapDungeon')}</button>
 <button type="button" aria-pressed={selected==='home'} onClick={()=>setSelected('home')}><House size={16} aria-hidden/>{tr('mapHome')}</button>
 <button type="button" aria-pressed={selected==='settlement'} onClick={()=>setSelected('settlement')}><Landmark size={16} aria-hidden/>{tr('townHall')}</button>
 {tutorial&&<button type="button" data-rift={trainingStatus} aria-pressed={selectedTutorial} onClick={()=>setSelected(STARTER_RIFT.id)}>{trainingStatus==='locked'?<Lock size={16} aria-hidden/>:trainingStatus==='done'?<Check size={16} aria-hidden/>:<Orbit size={16} aria-hidden/>}{tr('trainingRift')}</button>}
 {active.map(p=><button key={p.id} type="button" data-rift={stateAt(p,now)} aria-pressed={selected===p.id} onClick={()=>setSelected(p.id)}><Orbit size={16} aria-hidden/>{portalLabel(p)}</button>)}</div>
 <section className="rpg-map-selection" aria-live="polite" data-selected-rift={selectedTutorial?STARTER_RIFT.id:portal?.id??''}>
 {selectedTutorial?<><div><h3><Flame size={18} aria-hidden/>{tr('trainingRift')} <span data-portal-state={trainingStatus}>{tr(trainingStatus==='done'?'questCompleted':trainingStatus)}</span></h3><p>{tr(trainingStatus==='locked'?'trainingRiftLockedHint':trainingStatus==='open'?'hint_surface':stage==='surfaceReward'?'hint_surfaceReward':'questCompleted')}</p>{trainingStatus!=='done'&&<p>{tr('recommendedLevel')} 1 | {tr('baseReward')}: {STARTER_REWARD.xp} XP + {STARTER_REWARD.shards} {tr('shards')}</p>}</div><div className="rpg-map-actions">{trainingStatus==='open'?<><ModeSelector mode={mode} setMode={setMode} tr={tr}/><button type="button" data-enter-starter disabled={busy||data.teamPower<STARTER_RIFT.power} onClick={onEnterStarter}>{tr('enter')}</button></>:trainingStatus==='locked'?<button type="button" data-map-mentor onClick={onTownHall}><Landmark size={17} aria-hidden/>{tr('townHallMentor')}</button>:stage==='surfaceReward'?<button type="button" onClick={onReward}>{tr('mail')}</button>:<button type="button" onClick={onJournal}>{tr('openJournal')}</button>}</div></>:portal?<><div><h3><Flame size={18} aria-hidden/>{portalLabel(portal)} <span data-portal-state={status}>{tr(status)}</span></h3><small>{regions[portal.id]?table[regions[portal.id].key]?.name+' · '+table[regions[portal.id].key]?.tagline:''}</small><p>{tr('recommendedLevel')} {portal.recommended??1} · {tr('gate')} {gate} · {tr('remaining')} {period((breach?portal.next:portal.end)-now)}</p></div><div className="rpg-map-actions"><ModeSelector mode={mode} setMode={setMode} tr={tr}/><button type="button" data-enter-rift disabled={busy||data.teamPower<gate||!['open','breach'].includes(status)} onClick={()=>onEnter(portal.id,breach?'breach':'portal',portal.cycle)}>{tr('enter')}</button></div></>:<><div><h3>{selectedStatic==='settlement'?tr('townHall'):tr('mapHome')}</h3>{selectedStatic==='settlement'&&stage==='mentor'&&<small>{tr('hint_mentor')}</small>}{!active.length&&!tutorial&&<small>{tr('noActiveRifts')}</small>}</div><div className="rpg-map-actions"><button type="button" data-map-mentor={selectedStatic==='settlement'?true:undefined} onClick={selectedStatic==='settlement'?onTownHall:onHome}>{selectedStatic==='settlement'?<Landmark size={17} aria-hidden/>:<House size={17} aria-hidden/>}{selectedStatic==='settlement'?tr(tutorial?'townHallMentor':'openJournal'):tr('returnHome')}</button><button type="button" onClick={onDungeon}><Mountain size={17} aria-hidden/>{tr('dungeonMap')}</button></div></>}
 </section>
 </div>
}
type DungeonProps={locale:string;tr:(key:string)=>string;data:{greatDungeonUnlocked?:boolean;teamPower:number;highestFloor:number;summoner:{level:number};team:string[];companions:{id:string;level:number}[]};busy:boolean;mode:Mode;setMode:(m:Mode)=>void;onEnter:(id:number)=>void;onBack:()=>void};
export function RpgDungeonMap({locale,tr,data,busy,mode,setMode,onEnter,onBack}:DungeonProps){
 const [selected,setSelected]=useState(Math.min(15,data.highestFloor+1));const floor=FLOORS.find(f=>f.id===selected)??FLOORS[0],locked=data.greatDungeonUnlocked===false||floor.id>data.highestFloor+1,weak=data.teamPower<floor.power;const levels=[data.summoner.level,...data.team.flatMap(id=>{const p=data.companions.find(c=>c.id===id);return p?[p.level]:[]})],partyLevel=Math.max(1,Math.round(levels.reduce((a,b)=>a+b,0)/levels.length)),base=rewardFor({difficulty:floor.id,partyLevel});
 return <div className="rpg-dungeon-map" data-dungeon-map>
 <header className="rpg-dungeon-heading"><button type="button" onClick={onBack}><ChevronLeft size={17} aria-hidden/>{tr('map')}</button><span>{tr('teamPower')}: <b>{data.teamPower}</b></span></header>
 <div className="rpg-dungeon-path" aria-label={tr('dungeonMap')}>
 {FLOORS.map((f,i)=>{const done=f.id<=data.highestFloor,gated=data.greatDungeonUnlocked===false||f.id>data.highestFloor+1;return <button type="button" key={f.id} data-floor={f.id} data-theme={f.theme} data-floor-state={done?'done':gated?'locked':'open'} aria-pressed={selected===f.id} aria-label={tr('floor')+' '+f.id+' · '+bossName(f.id,false,locale)} onClick={()=>setSelected(f.id)}><span>{gated?<Lock size={18} aria-hidden/>:done?<Check size={20} aria-hidden/>:<Swords size={20} aria-hidden/>}</span><b>{f.id}</b><small>{tr('floor')}</small><i aria-hidden>{i+1===FLOORS.length?'◆':'›'}</i></button>})}
 </div>
 <section className="rpg-dungeon-details" data-floor-details={floor.id}><div><h3>{tr('floor')} {floor.id} · {bossName(floor.id,false,locale)}</h3><p>{tr(floor.element)} · {tr('recommendedLevel')} {floor.recommended} · {tr('gate')} {floor.power}</p><p>{tr('baseReward')}: {base.xp} XP · {base.shards} {tr('shards')}</p>{(locked||weak)&&<small className="rpg-dungeon-locked">{tr(data.greatDungeonUnlocked===false?'starter_locked':locked?'locked':'lockedError')}</small>}</div><div className="rpg-map-actions"><ModeSelector mode={mode} setMode={setMode} tr={tr}/><button type="button" data-enter-floor disabled={busy||locked||weak} onClick={()=>onEnter(floor.id)}>{tr('enter')}</button></div></section>
 </div>
}
