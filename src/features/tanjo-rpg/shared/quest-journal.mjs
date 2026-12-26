import {QUESTS} from './catalog.mjs';
import {STARTER_STAGES} from './starter.mjs';
export const STARTER_QUEST_ID='starter';
export const QUEST_IDS=Object.freeze([STARTER_QUEST_ID,...QUESTS.map(q=>q.id)]);
export const QUEST_VISIBILITIES=Object.freeze(['tracked','untracked','hidden']);
export const questVisibility=(state,id)=>Object.hasOwn(state.questVisibility??{},id)?state.questVisibility[id]:id===STARTER_QUEST_ID?'tracked':'untracked';
export function validQuestVisibility(prefs){
 return prefs===undefined||!!prefs&&typeof prefs==='object'&&!Array.isArray(prefs)&&Object.keys(prefs).every(id=>QUEST_IDS.includes(id)&&QUEST_VISIBILITIES.includes(prefs[id]));
}
export function questEntries(state){
 const daily=state.daily, entries=[];
 if(state.starter){const stage=state.starter.stage,done=stage==='complete';entries.push({id:STARTER_QUEST_ID,title:'starterTitle',objective:'starter_'+stage,kind:'starter',progress:Math.max(0,STARTER_STAGES.indexOf(stage)),target:STARTER_STAGES.length-1,complete:done,claimed:done,visibility:questVisibility(state,STARTER_QUEST_ID)});}
 for(const q of QUESTS){
  const progress=q.id==='dailyClear'?daily.clears:q.id==='dailyPortal'?daily.portals:q.id==='dailyCare'?daily.care.length:state.highestFloor;
  const claimed=(q.kind==='daily'?daily.claimed:state.storyClaimed).includes(q.id);
  entries.push({...q,title:'quest_'+q.id,objective:'quest_'+q.id,progress:Math.max(0,Math.min(progress,q.target)),complete:claimed||progress>=q.target,claimed,visibility:questVisibility(state,q.id)});
 }
 return entries;
}
export function filterQuests(entries,filter){
 return entries.filter(q=>filter==='hidden'?q.visibility==='hidden':q.visibility!=='hidden'&&(filter==='all'||filter==='tracked'&&q.visibility==='tracked'||filter==='completed'&&q.complete||filter==='incomplete'&&!q.complete));
}
export const activeTrackedQuests=state=>questEntries(state).filter(q=>q.visibility==='tracked'&&!q.claimed);
