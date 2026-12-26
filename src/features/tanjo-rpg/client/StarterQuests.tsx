'use client';
import {Check,ScrollText,Map,Mail,Users,Mountain,Landmark} from 'lucide-react';
import {STARTER_STAGES} from '../shared/starter.mjs';

export type StarterData={stage:string;companionId:string};
type Props={starter:StarterData|null;tr:(key:string)=>string;level?:number;onOpen?:()=>void;onNavigate?:(panel:'map'|'mail'|'floors'|'collection')=>void};
export function StarterHud({starter,tr,onOpen}:Props){
 if(!starter||starter.stage==='complete')return null;
 return <button className="rpg-starter-hud" type="button" data-starter-hud={starter.stage} onClick={onOpen} aria-label={tr('openJournal')}><ScrollText size={22} aria-hidden/><span><small>{tr('starterTitle')}</small><strong>{tr('starter_'+starter.stage)}</strong></span></button>;
}
export function StarterJournal({starter,tr,level,onNavigate}:Props){
 if(!starter)return null;
 const pos=STARTER_STAGES.indexOf(starter.stage),done=starter.stage==='complete';
 const destination=starter.stage==='surfaceReward'?'mail':starter.stage==='floor1'?'floors':starter.stage==='evolve'?'collection':'map';
 const Icon=destination==='mail'?Mail:destination==='floors'?Mountain:destination==='collection'?Users:Map;
 return <section className="rpg-starter-journal" data-starter-stage={starter.stage}><header><ScrollText size={24} aria-hidden/><div><h3>{tr('starterTitle')}</h3><p>{tr('starter_'+starter.stage)}</p></div></header>
 <ol>{STARTER_STAGES.slice(0,-1).map((s,i)=><li key={s} data-step={s} data-quest-state={i<pos?'done':i===pos?'active':'locked'}><span>{i<pos?<Check size={16} aria-hidden/>:i+1}</span>{tr('starter_'+s)}{i===pos&&s==='evolve'&&<b>{Math.min(15,level??0)}/15</b>}</li>)}</ol>
 <p>{tr('hint_'+starter.stage)}</p>
 {!done&&onNavigate&&<button type="button" className="rpg-starter-action" onClick={()=>onNavigate(destination)}><Icon size={18} aria-hidden/>{tr(destination==='floors'?'dungeonMap':destination)}</button>}</section>;
}
export function StarterMentor({starter,tr,busy,accept,onJournal}:{starter:StarterData|null;tr:(key:string)=>string;busy:boolean;accept:()=>void;onJournal:()=>void}){
 if(!starter)return null;
 const active=starter.stage==='mentor';
 return <div className="rpg-mentor" data-starter-mentor><div className="rpg-mentor-emblem"><Landmark size={34} aria-hidden/></div><h3>{tr('mentorName')}</h3><p>{active?tr('mentorTalk'):tr('hint_'+starter.stage)}</p>{active?<button type="button" data-accept-starter disabled={busy} onClick={accept}>{tr('acceptMission')}</button>:<button type="button" onClick={onJournal}>{tr('openJournal')}</button>}</div>;
}
