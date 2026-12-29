import {liorDesign} from './lior.mjs';
import {saarDesign} from './saar.mjs';
import {nayaDesign} from './naya.mjs';
import {mirroDesign} from './mirro.mjs';
import {kaldDesign} from './kald.mjs';
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.freeze(o);for(const v of Object.values(o))freeze(v)}return o};
function build(design,version){
 freeze(design);
 const campaign=design.chapters,steps=campaign.map(c=>({id:c.id,requiredMission:c.tasks[0].kind,target:c.tasks.length,requiredSyncBP:c.requiredSyncBP,shardReward:0}));
 const taskByKind=Object.fromEntries(campaign.flatMap(c=>c.tasks.map((t,i)=>[t.kind,{...t,chapter:c.id,requiredSyncBP:c.requiredSyncBP,ordinal:i}])));
 const workByKind=Object.fromEntries(campaign.flatMap(c=>c.work.map(w=>[w.kind,{...w,chapter:c.id,threshold:c.requiredSyncBP}])));
 const workPlan=campaign.map(c=>c.work.map(w=>w.kind));
 const missionDefinitions=Object.fromEntries([...Object.values(taskByKind),...Object.values(workByKind)].map(t=>[t.kind,{requiredSyncBP:t.requiredSyncBP??0,durations:[t.hours],syncBPPerHour:t.bp/t.hours,shardsPerHour:0,dailyLimit:24}]));
 const workStatus=s=>{const i=s.story?.index,step=steps[i];if(s.pet!==design.species||s.storyVersion!==version||!step||s.archived)return null;const done=s.events.filter(e=>e.kind==='activity_completed'&&workByKind[e.mission]?.chapter===step.id).length,need=Math.ceil(Math.max(0,step.requiredSyncBP-s.syncBP)/800);return {kind:need?workPlan[i][done%workPlan[i].length]:null,done,need,requiredBP:step.requiredSyncBP,total:done+need+step.target,completed:done+Math.min(step.target,s.story.progress)};};
 const flags=(index,progress)=>{const out={};for(let i=0;i<campaign.length;i++){const count=i<index?campaign[i].tasks.length:i===index?progress:0;for(const t of campaign[i].tasks.slice(0,count))out[t.flag]=t.value;}return out};
 return freeze({version,design,campaign,steps,taskByKind,workByKind,workPlan,missionDefinitions,workStatus,flags});
}
const list=[build(liorDesign,5),build(saarDesign,6),build(nayaDesign,7),build(mirroDesign,8),build(kaldDesign,9)];
const merge=key=>{const all=Object.create(null);for(const c of list)for(const[k,v]of Object.entries(c[key])){if(Object.hasOwn(all,k))throw Error('Duplicate campaign mission '+k);all[k]=v;}return freeze(all);};
const byPet=Object.freeze(Object.fromEntries(list.map(c=>[c.design.species,c])));
export const modernCampaign=(pet,version)=>Object.hasOwn(byPet,pet)&&byPet[pet].version===version?byPet[pet]:null;
export const modernVersion=pet=>Object.hasOwn(byPet,pet)?byPet[pet].version:null;
export const modernMissionDefinitions=merge('missionDefinitions'),modernTaskByKind=merge('taskByKind'),modernWorkByKind=merge('workByKind');
export const isModernWork=k=>Object.hasOwn(modernWorkByKind,k),isModernMission=k=>Object.hasOwn(modernMissionDefinitions,k);
export const modernFinal=(chapter)=>chapter==='G75'||list.some(c=>c.steps.at(-1).id===chapter);
