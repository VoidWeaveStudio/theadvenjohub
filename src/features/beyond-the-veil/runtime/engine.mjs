import {randomInt,randomUUID} from 'node:crypto';
import {roster,drawCompanion,summonPool} from './roster.mjs';
import {campaign,campaignSteps,taskByKind,campaignPatrol,campaignMissionDefinitions,isCampaignMission,campaignFlags} from './campaign.mjs';
import {idleCampaign,idleSteps,idleTaskByKind,idleRoutine,idleService,IDLE_FINAL,isIdleMission,idleMissionDefinitions,idleFlags,isDailyTask,dailyMissionDefinitions,isR13Work,r13WorkDefinitions,r13WorkByKind,r13WorkStatus} from './idle.mjs';
import {modernCampaign,modernVersion,modernMissionDefinitions,isModernMission,isModernWork,modernWorkByKind,modernFinal} from './modern-campaigns.mjs';
const HOUR=3_600_000,DAY=24*HOUR;
export {HOUR,DAY};
export const MAX_SYNC_BP=10000, MAX_DAILY_HUNT=8, PORTALS=2, PROGRESSION_VERSION=2;
const legacyCost=l=>80+(l-1)*20;
export const LEGACY_MAX_XP=Array.from({length:99},(_,i)=>legacyCost(i+1)).reduce((a,b)=>a+b,0);
export const legacyToSync=xp=>Math.floor(Math.max(0,Math.min(LEGACY_MAX_XP,xp))*MAX_SYNC_BP/LEGACY_MAX_XP);
const legacyMissionXP=Object.freeze({hunt:80,raid:180,dungeon:240});
export const definitions=roster;
export {summonPool};
export const missions=Object.freeze({
 hunt:{requiredSyncBP:0,durations:[1,2,4,8],syncBPPerHour:10,shardsPerHour:12,dailyLimit:8},
 raid:{requiredSyncBP:200,durations:[.5],syncBPPerHour:80,shardsPerHour:30,dailyLimit:2},
 dungeon:{requiredSyncBP:500,durations:[1],syncBPPerHour:70,shardsPerHour:44,dailyLimit:1},
 dungeon_deep:{requiredSyncBP:2500,durations:[1],syncBPPerHour:100,shardsPerHour:60,dailyLimit:1},
 dungeon_elite:{requiredSyncBP:6000,durations:[1],syncBPPerHour:140,shardsPerHour:80,dailyLimit:1},
 bridge_final:{requiredSyncBP:10000,durations:[1,taskByKind.bridge_final.hours],syncBPPerHour:0,shardsPerHour:0,dailyLimit:24},
 ...campaignMissionDefinitions,
 ...idleMissionDefinitions,
 ...dailyMissionDefinitions,
 ...r13WorkDefinitions,
 ...modernMissionDefinitions
});
export const questDefinitions=Object.freeze({
 hunt_2h:{counter:'huntHours',target:2,syncRewardBP:15,shardReward:10},
 clear_combat:{counter:'combatClears',target:1,syncRewardBP:25,shardReward:15},
 activities_2:{counter:'activities',target:2,syncRewardBP:20,shardReward:12}
});
const graniteStory=[
 ['hunt',1,0,5],['hunt',2,0,8],['raid',1,200,10],['dungeon',1,500,15],['hunt',4,500,10],
 ['dungeon_deep',1,2500,20],['raid',1,2500,10],['dungeon_elite',1,6000,25],['hunt',2,6000,12],['sync',9999,9999,0]
];
const aureliaStory=[
 ['hunt',1,0,5],['hunt',4,0,8],['raid',2,200,10],['dungeon',1,500,15],['hunt',2,500,10],
 ['dungeon_deep',1,2500,20],['raid',1,2500,10],['dungeon_elite',1,6000,25],['hunt',4,6000,12],['sync',9999,9999,0]
];
export const storyDefinitions=Object.freeze(Object.fromEntries(Object.entries({granite:['G',graniteStory],aurelia:['A',aureliaStory]}).map(([pet,[prefix,sequence]])=>[pet,Object.freeze(sequence.map(([requiredMission,target,requiredSyncBP,shardReward],i)=>Object.freeze({id:prefix+String(i+1).padStart(2,'0'),requiredMission,target,requiredSyncBP,shardReward})))])));
export const graniteMilestones=Object.freeze([
 {id:'G71',requiredMission:'dungeon',target:1,requiredSyncBP:1000,shardReward:15},
 {id:'G72',requiredMission:'hunt',target:3,requiredSyncBP:2000,shardReward:20},
 {id:'G73',requiredMission:'dungeon_deep',target:1,requiredSyncBP:5000,shardReward:25},
 {id:'G74',requiredMission:'dungeon_elite',target:1,requiredSyncBP:6000,shardReward:35},
 {id:'G75',requiredMission:'bridge_final',target:1,requiredSyncBP:10000,shardReward:50}
].map(Object.freeze));
export const storySteps=(pet,version)=>modernCampaign(pet,version)?.steps??(pet==='granite'&&version===4?idleSteps:pet==='granite'&&version===3?campaignSteps:pet==='granite'&&version===2?graniteMilestones:(storyDefinitions[pet]??[]));
const activeModern=s=>modernCampaign(s.pet,s.storyVersion);
const modernGranite=s=>activeModern(s)||s.pet==='granite'&&[2,3,4].includes(s.storyVersion);
const campaignGranite=s=>activeModern(s)||s.pet==='granite'&&[3,4].includes(s.storyVersion);
const idleGranite=s=>s.pet==='granite'&&s.storyVersion===4;
const campaignFor=s=>activeModern(s)?activeModern(s).campaign:idleGranite(s)?idleCampaign:campaign;
export const regionGates=Object.freeze({raid:1,dungeon:1,dungeon_deep:2,dungeon_elite:3});
const currentTask=s=>campaignGranite(s)?campaignFor(s)[s.story?.index]?.tasks[s.story?.progress]:null;
function campaignMissionLock(s,kind){
 if(isDailyTask(kind))return null;
 if(isR13Work(kind))return idleGranite(s)&&r13WorkStatus(s)?.kind===kind?null:'story_not_ready';
 if(kind==='r9_service')return s.archived?null:'story_not_ready';
 if(activeModern(s)){const work=activeModern(s).workStatus(s);return (work?.need?work.kind===kind:currentTask(s)?.kind===kind)?null:'story_not_ready';}
 if(isModernMission(kind))return 'story_in_development';
 if(isIdleMission(kind)&&!idleGranite(s))return 'story_in_development';
 if(idleGranite(s)){
  if(kind==='r9_recon')return 'story_not_ready';
  if(r13WorkStatus(s)?.need||!Object.hasOwn(idleTaskByKind,kind)||currentTask(s)?.kind!==kind)return 'story_not_ready';
  return null;
 }
 if(isCampaignMission(kind)&&kind!=='bridge_final'&&!campaignGranite(s))return 'story_in_development';
 if(!campaignGranite(s))return null;
 if(Object.hasOwn(regionGates,kind)&&s.story.index<regionGates[kind])return 'story_not_ready';
 if(Object.hasOwn(taskByKind,kind)&&currentTask(s)?.kind!==kind)return 'story_not_ready';
 return null;
}
const draftCompanion=s=>!!s.pet&&!definitions[s.pet]?.availableStory;
const hasFinishedFinal=s=>s.archived||!!s.nft;
function ensureStory(s,now){
 if(!s.pet||draftCompanion(s))return;
 if(s.story){
   if((s.pet==='aurelia'||s.pet==='crystal-fox'||(['thunder-ram','iron-scarab','moss-turtle','ice-serpent','dream-moth','sea-leviathan','time-weaver','solar-lion'].includes(s.pet)&&(s.storyVersion==null||s.storyVersion===1)))&&!s.archived&&!s.nft&&!s.activity&&s.storyVersion!==modernVersion(s.pet)){
     const previous={...s.story},fromVersion=s.storyVersion??1;s.storyVersion=modernVersion(s.pet);
     event(s,'story_migrated',now,{fromVersion,toVersion:s.storyVersion,previous,storyId:storySteps(s.pet,s.storyVersion)[0].id,syncBP:s.syncBP});
     s.story={index:0,progress:0,activatedAt:now};touch(s);
   }
   if(s.pet==='granite'&&!s.archived&&!s.nft&&!s.activity&&![2,3,4].includes(s.storyVersion)){
     const previous={...s.story};s.storyVersion=2;
     event(s,'story_migrated',now,{fromVersion:1,toVersion:2,previous,storyId:'G71',syncBP:s.syncBP});
     s.story={index:0,progress:0,activatedAt:now};touch(s);
   }
   if(s.pet==='granite'&&!s.archived&&!s.nft&&!s.activity&&s.storyVersion===2){
     const previous={...s.story};s.storyVersion=3;
     event(s,'campaign_migrated',now,{fromVersion:2,toVersion:3,previous,legacyThrough:previous.index,syncBP:s.syncBP});
     s.story={index:previous.index,progress:0,activatedAt:now,legacyThrough:previous.index};touch(s);
   }
   if(s.pet==='granite'&&!s.archived&&!s.nft&&!s.activity&&s.storyVersion===3){
     const previous={...s.story};s.storyVersion=4;
     event(s,'idle_migrated',now,{fromVersion:3,toVersion:4,previous,legacyThrough:previous.index,legacyProgress:previous.progress,syncBP:s.syncBP});
     s.story={index:previous.index,progress:previous.progress,activatedAt:now,legacyThrough:previous.index,legacyProgress:previous.progress};touch(s);
   }
   return;
 }
 s.storyVersion=modernVersion(s.pet)&&!s.nft&&!s.archived?modernVersion(s.pet):s.pet==='granite'&&!s.nft&&!s.archived?4:1;
 s.story={index:0,progress:0,activatedAt:now};s.archived=!!s.nft||s.storyVersion===1&&s.syncBP===MAX_SYNC_BP;
 event(s,'story_started',now,{storyId:storySteps(s.pet,s.storyVersion)[0].id,storyVersion:s.storyVersion,legacyArchived:s.archived,finalRequired:true});
 if(s.archived&&s.activity){event(s,'legacy_archive_activity_closed',now,{activityId:s.activity.id,mission:s.activity.kind});s.activity=null;}
 touch(s);
}
function storyStep(s){return s.story&&storySteps(s.pet,s.storyVersion)[s.story.index];}
function storyProgress(s){const step=storyStep(s);return step?.requiredMission==='sync'?s.syncBP:s.story?.progress??0}
function storyReady(s){const step=storyStep(s);return !!step&&s.syncBP>=step.requiredSyncBP&&storyProgress(s)>=step.target}
function recordStoryProgress(s,a){
 const step=storyStep(s);
 if(campaignGranite(s)){
  const objective=currentTask(s);
  if(!step||!objective||a.storyId!==step.id||a.startedAt<s.story.activatedAt||a.kind!==objective.kind||a.hours!==objective.hours||a.startSyncBP<step.requiredSyncBP||a.storyVersion!==s.storyVersion)return null;
  s.story.progress++;return objective;
 }
 if(!step||a.storyId!==step.id||a.startedAt<s.story.activatedAt||a.kind!==step.requiredMission||s.syncBP<step.requiredSyncBP||modernGranite(s)&&(a.startSyncBP??-1)<step.requiredSyncBP)return;
 s.story.progress=Math.min(step.target,s.story.progress+(a.kind==='hunt'?a.hours:1));
}
export function storyView(s){
 if(!s.pet||!s.story)return null;
 const steps=storySteps(s.pet,s.storyVersion),current=storyStep(s);
 const extra=campaignGranite(s)?{legacyThrough:s.story.legacyThrough??0,legacyProgress:s.story.legacyProgress??0,flags:activeModern(s)?activeModern(s).flags(s.story.index,s.story.progress):idleGranite(s)?idleFlags(s.story.index,s.story.progress,s.story.legacyThrough??0,s.story.legacyProgress??0):campaignFlags(s.story.index,s.story.progress,s.story.legacyThrough??0),objectives:campaignFor(s).map((c,i)=>({chapter:c.id,tasks:c.tasks.map((t,j)=>({kind:t.kind,flag:t.flag,value:t.value,hours:t.hours,status:i<(s.story.legacyThrough??0)||idleGranite(s)&&i===(s.story.legacyThrough??0)&&j<(s.story.legacyProgress??0)?'legacy':i<s.story.index||i===s.story.index&&j<s.story.progress?'completed':i===s.story.index&&j===s.story.progress&&s.syncBP>=c.requiredSyncBP?'current':'locked'}))}))}:{};
 return {...extra,world:definitions[s.pet].world,version:s.storyVersion??1,chapterId:s.pet+'_origin',currentStepId:s.archived&&s.story.index===0?null:current?.id??null,legacyArchived:!!s.archived&&s.story.index===0,steps:steps.map((step,i)=>({...step,progress:i<s.story.index?step.target:i===s.story.index?Math.min(step.target,storyProgress(s)):0,status:s.archived&&s.story.index===0?'locked':i<s.story.index?'claimed':i>s.story.index?'locked':storyReady(s)?'ready':s.syncBP<step.requiredSyncBP?'locked':'in_progress'}))};
}
const dayAt=t=>Math.floor(t/DAY);
const emptyQuest=day=>({day,huntHours:0,combatClears:0,activities:0,claimed:[]});
const newQuota=day=>({day,reserved:0,starts:{}});
const touch=s=>s.revision++;
const fail=(code,status=409)=>Object.assign(new Error(code),{code,status});
function event(s,kind,at,meta={}){
 const e={id:randomUUID(),kind,at,...meta};s.events.push(e);
 if(s.events.length>80)s.events.shift();return e;
}
export function newState(now=Date.now()){
 return {version:PROGRESSION_VERSION,revision:0,pet:null,syncBP:0,shards:0,completed:0,activity:null,report:null,nft:null,events:[],createdAt:now,quota:newQuota(dayAt(now)),quest:emptyQuest(dayAt(now)),story:null};
}
function legacyReport(report,xp){
 if(!report)return null;
 const gain=Number.isSafeInteger(report.xp)?report.xp:0,fromSyncBP=legacyToSync(Math.max(0,xp-gain)),toSyncBP=legacyToSync(xp);
 return {id:report.id,kind:report.kind,hours:report.hours,syncGainBP:toSyncBP-fromSyncBP,shards:report.shards,finishedAt:report.finishedAt,fromSyncBP,toSyncBP,legacy:true};
}
export function migrateState(s,now=Date.now()){
 if(s.version===PROGRESSION_VERSION)return false;
 if(!Number.isSafeInteger(s.xp)||s.xp<0||s.xp>LEGACY_MAX_XP)throw fail('invalid_legacy_state',500);
 const xp=s.xp;
 s.syncBP=legacyToSync(xp);s.legacyXp=xp;
 s.report=legacyReport(s.report,xp);

 if(s.activity)s.activity={...s.activity,legacy:true};
 s.quota={day:s.quota?.day??dayAt(now),reserved:s.quota?.reserved??0,starts:{}};
 if(s.activity&&s.activity.kind!=='hunt'&&dayAt(s.activity.startedAt)===s.quota.day)s.quota.starts[s.activity.kind]=1;
 s.quest=emptyQuest(dayAt(now));
 delete s.xp;s.version=PROGRESSION_VERSION;
 if(s.pet)event(s,'progression_migrated',now,{legacyXp:xp,syncBP:s.syncBP,legacyActivityId:s.activity?.id??null});
 touch(s);return true;
}
function assertSync(s){if(!Number.isSafeInteger(s.syncBP)||s.syncBP<0||s.syncBP>MAX_SYNC_BP)throw fail('invalid_sync',500)}
function grantSync(s,gain,at,source,{final=false}={}){
 assertSync(s);
 if(!Number.isSafeInteger(gain)||gain<0)throw fail('invalid_gain',500);
 const fromSyncBP=s.syncBP;s.syncBP=Math.min(final||modernGranite(s)?MAX_SYNC_BP:Math.max(s.syncBP,MAX_SYNC_BP-1),s.syncBP+gain);const toSyncBP=s.syncBP;
 if(final&&toSyncBP===MAX_SYNC_BP&&!s.nft){
  s.nft={id:randomUUID(),status:'pending_review',createdAt:at,pet:s.pet,source};
  event(s,'nft_review_requested',at,{requestId:s.nft.id,syncBP:MAX_SYNC_BP,source});
 }
 return {fromSyncBP,toSyncBP,syncGainBP:toSyncBP-fromSyncBP};
}
function advanceQuota(s,day){if(day>s.quota.day){s.quota=newQuota(day);touch(s);}}
function advanceQuest(s,day){if(day>s.quest.day){s.quest=emptyQuest(day);touch(s);}}
function recordQuestProgress(s,a){
 if(a.idleRule===9)return;
 const day=dayAt(a.endsAt);advanceQuest(s,day);
 if(s.quest.day!==day)return;
 if(a.kind==='hunt')s.quest.huntHours+=a.hours;else if(!isCampaignMission(a.kind)||a.kind==='bridge_final'&&a.storyVersion!==3)s.quest.combatClears++;
 s.quest.activities++;
}
export function settle(s,now=Date.now()){
 if(!Number.isSafeInteger(now)||now<0)throw fail('invalid_clock',400);
 migrateState(s,now);assertSync(s);ensureStory(s,now);let completed=false;
 const a=s.activity;
 if(a&&now>=a.endsAt){
  const m=missions[a.kind];
  if(!m||!m.durations.includes(a.hours))throw fail('invalid_saved_activity',500);
  s.activity=null;s.completed++;
  let gain=Math.round(a.hours*m.syncBPPerHour);if(isR13Work(a.kind)||isModernWork(a.kind))gain=Math.min(gain,Math.max(0,(isModernWork(a.kind)?modernWorkByKind[a.kind]:r13WorkByKind[a.kind]).threshold-s.syncBP));
  let legacy=null;
  if(a.legacy){
   if(!Object.hasOwn(legacyMissionXP,a.kind)||!Number.isSafeInteger(s.legacyXp))throw fail('invalid_legacy_activity',500);
   const before=s.legacyXp,next=Math.min(LEGACY_MAX_XP,before+Math.round(a.hours*legacyMissionXP[a.kind]));
   legacy={legacyXpGain:next-before,fromLegacyXp:before,toLegacyXp:next};s.legacyXp=next;
   gain=legacyToSync(next)-legacyToSync(before);
  }
  const shards=a.idleRule===9?0:Math.round(a.hours*m.shardsPerHour);s.shards+=shards;
  const delta=grantSync(s,gain,a.endsAt,a.id);recordQuestProgress(s,a);const objective=recordStoryProgress(s,a);
  s.report={id:a.id,kind:a.kind,hours:a.hours,...delta,shards,finishedAt:a.endsAt,...(legacy?{legacy:true}: {})};
  event(s,'activity_completed',a.endsAt,{activityId:a.id,mission:a.kind,hours:a.hours,storyId:a.storyId??null,storyVersion:a.storyVersion??null,idleRule:a.idleRule??null,...(isDailyTask(a.kind)?{dailyAssignedDay:a.dailyAssignedDay}:{}),...(objective?{objectiveFlag:objective.flag,objectiveValue:objective.value}:{}),shards,...delta,...(legacy??{})});
  touch(s);completed=true;ensureStory(s,now);
 }


 advanceQuota(s,dayAt(now));advanceQuest(s,dayAt(now));
 return completed;
}
function validateFields(a,fields){return a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length===fields.length&&fields.every(k=>Object.hasOwn(a,k));}
const remaining=(s,kind)=>['r9_recon','hunt'].includes(kind)||isDailyTask(kind)||isR13Work(kind)||isModernWork(kind)?Number.MAX_SAFE_INTEGER:Math.max(0,missions[kind].dailyLimit-(s.quota.starts[kind]??0));
export function apply(s,a,now=Date.now(),draw=randomInt,{idleMode=true}={}){
 settle(s,now);
 if(!a||!Number.isSafeInteger(a.revision)||a.revision!==s.revision)throw fail('stale_revision');
 if(a.type==='summon'){
  if(!validateFields(a,['type','revision','star'])||!Number.isInteger(a.star)||a.star<0||a.star>=PORTALS)throw fail('invalid_star',400);
  if(s.pet)throw fail('already_summoned');
  s.pet=drawCompanion(draw);event(s,'summoned',now,{pet:s.pet,star:a.star,firstGuaranteed:false});ensureStory(s,now);touch(s);return;
 }
 if(!s.pet)throw fail('no_pet');
 if(a.type==='start'){
  if(!validateFields(a,['type','revision','kind','hours'])||typeof a.kind!=='string'||typeof a.hours!=='number'||!Object.hasOwn(missions,a.kind))throw fail('invalid_mission',400);
  const m=missions[a.kind];if(!m.durations.includes(a.hours))throw fail('invalid_duration',400);
  if(s.archived&&a.kind!=='r9_service'&&!isDailyTask(a.kind))throw fail('archived');if(s.activity)throw fail('busy');
  if(draftCompanion(s))throw fail('story_in_development');
  if(a.kind==='bridge_final'&&(activeModern(s)||!modernGranite(s)||storyStep(s)?.id!=='G75'||(!campaignGranite(s)&&s.story.progress>=1)))throw fail('story_not_ready');
  if(a.kind==='bridge_final'&&a.hours!==(campaignGranite(s)?taskByKind.bridge_final.hours:1))throw fail('invalid_duration',400);
  const campaignLock=campaignMissionLock(s,a.kind);if(campaignLock)throw fail(campaignLock);
  if(s.syncBP<m.requiredSyncBP)throw fail('locked_sync');
  if(remaining(s,a.kind)<(a.kind==='hunt'?a.hours:1))throw fail('daily_limit');
  if(a.kind==='hunt')s.quota.reserved+=a.hours;else s.quota.starts[a.kind]=(s.quota.starts[a.kind]??0)+1;
  s.activity={id:randomUUID(),kind:a.kind,hours:a.hours,startedAt:now,endsAt:now+a.hours*HOUR,startSyncBP:s.syncBP,...(isDailyTask(a.kind)?{dailyAssignedDay:dayAt(now)}:{}),storyId:storyStep(s)?.id??null,storyVersion:s.storyVersion??null,...(idleMode?{idleRule:9}:{}),boosted:false};
  event(s,'activity_started',now,{activityId:s.activity.id,mission:a.kind,hours:a.hours,syncBP:s.syncBP,storyId:s.activity.storyId,storyVersion:s.activity.storyVersion,idleRule:s.activity.idleRule??null,...(isDailyTask(a.kind)?{dailyAssignedDay:s.activity.dailyAssignedDay}:{})});touch(s);return;
 }
 if(a.type==='recall'){
  if(!validateFields(a,['type','revision']))throw fail('invalid_request',400);
  if(!s.activity)throw fail('not_active');
  const activity=s.activity;s.activity=null;if((['r9_recon','r9_service'].includes(activity.kind)||isDailyTask(activity.kind)||isR13Work(activity.kind)||isModernWork(activity.kind))&&dayAt(activity.startedAt)===s.quota.day)s.quota.starts[activity.kind]=Math.max(0,(s.quota.starts[activity.kind]??1)-1);event(s,'activity_recalled',now,{activityId:activity.id,mission:activity.kind});touch(s);return;
 }
 if(a.type==='claim_quest'){
  if(idleMode)throw fail('story_in_development');
  if(!validateFields(a,['type','revision','questId'])||typeof a.questId!=='string'||!Object.hasOwn(questDefinitions,a.questId))throw fail('invalid_quest',400);
  const id=a.questId,q=questDefinitions[id];
  if(s.archived)throw fail('archived');if(draftCompanion(s))throw fail('story_in_development');if(s.quest.claimed.includes(id))throw fail('quest_claimed');
  if(s.quest[q.counter]<q.target)throw fail('quest_not_ready');
  const claimId=randomUUID();s.quest.claimed.push(id);s.shards+=q.shardReward;
  const delta=grantSync(s,q.syncRewardBP,now,claimId);
  event(s,'quest_claimed',now,{claimId,questId:id,day:s.quest.day,progress:s.quest[q.counter],shards:q.shardReward,...delta});touch(s);return;
 }
 if(a.type==='claim_story_step'){
  if(draftCompanion(s))throw fail('story_in_development');
  if(!validateFields(a,['type','revision','storyId'])||typeof a.storyId!=='string'||!storySteps(s.pet,s.storyVersion).some(step=>step.id===a.storyId))throw fail('invalid_story',400);
  const step=storyStep(s);
  if(storySteps(s.pet,s.storyVersion).findIndex(x=>x.id===a.storyId)<s.story.index)throw fail('story_claimed');
  if(s.archived)throw fail('archived');if(!step||step.id!==a.storyId||!storyReady(s))throw fail('story_not_ready');
  const storyShards=idleMode?0:step.shardReward;s.shards+=storyShards;
  const progress=storyProgress(s),claimId=randomUUID(),isFinal=step.requiredMission==='sync'||modernFinal(step.id);
  if(isFinal&&s.activity)throw fail('busy');
  const delta=isFinal?grantSync(s,modernGranite(s)?0:1,now,claimId,{final:true}):{};if(isFinal)s.archived=true;
  event(s,'story_step_claimed',now,{storyId:step.id,claimId,progress,syncBP:s.syncBP,shards:storyShards,idleRule:idleMode?9:null,...delta});
  s.story={index:s.story.index+1,progress:0,activatedAt:now,...(campaignGranite(s)?{legacyThrough:s.story.legacyThrough??0,...(idleGranite(s)?{legacyProgress:s.story.legacyProgress??0}:{})}:{})};touch(s);return;
 }
 throw fail('invalid_action',400);
}
export function questView(s){
 return Object.entries(questDefinitions).filter(()=>!draftCompanion(s)).map(([id,q])=>({id,progress:Math.min(q.target,s.quest[q.counter]),target:q.target,syncRewardBP:q.syncRewardBP,shardReward:q.shardReward,status:s.quest.claimed.includes(id)?'claimed':s.quest[q.counter]>=q.target?'ready':'in_progress'}));
}
export function missionView(s){
 const permitted=(kind)=>{
  if(!s.pet)return false;
  if(isDailyTask(kind))return false;
  if(s.archived)return false;
  if(kind==='r9_service')return false;
  if(activeModern(s)){const work=activeModern(s).workStatus(s);return work?.need?kind===work.kind:currentTask(s)?.kind===kind;}
  if(idleGranite(s)){const work=r13WorkStatus(s);return work?.need?kind===work.kind:currentTask(s)?.kind===kind;}
  if(isIdleMission(kind)||isR13Work(kind)||isModernMission(kind))return false;
  return !draftCompanion(s)&&(kind!=='bridge_final'||modernGranite(s))&&(!isCampaignMission(kind)||kind==='bridge_final'||campaignGranite(s));
 };
 return Object.entries(missions).filter(([kind])=>permitted(kind)).map(([kind,m])=>{
 const dailyRemaining=remaining(s,kind),durations=kind==='bridge_final'?[campaignGranite(s)?taskByKind.bridge_final.hours:1]:m.durations;
 const lockedReason=(campaignMissionLock(s,kind)||(kind==='bridge_final'&&!campaignGranite(s)&&(storyStep(s)?.id!=='G75'||s.story.progress>=1)?'story_not_ready':null))||(s.syncBP<m.requiredSyncBP?'locked_sync':dailyRemaining<(kind==='hunt'?durations[0]:1)?'daily_limit':s.activity?'busy':null);
 return {kind,requiredSyncBP:m.requiredSyncBP,durations:m.durations,syncBPPerHour:m.syncBPPerHour,shardsPerHour:0,dailyRemaining,locked:lockedReason!==null,lockedReason};
 });
}
function publicEvents(s){


 const allowed=new Set(['summoned','activity_started','activity_recalled','activity_completed','quest_claimed','nft_review_requested','progression_migrated','story_started','story_step_claimed','story_migrated','campaign_migrated','idle_migrated','activity_boosted','legacy_archive_activity_closed']);
 let legacyXp=s.legacyXp??0;
 const rows=[];
 for(const e of [...s.events].reverse()){
  if(e.kind==='activity_completed'&&Number.isSafeInteger(e.legacyXpGain))legacyXp=e.fromLegacyXp;
  let delta={syncGainBP:e.syncGainBP,fromSyncBP:e.fromSyncBP,toSyncBP:e.toSyncBP};
  if(e.kind==='activity_completed'&&Number.isSafeInteger(e.xp)&&e.syncGainBP===undefined){
   const after=legacyXp,before=Math.max(0,after-e.xp);legacyXp=before;
   delta={fromSyncBP:legacyToSync(before),toSyncBP:legacyToSync(after),syncGainBP:legacyToSync(after)-legacyToSync(before)};
  }
  if(allowed.has(e.kind))rows.push({kind:e.kind,at:e.at,mission:e.mission,...delta,shards:e.shards,questId:e.questId,storyId:e.storyId,syncBP:e.syncBP??(e.kind==='nft_review_requested'&&e.level===100?MAX_SYNC_BP:undefined)});
 }
 return rows.slice(0,8).reverse();
}

