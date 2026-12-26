import {FLOORS, SPECIES, ELEMENTS, SKILLS} from './catalog.mjs';
import {skillName} from './content-names.mjs';
export {skillName,enemyName,bossName} from './content-names.mjs';
const base=Object.freeze({
  summoner:[110,24,13,18],striker:[100,27,9,21],guardian:[132,22,22,14],
  healer:[108,24,12,18],mage:[93,28,8,19],scout:[98,25,11,25]
});
const tunes=[
 [1,1,1,0],[.98,1.03,.97,-1],[1.03,.98,1.04,-1],[.97,1.01,.99,2],[1.04,.98,.99,0],
 [1.01,.99,1.04,1],[.98,1.02,1.00,2],[.97,1.02,.98,1],[1.03,.99,1.02,-1],
 [.99,.99,.99,2],[.96,1.02,.98,2],[1.02,.99,1.03,-1],[1.03,.99,1.01,-2],
 [1.03,.98,1.02,0],[.97,1.01,.99,1],[1.06,.96,1.06,-2],[1.01,1.01,1.02,-1],
 [1,1,1,2],[.95,1.03,.99,3],[1.02,1.01,1,-1],[1.08,.97,1.08,-2]
];
const finite=(v,fallback=1)=>typeof v==='number'&&Number.isFinite(v)?v:fallback;
const clamp=(n,l,h)=>Math.min(h,Math.max(l,n));
const integer=(v,lo,hi,fallback=lo)=>clamp(Math.floor(finite(v,fallback)),lo,hi);
function statFactor(level){const n=level-1;return 1+.068*n+.00024*n*n;}
const indexIds=['attack','strike','heal','ward','ultimate'];
const skillTuning={
 summoner:[[1,'none'],[1.6,'none'],[1.5,'cleanse'],[.75,'guard'],[2.08,'aoe']],
 striker:[[1.03,'none'],[1.62,'none'],[1.2,'none'],[.70,'boost'],[2.40,'none']],
 guardian:[[.99,'none'],[1.40,'none'],[1.42,'none'],[.90,'guard'],[1.80,'guard','ally']],
 healer:[[.97,'none'],[1.29,'none'],[1.82,'cleanse'],[.75,'guard'],[2.55,'cleanse','ally']],
 mage:[[1.0,'none'],[1.43,'burn'],[1.28,'none'],[.70,'boost'],[2,'aoe']],
 scout:[[1.02,'none'],[1.49,'drain'],[1.25,'none'],[.7,'guard'],[2.20,'drain']]
};
const specials=[null,[1,'drain'],[3,'guard'],[3,'boost'],[1,'drain'],[1,'aoe'],[1,'burn'],[3,'cleanse'],[3,'guard'],[1,'aoe'],[3,'boost'],[1,'drain'],[1,'burn'],[4,'drain'],[1,'aoe'],[4,'guard'],[1,'aoe'],[1,'drain'],[4,'aoe'],[1,'burn'],[3,'cleanse']];
export function unitStats({level=1,role='summoner',evolution=0,species=0}={}){
 const id=integer(species,0,20),r=Object.hasOwn(base,role)?role:(SPECIES[id-1]?.role??'summoner');
 const l=integer(level,1,100),ev=integer(evolution,0,4),n=l-1,k=statFactor(l)*(1+.065*ev),b=base[r],t=tunes[id];
 return {hp:Math.round(b[0]*k*t[0]),atk:Math.round(b[1]*k*t[1]),armor:Math.round(b[2]*(1+.014*n)*t[2]+2*ev),speed:Math.round(b[3]+t[3]+n*.12+ev),power:Math.round(28+5.2*n+.0405*n*n+5*ev)};
}
export function skillFor(role='summoner',species=0,skillId='attack'){
 const i=indexIds.indexOf(skillId);if(i<0)return null;
 const p=integer(species,0,20),r=Object.hasOwn(skillTuning,role)?role:(SPECIES[p-1]?.role??'summoner');
 const [mult,original,target]=skillTuning[r][i],special=specials[p],effect=special?.[0]===i?special[1]:original;
 const kind=SKILLS[i].type;let m=mult;if(effect==='aoe'&&special?.[0]===i&&original!=='aoe')m*=.77;
 const variation=p===0||i===3?1:1+((p*7+i*5)%5-2)*.012;
 return {id:skillId,name:skillName(p,skillId,'en'),kind,multiplier:Math.round(1000*m*variation)/1000,cost:SKILLS[i].cost,cd:SKILLS[i].cd,target:target??SKILLS[i].target,effect};
}
const edges={fire:'earth',earth:'lightning',lightning:'water',water:'fire',air:'arcane',arcane:'shadow',shadow:'light',light:'air'};
export function matchup(attacker,defender){if(!ELEMENTS.includes(attacker)||!ELEMENTS.includes(defender))return 1;return edges[attacker]===defender?1.15:edges[defender]===attacker?0.9:1;}
const formations=[[[27,7,4,17],[31,7,6,13]],[[30,8,4,20],[35,8,7,14]],[[70,12,9,17],[21,7,4,17],[24,6,6,14]]];
const themeTuning={forest:[1,1,1,0],crypt:[1.04,.99,1.08,-1],crystal:[.97,1.02,1.18,-1],storm:[.96,1.04,.88,3],abyss:[1.03,1.01,1.04,1]};
export function enemyStats({difficulty=1,wave=0,boss=false,index=0,breach=false,theme='forest'}={}){
 const d=integer(difficulty,1,15),w=boss?2:integer(wave,0,2),idx=boss?0:w===2?integer(index,1,2):integer(index,0,1);
 const b=formations[w][idx],l=FLOORS[d-1].recommended,k=statFactor(l)*(1+Math.min(.16,(d-1)*.011)),n=l-1,t=themeTuning[theme]??themeTuning.forest;
 return {hp:Math.round(Math.round(Math.round(b[0]*k*t[0]*(1.18+.027*(d-1))*(breach?1.1:1))*(1+.010*(d-1)))*(1+.018*Math.max(0,d-8))),atk:Math.round(Math.round(Math.round(b[1]*k*t[1]*(1.12+.021*(d-1))*(breach?1.07:1))*(1+.014*(d-1)))*(1+.028*Math.max(0,d-8))),armor:Math.round(b[2]*(1+.019*n)*t[2]),speed:Math.round(b[3]+t[3]+n*.12)};
}
export function rewardFor({difficulty=1,partyLevel=1,portal=false,breach=false}={}){
 const d=integer(difficulty,1,15),l=integer(partyLevel,1,100),f=FLOORS[d-1];
 const factor=Math.max(.25,1-.045*Math.max(0,l-f.recommended-6))*(breach?.30:portal?1.15:1);
 return {xp:Math.max(1,Math.floor(f.xp*factor)),shards:Math.max(1,Math.floor(f.shards*factor))};
}
