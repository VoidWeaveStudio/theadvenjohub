import {companionProfile} from './sprite-layout.js';
export const stations=['bench','bed','window','hearth'];
export const centerPosition=Object.freeze({x:50,y:83});
export const propGraph=Object.freeze({
 window:Object.freeze({x:73,y:34,w:17,h:30.21,z:2,anchor:'center'}),
 hearth:Object.freeze({x:17,y:63,w:21,h:34.11,z:3,anchor:'bottom'}),
 bench:Object.freeze({x:73,y:72,w:26,h:23.10,z:4,anchor:'bottom'}),
 bed:Object.freeze({x:28,y:86,w:23,h:27.26,z:5,anchor:'bottom'})
});
export const roomShell='/tanjo-pets-assets/room/room-shell.webp';
const capable=new Set([1,2,3,4,12,15,16]);
export function restPose(p){return p.image.replace('/characters/','/poses/');}
export function propAsset(station,state){
if(station==='window')return '/tanjo-pets-assets/room/window-'+(state.windowOpen?'open':'closed')+'.webp';
if(station==='hearth')return '/tanjo-pets-assets/room/fireplace-'+(state.fireBright?'bright':'normal')+'.webp';
if(station==='bench')return '/tanjo-pets-assets/room/sofa.webp';
if(station==='bed')return '/tanjo-pets-assets/room/bed.webp';
throw Error('station');
}
export function roomAction(p,station,state={windowOpen:false,fireBright:false}){
const human=capable.has(p.id),profile=companionProfile(p.id),position=(x,y)=>({x,y});
if(station==='bench'){const seat=profile.restType==='perched'?position(76.4,51.5):profile.restType==='seated'?position(73,61.7):position(73,63.1);return {kind:'sit',stationLabel:'bench',label:'sit',line:'sitLine',pose:'rest',position:seat,result:{}};}
if(station==='bed'){const bed=profile.restType==='perched'?position(29,62.5):position(28,75.5);return human?{kind:'bedLook',stationLabel:'bed',label:'bed',line:'restPlace',pose:'stand',position:position(42,88),result:{}}:{kind:'rest',stationLabel:'bed',label:'rest',line:'restLine',pose:'rest',position:bed,result:{}};}
if(station==='window')return human?{kind:state.windowOpen?'shut':'open',stationLabel:'window',label:state.windowOpen?'shut':'open',line:state.windowOpen?'shutLine':'openLine',pose:'stand',position:position(59,70),result:{windowOpen:!state.windowOpen}}:{kind:'look',stationLabel:'window',label:'look',line:'lookLine',pose:'stand',position:position(85,75),result:{}};
if(station==='hearth')return human?{kind:'wood',stationLabel:'fire',label:'wood',line:'woodLine',pose:'stand',position:position(15,70),result:{fireBright:true}}:{kind:'warm',stationLabel:'fire',label:'warm',line:'warmLine',pose:profile.restType==='perched'?'stand':'rest',position:position(15,74),result:{}};
throw Error('station');
}
export function floorPosition(x,y){
if(!Number.isFinite(x)||!Number.isFinite(y)||x<5||x>95||y<56||y>95)return null;
for(const id of ['hearth','bench','bed']){const p=propGraph[id];const top=p.anchor==='bottom'?p.y-p.h:p.y-p.h/2,bottom=p.anchor==='bottom'?p.y:p.y+p.h/2;if(Math.abs(x-p.x)<p.w/2+1&&y>top-1&&y<bottom+1)return null;}
return {x,y};
}

const approach=Object.freeze({bench:{x:73,y:78},bed:{x:28,y:91}});
const asFloor=p=>floorPosition(p.x,p.y);
const distance=(a,b)=>Math.hypot((a.x-b.x)*1.7768,a.y-b.y);
function straight(a,b){const n=Math.max(1,Math.ceil(distance(a,b)/.9));for(let i=0;i<=n;i++){const f=i/n;if(!floorPosition(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f))return false;}return true;}
function around(a,b){if(straight(a,b))return [b];const points=[a,b];for(const id of ['hearth','bench','bed']){const p=propGraph[id],left=p.x-p.w/2-2,right=p.x+p.w/2+2,top=p.y-p.h-2,bottom=p.y+2;for(const x of [left,right])for(const y of [top,bottom]){const q=floorPosition(x,y);if(q)points.push(q);}}for(const x of [a.x,b.x,50,13,92]){const q=floorPosition(x,92);if(q)points.push(q);}const cost=Array(points.length).fill(Infinity),previous=Array(points.length).fill(-1),seen=new Set();cost[0]=0;for(let i=0;i<points.length;i++){let u=-1;for(let j=0;j<points.length;j++)if(!seen.has(j)&&(u<0||cost[j]<cost[u]))u=j;if(u<0||cost[u]===Infinity)break;seen.add(u);if(u===1)break;for(let v=0;v<points.length;v++){if(seen.has(v)||u===v||!straight(points[u],points[v]))continue;const next=cost[u]+distance(points[u],points[v]);if(next<cost[v]){cost[v]=next;previous[v]=u;}}}if(!Number.isFinite(cost[1]))return [];const route=[];for(let i=1;i!==0;i=previous[i]){if(i<0)return [];route.unshift(points[i]);}return route;}
export function planRoute(from,to,sourceStation=null,destinationStation=null,pose='stand'){const route=[];let start=asFloor(from);if(!start){const a=approach[sourceStation];start=a&&asFloor(a);if(!start)return [];route.push(start);}const onFurniture=pose==='rest'&&approach[destinationStation];const end=onFurniture?asFloor(approach[destinationStation]):asFloor(to);if(!end)return [];const via=around(start,end);if(!via.length)return [];route.push(...via);if(onFurniture)route.push(to);else route[route.length-1]=to;return route.filter((p,i)=>i===0||distance(route[i-1],p)>.05);}