export function projection(s,now=Date.now()){
 settle(s,now);

 return {revision:s.revision,serverTime:now,pet:s.pet,archived:!!s.archived,syncBP:s.syncBP,syncPercent:s.syncBP/100,shards:s.shards,completed:s.completed,activity:s.activity?{...s.activity}:null,report:s.report?{...s.report}:null,power:10+Math.floor(s.syncBP*8/100),bond:s.syncBP/100,storyInDevelopment:draftCompanion(s),dailyHuntRemaining:remaining(s,'hunt'),missionOptions:missionView(s),quests:questView(s),story:storyView(s),chapterWork:activeModern(s)?activeModern(s).workStatus(s):r13WorkStatus(s),questDay:s.quest.day,nft:s.nft?{status:s.nft.status,createdAt:s.nft.createdAt}:null,events:publicEvents(s)};
}



export function applyVerifiedBoost(s,intent,proof,now){
 settle(s,now);
 const a=s.activity;
 if(!a||isDailyTask(a.kind)||a.id!==intent.activity_id||a.idleRule!==9||a.boosted||a.endsAt<=now)throw fail('boost_unavailable');
 if(!['half','instant'].includes(intent.action))throw fail('invalid_request',400);
 const oldEndsAt=a.endsAt,paidAt=Number.isSafeInteger(proof.blockTime)?Math.min(now,Math.max(a.startedAt,proof.blockTime*1000)):now,newEndsAt=intent.action==='instant'?paidAt:paidAt+Math.ceil((oldEndsAt-paidAt)/2);
 a.endsAt=newEndsAt;a.boosted=true;
 event(s,'activity_boosted',now,{activityId:a.id,mission:a.kind,boostKind:intent.action,quoteId:intent.id,signature:proof.signature,amountAtomic:proof.amountAtomic,recipient:intent.recipient,oldEndsAt,newEndsAt,paidAt,mock:false});touch(s);
 settle(s,now);
}
