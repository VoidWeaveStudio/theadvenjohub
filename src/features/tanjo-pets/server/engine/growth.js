import {elements,pets,rarities} from './data.js';
export const gateLevels=Object.freeze([15,40,70,100]);
export const tiers=rarities;
const first=[0,70,170,300,460,650,870,1120,1400,1710];
export const thresholds=Object.freeze(Array.from({length:100},(_,i)=>i<first.length?first[i]:0).map((v,i,a)=>{if(i<first.length)return v;return first.at(-1)+Array.from({length:i-first.length+1},(_,j)=>Math.round(120+9*(j+first.length+1))).reduce((s,x)=>s+x,0);}));
const categories=['exploration','magic','defense','craft'];
const maxCount=1000000, maxMail=10000;
const n=(v,hi=maxCount,d=0)=>Number.isSafeInteger(v)&&v>=0?Math.min(v,hi):d;
const day=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v);
const date=now=>new Date(now).toISOString().slice(0,10);
const ids=['whisperwood','crystal','sky','ruins'];
const types=['welcome','offer','quest','goal','calendar','contract','contractReward','evolution','achievement'];
const goals=['journey','care','skill'];
const achievements=[
{id:'firstQuest',test:p=>p.totalCompleted>=1},
{id:'tenQuests',test:p=>p.totalCompleted>=10},
{id:'fiftyQuests',test:p=>p.totalCompleted>=50},
{id:'hundredQuests',test:p=>p.totalCompleted>=100},
{id:'level15',test:p=>actualLevel(p)>=15},
{id:'level40',test:p=>actualLevel(p)>=40},
{id:'level70',test:p=>actualLevel(p)>=70},
{id:'level100',test:p=>actualLevel(p)>=100},
{id:'firstForge',test:p=>p.stats.crafted>=1},
{id:'tenForge',test:p=>p.stats.crafted>=10},
{id:'maxTrust',test:p=>p.trust>=100},
{id:'townHelper',test:p=>p.stats.contracts>=1},
{id:'sevenGifts',test:p=>p.stats.gifts>=7},
{id:'powers',test:p=>categories.every(k=>p.stats.abilityUses[k]>0)},
{id:'allForms',test:p=>p.evolution===4}
];
export {achievements};
export const rawLevel=xp=>thresholds.findLastIndex(x=>xp>=x)+1;
export function actualLevel(p){return Math.max(1,Math.min(rawLevel(p.xp),gateLevels[p.evolution]??100));}
export function emptyCores(){return Object.fromEntries(elements.map(e=>[e,[0,0,0,0]]));}
export function validCore(c){return !!c&&elements.includes(c.element)&&Number.isInteger(c.tier)&&c.tier>=0&&c.tier<4&&Number.isInteger(c.qty)&&c.qty>=1&&c.qty<=100;}
export function randomCore(rng=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296){const a=rng(),b=rng();if(![a,b].every(x=>Number.isFinite(x)&&x>=0&&x<1))throw Error('random');return {element:elements[Math.floor(a*elements.length)],tier:b<.78?0:b<.94?1:b<.995?2:3,qty:1};}
export function calendarCore(petId,index){const pet=pets[petId-1];if(!pet||!Number.isInteger(index)||index<1||index>7)throw Error('choice');return {element:pet.element,tier:[0,0,1,0,1,0,2][index-1],qty:1};}
function cleanMail(m){if(!m||!types.includes(m.type)||typeof m.id!=='string'||m.id.length>90||!/^[A-Za-z0-9:_-]+$/.test(m.id)||!Number.isSafeInteger(m.at)||m.at<0||m.at>8640000000000000)return null;
const source=m.source;
if(m.type==='quest'&&!ids.includes(source)||m.type==='goal'&&!goals.includes(source)||['offer','contract','contractReward'].includes(m.type)&&!ids.includes(source)||m.type==='achievement'&&!achievements.some(a=>a.id===source)||m.type==='evolution'&&![1,2,3,4].includes(source)||m.type==='calendar'&&(!Number.isInteger(source)||source<1||source>7))return null;
const core=validCore(m.core)?{...m.core}:null;return {id:m.id,type:m.type,source:m.type==='welcome'?null:source,at:m.at,core,read:m.read===true,claimed:m.claimed===true};}
function cleanContract(c){if(!c||!ids.includes(c.quest)||!day(c.day)||!Number.isSafeInteger(c.accepted)||c.accepted<0||!['active','complete','expired'].includes(c.status))return null;return {quest:c.quest,day:c.day,accepted:c.accepted,status:c.status};}
export function growthAt(saved,petId,now){
const pet=pets[petId-1],cores=emptyCores(),old=saved?.cores||{};
for(const e of elements)for(let i=0;i<4;i++)cores[e][i]=n(old[e]?.[i]);
const mail=[],seen=new Set();for(const x of Array.isArray(saved?.mail)?saved.mail.slice(0,maxMail):[]){const m=cleanMail(x);if(m&&!seen.has(m.id)){seen.add(m.id);mail.push(m);}}
const stats={success:n(saved?.stats?.success),partial:n(saved?.stats?.partial),coresEarned:n(saved?.stats?.coresEarned),mailClaimed:n(saved?.stats?.mailClaimed),crafted:n(saved?.stats?.crafted),bought:n(saved?.stats?.bought),spent:n(saved?.stats?.spent),contracts:n(saved?.stats?.contracts),gifts:n(saved?.stats?.gifts),dailyGoals:n(saved?.stats?.dailyGoals),roomVisits:n(saved?.stats?.roomVisits),abilityUses:Object.fromEntries(categories.map(k=>[k,n(saved?.stats?.abilityUses?.[k])]))};
let evolution=n(saved?.evolution,4);while(evolution>0&&rawLevel(n(saved?.xp,thresholds.at(-1)))<gateLevels[evolution-1])evolution--;
const contract=cleanContract(saved?.contract);if(contract?.status==='active'&&contract.day<date(now)&&!(saved?.active?.quest===contract.quest&&saved.active.started>=contract.accepted&&saved.active.day===contract.day))contract.status='expired';
const unlocked=[...new Set((Array.isArray(saved?.achievements)?saved.achievements:[]).filter(x=>achievements.some(a=>a.id===x)))];
const last=saved?.lastAbility;const lastAbility=last&&categories.includes(last.category)&&Number.isSafeInteger(last.at)&&last.at>=0?{category:last.category,at:last.at,source:last.source==='room'?'room':'quest'}:null;
return {petId:pet?.id??null,evolution,cores,mail,stats,cooldowns:Object.fromEntries(categories.map(k=>[k,n(saved?.cooldowns?.[k],Number.MAX_SAFE_INTEGER)])),lastAbility,contract,achievements:unlocked,dev:saved?.dev===true};
}
export function postMail(p,type,source,id,now,core=null){
if(p.mail.some(m=>m.id===id))return false;
if(p.mail.length>=maxMail)throw Error('mail_full');
const m=cleanMail({id,type,source,at:now,core,read:false,claimed:false});if(!m)throw Error('choice');p.mail.unshift(m);return true;
}
export function prepareGrowth(p,now){if(p.petId){postMail(p,'welcome',null,'welcome',now);const d=p.daily.day,at=Date.parse(d+'T00:00:00Z');if(Number.isFinite(at)&&p.contract?.day!==d){const q=ids[(Math.floor(at/86400000)+p.petId)%ids.length];postMail(p,'offer',q,'offer:'+d,at);}}return p;}
export function claimMailGrowth(p,id,now){const m=p.mail.find(x=>x.id===id);if(!m)throw Error('choice');if(!m.core)throw Error('no_reward');if(m.claimed)throw Error('claimed');const {element,tier,qty}=m.core;if(p.cores[element][tier]+qty>maxCount)throw Error('inventory_full');p.cores[element][tier]+=qty;m.claimed=true;m.read=true;p.stats.mailClaimed++;p.stats.coresEarned+=qty;return p;}
export function readMailGrowth(p,id){const m=p.mail.find(x=>x.id===id);if(!m)throw Error('choice');m.read=true;return p;}
export function craftGrowth(p,element,tier){if(!elements.includes(element)||!Number.isInteger(tier)||tier<0||tier>2)throw Error('choice');if(p.cores[element][tier]<3)throw Error('cores');if(p.cores[element][tier+1]>=maxCount)throw Error('inventory_full');p.cores[element][tier]-=3;p.cores[element][tier+1]++;p.stats.crafted++;return p;}
export const merchantCost=Object.freeze({crystals:12,essences:2});
export function buyCoreGrowth(p,element){if(!elements.includes(element))throw Error('choice');if(p.crystals<merchantCost.crystals||p.essences<merchantCost.essences)throw Error('resources');if(p.cores[element][0]>=maxCount)throw Error('inventory_full');p.crystals-=merchantCost.crystals;p.essences-=merchantCost.essences;p.cores[element][0]++;p.stats.bought++;p.stats.spent+=merchantCost.crystals;return p;}
export function evolutionStatus(p,petId){const pet=pets[petId-1],stage=p.evolution,gate=gateLevels[stage],tier=stage,done=stage===4;return {stage,tier,gate,done,element:pet?.element,qty:done?0:(p.cores[pet?.element]?.[tier]??0),level:actualLevel(p),ready:!done&&!!pet&&actualLevel(p)>=gate&&(p.cores[pet.element][tier]??0)>=1&&!p.active};}
export function evolveGrowth(p,petId,expected,now){const s=evolutionStatus(p,petId);if(p.evolution!==expected||s.done)throw Error('changed');if(p.active)throw Error('active');if(s.level<s.gate)throw Error('level_gate');if(s.qty<1)throw Error('cores');p.cores[s.element][s.tier]--;p.evolution++;postMail(p,'evolution',p.evolution,'evolution:'+p.evolution,now);return p;}
export function acceptContractGrowth(p,quest,now){if(!ids.includes(quest))throw Error('choice');if(p.active||p.contract?.day===p.daily.day)throw Error('active');if(p.daily.done.includes(quest))throw Error('daily_done');p.contract={quest,day:p.daily.day,accepted:now,status:'active'};postMail(p,'contract',quest,'contract:'+p.daily.day+':'+quest,now);return p;}
export function completeContractGrowth(p,quest,started,success,now,rng){const c=p.contract;if(!c||c.status!=='active'||c.quest!==quest||started<c.accepted||!success)return null;c.status='complete';p.stats.contracts++;const reward={xp:50+Math.floor(actualLevel(p)/5)*12,crystals:8,essences:2,trust:1};postMail(p,'contractReward',quest,'contract-reward:'+c.day+':'+quest,now,randomCore(rng));return reward;}
export function abilityUsed(p,category,at,source,cooldown){if(!categories.includes(category))return;p.cooldowns[category]=Math.max(p.cooldowns[category],cooldown);p.stats.abilityUses[category]++;p.lastAbility={category,at,source};}
export function syncAchievements(p,now,rng){for(const a of achievements)if(a.test(p)&&!p.achievements.includes(a.id)){p.achievements.push(a.id);postMail(p,'achievement',a.id,'achievement:'+a.id,now,randomCore(rng));}return p;}
