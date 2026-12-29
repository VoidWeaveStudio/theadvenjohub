import {campaign} from './campaign.mjs';

const hoursByChapter=[[2,4,4],[3,6,6],[4,4,3],[4,8,4],[6,2,6]];
export const idleCampaign=Object.freeze(campaign.map((c,i)=>Object.freeze({...c,tasks:Object.freeze(c.tasks.map((t,j)=>Object.freeze({...t,kind:'r9_'+t.kind,hours:hoursByChapter[i][j],bp:i===4?0:250,shards:0})))})));
export const idleTaskByKind=Object.freeze(Object.fromEntries(idleCampaign.flatMap(c=>c.tasks.map((t,i)=>[t.kind,Object.freeze({...t,chapter:c.id,requiredSyncBP:c.requiredSyncBP,ordinal:i})]))));
export const IDLE_FINAL='r9_bridge_final';
export const idleRoutine=Object.freeze({kind:'r9_recon',hours:8,bp:600,shards:0,ru:Object.freeze(['Горная разведка','','Проверить тропы и собрать строительный камень.','Разведка завершена.']),en:Object.freeze(['Mountain survey','','Check the trails and gather building stone.','Survey complete.'])});
export const idleService=Object.freeze({kind:'r9_service',hours:8,bp:0,shards:0,ru:Object.freeze(['Помощь миру','','Помочь в родном мире. Связь не изменяется.','Помощь завершена.']),en:Object.freeze(['Daily service','','Help the home world. Bond does not change.','Service complete.'])});
export const idleSteps=Object.freeze(idleCampaign.map(c=>Object.freeze({id:c.id,requiredMission:c.tasks[0].kind,target:c.tasks.length,requiredSyncBP:c.requiredSyncBP,shardReward:0})));
export const idleMissionDefinitions=Object.freeze(Object.fromEntries([idleRoutine,idleService,...Object.values(idleTaskByKind)].map(t=>[t.kind,Object.freeze({requiredSyncBP:t.requiredSyncBP??0,durations:[t.hours],syncBPPerHour:t.bp/t.hours,shardsPerHour:0,dailyLimit:t.kind===idleRoutine.kind||t.kind===idleService.kind?1:24})])));
export const isIdleMission=k=>Object.hasOwn(idleMissionDefinitions,k);
export function idleFlags(index,progress,legacyThrough=0,legacyProgress=0){
 const out={};
 for(let i=legacyThrough;i<idleCampaign.length;i++){
  const count=i<index?3:i===index?progress:0;
  for(const t of idleCampaign[i].tasks.slice(i===legacyThrough?legacyProgress:0,count)){out[t.flag]=t.value;if(t.kind==='r9_g73_stonegnawer')out.drainage_restored=true;}
 }
 return out;
}
export const r13WorkPlan=Object.freeze([
 ['r13_frontier_survey','r13_frontier_mark'],['r13_quarry_route'],['r13_rune_survey','r13_rune_tools','r13_rune_clearing'],['r13_support_material'],['r13_crossing_route','r13_crossing_stone','r13_crossing_supply','r13_crossing_tools','r13_crossing_check']
].map(Object.freeze));
export const R13_WORK_BP=800;
export const r13WorkByKind=Object.freeze(Object.fromEntries(r13WorkPlan.flatMap((kinds,i)=>kinds.map(kind=>[kind,Object.freeze({kind,chapter:idleSteps[i].id,threshold:idleSteps[i].requiredSyncBP,hours:8,bp:R13_WORK_BP})]))));
export const isR13Work=k=>Object.hasOwn(r13WorkByKind,k);
export const r13WorkDefinitions=Object.freeze(Object.fromEntries(Object.values(r13WorkByKind).map(t=>[t.kind,Object.freeze({requiredSyncBP:0,durations:[8],syncBPPerHour:R13_WORK_BP/8,shardsPerHour:0,dailyLimit:24})])));
export function r13WorkStatus(s){const i=s.story?.index,step=idleSteps[i];if(s.pet!=='granite'||s.storyVersion!==4||!step||s.archived)return null;const done=s.events.filter(e=>e.kind==='activity_completed'&&r13WorkByKind[e.mission]?.chapter===step.id).length,need=Math.ceil(Math.max(0,step.requiredSyncBP-s.syncBP)/R13_WORK_BP);return {kind:need?r13WorkPlan[i][done%r13WorkPlan[i].length]:null,done,need,requiredBP:step.requiredSyncBP,total:done+need+step.target,completed:done+Math.min(step.target,s.story.progress)};}
export const guardianTasks=Object.freeze([
 ['inspect_companion','home','inspect'],['greet_companion','home','greet'],['view_bond','home','bond'],['check_companion_state','home','status'],['read_world','about','world'],['read_origin','about','origin'],['view_role','about','role'],['inspect_region','map','region'],['inspect_journey','map','journey'],['inspect_work','map','work'],['open_collection','collection','collection'],['inspect_summon_info','collection','summon']
].map(([id,route,verb])=>Object.freeze({id,route,verb})));
export const guardianById=Object.freeze(Object.fromEntries(guardianTasks.map(x=>[x.id,x])));
export const DAILY_ACCOUNT_CAP=8;
export const dailyTasks=Object.freeze(['r11_daily_stone','r11_daily_route','r11_daily_sort','r11_daily_clear','r11_daily_deliver','r11_daily_storage','r11_daily_stock','r11_daily_scout','r11_daily_tools','r11_daily_shelter','r11_daily_landmarks','r11_daily_gather']);
export const isDailyTask=k=>dailyTasks.includes(k);
export const dailyMissionDefinitions=Object.freeze(Object.fromEntries(dailyTasks.map(k=>[k,Object.freeze({requiredSyncBP:0,durations:[1],syncBPPerHour:0,shardsPerHour:0,dailyLimit:24})])));
export const earnsDailyEnergy=(mission,hours)=>isDailyTask(mission)&&hours===1;
export const BOOST_OPTIONS=Object.freeze({half:150,instant:300}); // internal USD cents; never used as a real debit.
export const BOOST_QUOTE_TTL=120000;

export const quoteAmount=(cents,priceMicros)=>((BigInt(cents)*10000n*1000000n+BigInt(priceMicros)-1n)/BigInt(priceMicros)).toString();


