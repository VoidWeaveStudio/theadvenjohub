'use client';
import {Check,ScrollText,Map,Mail,Users,Mountain,Landmark,Eye,EyeOff,Pin,PinOff} from 'lucide-react';
import {STARTER_STAGES} from '../shared/starter.mjs';
import {activeTrackedQuests} from '../shared/quest-journal.mjs';

export type StarterData={stage:string;companionId:string};
export type QuestVisibility='tracked'|'untracked'|'hidden';
export type QuestEntry={id:string;title:string;objective:string;kind:string;progress:number;target:number;complete:boolean;claimed:boolean;visibility:QuestVisibility;xp?:number;shards?:number};
type Props={starter:StarterData|null;tr:(key:string)=>string;level?:number;onNavigate?:(panel:'map'|'mail'|'floors'|'collection')=>void;entry:QuestEntry;busy:boolean;onVisibility:(id:string,visibility:QuestVisibility)=>void};
type QuestProgressData={starter:StarterData|null;questVisibility?:Record<string,QuestVisibility>;daily:{clears:number;portals:number;care:string[];claimed:string[]};storyClaimed:string[];highestFloor:number};
export function QuestVisibilityControls({entry,tr,busy,onVisibility}:{entry:QuestEntry;tr:(key:string)=>string;busy:boolean;onVisibility:(id:string,visibility:QuestVisibility)=>void}){
 const tracked=entry.visibility==='tracked',hidden=entry.visibility==='hidden';
 return <div className="rpg-quest-visibility" data-quest-visibility={entry.visibility}>
 {hidden?<button type="button" className="rpg-secondary" data-quest-restore disabled={busy} onClick={()=>onVisibility(entry.id,'untracked')}><Eye size={16} aria-hidden/>{tr('questRestore')}</button>:<><button type="button" className="rpg-secondary" data-quest-track aria-pressed={tracked} disabled={busy} onClick={()=>onVisibility(entry.id,tracked?'untracked':'tracked')}>{tracked?<PinOff size={16} aria-hidden/>:<Pin size={16} aria-hidden/>}{tr(tracked?'questUntrack':'questTrack')}</button><button type="button" className="rpg-secondary" data-quest-hide disabled={busy} onClick={()=>onVisibility(entry.id,'hidden')}><EyeOff size={16} aria-hidden/>{tr('questHide')}</button></>}
 </div>;
}
export function QuestStatus({entry,tr}:{entry:QuestEntry;tr:(key:string)=>string}){
 return <div className="rpg-quest-status"><span data-quest-progress={entry.complete?'completed':'incomplete'}>{entry.complete?<Check size={14} aria-hidden/>:null}{tr(entry.complete?'questCompleted':'questIncomplete')}</span>{entry.visibility!=='untracked'&&<span data-quest-mode={entry.visibility}>{tr(entry.visibility==='tracked'?'questTracked':'questHidden')}</span>}{entry.complete&&!entry.claimed&&<span data-quest-reward>{tr('questReadyReward')}</span>}</div>;
}
export function StarterHud({data,tr,onOpen}:{data:QuestProgressData;tr:(key:string)=>string;onOpen:()=>void}){
 const tracked=activeTrackedQuests(data) as QuestEntry[];
 if(!tracked.length)return null;
 return <button className="rpg-starter-hud rpg-quest-hud" type="button" data-starter-hud={data.starter?.stage} data-tracked-count={tracked.length} onClick={onOpen} aria-label={tr('openJournal')}><ScrollText size={22} aria-hidden/><span><small>{tr('questTracked')}</small>{tracked.slice(0,2).map(q=><strong key={q.id}>{tr(q.objective)}{q.kind==='starter'?'':' · '+q.progress+'/'+q.target}</strong>)}{tracked.length>2&&<small>+{tracked.length-2}</small>}</span></button>;
}
export function StarterJournal({starter,tr,level,onNavigate,entry,busy,onVisibility}:Props){
 if(!starter)return null;
 const pos=STARTER_STAGES.indexOf(starter.stage),done=starter.stage==='complete';
 const destination=starter.stage==='surfaceReward'?'mail':starter.stage==='floor1'?'floors':starter.stage==='evolve'?'collection':'map';
 const Icon=destination==='mail'?Mail:destination==='floors'?Mountain:destination==='collection'?Users:Map;
 return <section className="rpg-starter-journal" data-quest-id={entry.id} data-starter-stage={starter.stage}><header><ScrollText size={24} aria-hidden/><div><h3>{tr('starterTitle')}</h3><p>{tr('starter_'+starter.stage)}</p></div></header>
 <QuestStatus entry={entry} tr={tr}/>
 <ol aria-label={tr('questObjectives')}>{STARTER_STAGES.slice(0,-1).map((s,i)=><li key={s} data-step={s} data-quest-state={i<pos?'done':i===pos?'active':'locked'}><span>{i<pos?<Check size={16} aria-hidden/>:i+1}</span>{tr('starter_'+s)}<small>{tr(i<pos?'questCompleted':'questIncomplete')}</small>{i===pos&&s==='evolve'&&<b>{Math.min(15,level??0)}/15</b>}</li>)}</ol>
 <progress aria-label={tr('questObjectives')} max={entry.target} value={entry.progress}/>
 <p>{tr('hint_'+starter.stage)}</p>
 {!done&&onNavigate&&<button type="button" className="rpg-starter-action" onClick={()=>onNavigate(destination)}><Icon size={18} aria-hidden/>{tr(destination==='floors'?'dungeonMap':destination)}</button>}
 <QuestVisibilityControls entry={entry} tr={tr} busy={busy} onVisibility={onVisibility}/></section>;
}
export function StarterMentor({starter,tr,busy,accept,onJournal}:{starter:StarterData|null;tr:(key:string)=>string;busy:boolean;accept:()=>void;onJournal:()=>void}){
 if(!starter)return null;
 const active=starter.stage==='mentor';
 return <div className="rpg-mentor" data-starter-mentor><div className="rpg-mentor-emblem"><Landmark size={34} aria-hidden/></div><h3>{tr('mentorName')}</h3><p>{active?tr('mentorTalk'):tr('hint_'+starter.stage)}</p>{active?<button type="button" data-accept-starter disabled={busy} onClick={accept}>{tr('acceptMission')}</button>:<button type="button" onClick={onJournal}>{tr('openJournal')}</button>}</div>;
}
