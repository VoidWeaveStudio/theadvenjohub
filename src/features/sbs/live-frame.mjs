// Shared, browser-safe versioned transport for the strictly public SBS DTO.
import { MAX_PUBLIC, strictPublicArena } from './public-dto.mjs';
export const LIVE_PATH='/v2/live', SOCKET_PATH='/api/arena/live';
export const LIVE_MS=10_000, CHECKPOINT_MS=120_000, LIVE_OFFLINE_MS=45_000;
export const MAX_FRAME=MAX_PUBLIC+1024;
export const SBS_PUBLIC_HOST='sbs-public-arena.theadvenjo.workers.dev';
export const SBS_PUBLIC_ORIGIN='https://theadvenjo.online';
const keys=['market','round','teams','chart','tape','events','recent','research'];
const arrays=['chart','tape','events','recent'];
const fingerprints=new WeakMap();
const bag=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,expected)=>bag(x)&&Object.keys(x).length===expected.length&&expected.every(k=>Object.hasOwn(x,k));
const time=x=>Number.isSafeInteger(x)&&x>=1577836800000&&x<4102444800000;
const same=(a,b)=>a===b||(typeof a==='object'&&typeof b==='object'&&JSON.stringify(a)===JSON.stringify(b));
const fingerprint=x=>{
 if(bag(x)){let s=fingerprints.get(x);if(!s){s=JSON.stringify(x);fingerprints.set(x,s)}return s}
 return JSON.stringify(x);
};
const sameRow=(a,b)=>a===b||fingerprint(a)===fingerprint(b);
export function changed(prior,next){
 if(!prior||prior.round.id!==next.round.id||next.final||prior.final)return true;
 return keys.some(k=>!same(prior[k],next[k]))||next.roster.some((p,i)=>!sameRow(p,prior.roster[i]));
}
export function fullFrame(snapshot,checkpoint=false){return {kind:'full',checkpoint,snapshot};}
function makeArrayPatch(a,b){
 if(!Array.isArray(a)||!Array.isArray(b)||!a.length||!b.length)return b;
 // Largest preserved contiguous range. Limit the scan: the public chart is <=240 points.
 let bestStart=0,bestAt=0,best=0;
 const index=new Map();
 a.forEach((item,i)=>{const k=fingerprint(item),p=index.get(k)??[];p.push(i);index.set(k,p)});
 b.forEach((item,j)=>{for(const i of index.get(fingerprint(item))??[]){
  if(i>0&&j>0&&sameRow(a[i-1],b[j-1]))continue;
  let n=0;while(i+n<a.length&&j+n<b.length&&sameRow(a[i+n],b[j+n]))n++;
  if(n>best){best=n;bestStart=i;bestAt=j}
 }});
 const patch={skip:bestStart,keep:best,prepend:b.slice(0,bestAt),append:b.slice(bestAt+best)};
 return best&&JSON.stringify(patch).length<JSON.stringify(b).length?patch:b;
}
export function deltaFrame(prior,next){
 if(!prior||prior.final||next.final||prior.round.id!==next.round.id||prior.round.start!==next.round.start||next.asOf<=prior.asOf)return null;
 const patch={};
 for(const k of keys){
  if(same(prior[k],next[k]))continue;
  patch[k]=arrays.includes(k)?next[k]===undefined?null:makeArrayPatch(prior[k],next[k]):next[k];
 }
 const roster=[];
 next.roster.forEach((p,i)=>{if(!sameRow(p,prior.roster[i]))roster.push(p)});
 if(roster.length)patch.roster=roster;
 return Object.keys(patch).length?{kind:'delta',base:prior.asOf,at:next.asOf,patch}:null;
}
function applyArray(old,change,key){
 if(Array.isArray(change))return change;
 if(change===null&&key==='events')return undefined;
 const cap={chart:240,tape:12,events:70,recent:20}[key];
 if(!Array.isArray(old)||!exact(change,['skip','keep','prepend','append']))throw Error('invalid_frame');
 const {skip,keep,prepend,append}=change;
 if(!Number.isSafeInteger(skip)||!Number.isSafeInteger(keep)||skip<0||keep<1||skip+keep>old.length||
  !Array.isArray(prepend)||!Array.isArray(append)||prepend.length+append.length+keep>cap)throw Error('invalid_frame');
 return [...prepend,...old.slice(skip,skip+keep),...append];
}
export function applyFrame(prior,frame){
 if(exact(frame,['kind','checkpoint','snapshot'])&&frame.kind==='full'&&typeof frame.checkpoint==='boolean'){
  const s=strictPublicArena(frame.snapshot);
  if(s.final&&!frame.checkpoint)throw Error('invalid_frame');
  return s;
 }
 if(!exact(frame,['kind','base','at','patch'])||frame.kind!=='delta'||!time(frame.base)||!time(frame.at)||
  frame.base>=frame.at||!bag(frame.patch)||!Object.keys(frame.patch).length||
  Object.keys(frame.patch).some(k=>!keys.includes(k)&&k!=='roster'))throw Error('invalid_frame');
 if(!prior||frame.base!==prior.asOf)throw Error('need_full');
 if(prior.final)throw Error('invalid_frame');
 const draft={...prior,asOf:frame.at};
 for(const k of keys){
  if(!Object.hasOwn(frame.patch,k))continue;
  const value=arrays.includes(k)?applyArray(prior[k],frame.patch[k],k):frame.patch[k];
  if(value===undefined){delete draft[k];continue}
  draft[k]=value;
 }
 if(Object.hasOwn(frame.patch,'roster')){
  const rows=frame.patch.roster;
  if(!Array.isArray(rows)||rows.length<1||rows.length>80)throw Error('invalid_frame');
  let id=0;draft.roster=prior.roster.slice();
  for(const p of rows){
   if(!bag(p)||!Number.isSafeInteger(p.id)||p.id<=id||p.id>80)throw Error('invalid_frame');
   id=p.id;draft.roster[id-1]=p;
  }
 }
 if(draft.round?.id!==prior.round.id||draft.round.start!==prior.round.start||draft.round.endsAt!==prior.round.endsAt)throw Error('invalid_frame');
 return strictPublicArena(draft);
}