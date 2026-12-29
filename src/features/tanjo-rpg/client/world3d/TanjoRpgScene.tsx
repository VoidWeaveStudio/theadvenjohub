'use client';
import { useEffect, useRef, useState } from 'react';
import { elementColor, essenceColor, type Props } from './shapes';
import {ritualCanToggle} from '../ritual-selection';
import {starterLabel} from '../starter-i18n.mjs';
import { World } from './world';
import {createGameRenderer,disposeGameRenderer,queryRendererMode,type RendererKind} from './game-renderer';
import {initialAssetStage,type AssetStage} from './scene-assets';
import './scene-loading.css';
import {MobileControls,MobileLandscapePrompt} from './MobileControls';

import { rpgText } from '../rpg-i18n.mjs';
const cameraHints=rpgText as Record<string,Record<string,string>>;
function SceneFallback({scene,cue,party=[],enemies=[],companions=[],phase,activeUnit,target}:Props){
  const temple=['temple','ritual','summoners'].includes(scene),battle=['dungeon','battle'].includes(scene),home=scene==='home',aftermath=scene==='aftermath',dark=battle||aftermath||scene==='below';
  const bg=dark?'#653e65':temple?'#817399':home?'#a98677':'#899ac2';
  function person(x:number,y:number,c:string,scale=1,monster=false){return <g transform={'translate('+x+' '+y+') scale('+scale+')'}>{monster?<><path d="M-20 4 L-24 -20 L-11 -14 Q2 -25 18 -12 L27 -21 L22 1 L14 15 L-9 17 Z" fill={c}/><path d="M-11 -2l6 2m9 0l6 -2" stroke="#ffedba" strokeWidth="3"/></>:<><path d="M-7 17l-3 13m17 -13l4 13" stroke="#384059" strokeWidth="5"/><path d="M0 -9 L11 0 L15 18 L-13 18 L-10 0 Z" fill={c}/><circle cy="-13" r="8" fill="#e0b28f"/><path d="M-9 -13Q-9 -28 4 -21Q11 -18 9 -12L3 -16Z" fill="#463947"/></>}</g>}
  function health(u:{id:string,hp:number,maxHp:number},x:number,y:number,enemy:boolean){if(scene!=='battle'||cue||phase==='travel'||phase==='won'||phase==='lost'||u.hp<=0)return null;const ratio=Math.min(1,Math.max(0,u.hp/Math.max(1,u.maxHp)));return <g data-hp-unit={u.id} data-hp={u.hp} data-max-hp={u.maxHp} data-alive="true" data-active={u.id===activeUnit} data-target={u.id===target}><text x={x} y={y-6} textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff1d3">{Math.ceil(u.hp)}/{Math.ceil(u.maxHp)}</text><rect x={x-20} y={y} width="40" height="5" rx="2" fill="#182338" stroke={u.id===target?'#efd58b':u.id===activeUnit?'#9ef0f9':'#d7dae5'} strokeWidth="1"/><rect x={x-19} y={y+1} width={38*ratio} height="3" rx="1" fill={ratio<.27?'#dc9c64':enemy?'#e8ae73':'#66cad7'}/></g>}
  return <svg aria-hidden="true" viewBox="0 0 740 408" preserveAspectRatio={battle?'xMidYMid meet':'xMidYMid slice'} style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}><rect width="740" height="408" fill={bg}/><circle cx="523" cy="82" r="37" fill={dark?'#d5b7ca':'#fbe7bc'}/>
    {home?<><rect x="115" y="65" width="500" height="246" fill="#c2a181"/><path d="M0 408L115 264h495l130 144" fill="#936e58"/><rect x="170" y="212" width="129" height="42" rx="8" fill="#668e8a"/><path d="M337 250v-91h71v91" fill="#65596a"/><path d="M350 239l7-39 10 24 11-29 14 44Z" fill="#ffb776"/><rect x="465" y="113" width="86" height="59" fill="#a2d9dc"/><ellipse cx="522" cy="289" rx="44" ry="16" fill="#ac9bb1"/>{person(356,280,'#6aa997',1.25)}{person(407,287,'#c69bd4',.75,true)}</>:battle?<><path d="M0 68L85 115l60 -27 76 45 68 -51 85 25 45 23 68 -49 72 28 64 -28 117 36v291H0Z" fill="#4d4e68"/><path d="M0 279l182 -88 90 13 45 -26 108 20 105 -18 210 108v120H0Z" fill="#756985"/>{(party.length?party:[{id:'s',hp:1,maxHp:1},{id:'p1',hp:1,maxHp:1}]).filter(x=>x.hp>0).map((u,i)=><g key={u.id}>{person(248-i*49,260+i%2*20,'#7fc7ba',1,i>0)}{party.length>0&&health(u,248-i*49,225+i%2*20,false)}</g>)}{(enemies.length?enemies:[{id:'e0',hp:1,maxHp:1}]).filter(x=>x.hp>0).map((u,i)=><g key={u.id}>{person(473+i*43,262+i%2*18,'#da8e78',1.22,true)}{enemies.length>0&&health(u,473+i*43,223+i%2*18,true)}</g>)}{phase==='travel'&&<path d="M317 284l65 0m-10 -8l10 8 -10 8" fill="none" stroke="#d9dcb3" strokeWidth="3"/>}</>:temple?<><ellipse cx="370" cy="298" rx="257" ry="79" fill="#847689"/>{Array.from({length:8},(_,i)=><g key={i}><path d={'M'+(169+i*56)+' 125v107'} stroke="#bbaaa4" strokeWidth="15"/><rect x={156+i*56} y="118" width="26" height="10" fill="#d8be91"/></g>)}<ellipse cx="370" cy="271" rx="111" ry="31" fill="#787382" stroke="#d3e9cc" strokeWidth="3"/>{person(362,217,'#e2d6bc',1.1)}{Array.from({length:7},(_,i)=>!cue?.candidate||i+1>=cue.candidate?<g key={i}>{person(cue?.candidate===i+1?368:238+i*43,cue?.candidate===i+1?264:302+Math.sin(i)*5,['#b47486','#759dad','#a89780','#b1a4c4'][i%4],.88)}</g>:null)}{(cue?.effect==='summon'||!!companions.length)&&person(409,265,'#85c8bc',.67,true)}</>:<><path d="M0 265 Q132 208 243 252 T550 232 T740 229 V408 H0Z" fill={dark?'#6c5e77':'#bdc3d1'}/><path d="M105 213L246 155 488 145 619 210 509 254 432 307 363 355 302 301 173 259Z" fill="#655e7b"/><path d="M105 213L246 155 488 145 619 210 504 244 344 257 173 233Z" fill={aftermath?'#816262':'#839d88'}/>{Array.from({length:12},(_,i)=>{const x=204+(i*47)%310,y=190+(i*19)%41;return <g key={i}><rect x={x} y={y} width="19" height="14" fill="#c7aa91"/><path d={'M'+(x-3)+' '+y+'l12 -11 12 11Z'} fill="#835d76"/>{aftermath&&<path d={'M'+x+' '+y+'l3 -17 5 8 4 -20 7 29Z'} fill="#f5ac73"/>}</g>})}<ellipse cx="364" cy="192" rx="28" ry="9" fill="#38334d"/></>}</svg>;
}
export function TanjoRpgScene(props:Props){
  const root=useRef<HTMLDivElement>(null),engine=useRef<World|null>(null),fresh=useRef(props),forceLegacy=useRef(false);
  const [rendererKind,setRendererKind]=useState<RendererKind|'initializing'|'illustration'>('initializing'),[fallback,setFallback]=useState(false),[touch,setTouch]=useState(false),[generation,setGeneration]=useState(0),[assetStage,setAssetStage]=useState<AssetStage>(initialAssetStage);
  useEffect(()=>{fresh.current=props;engine.current?.update(props)},[props]);
  useEffect(()=>{const host=root.current;if(!host)return;let world:World|null=null,active=true,canvas:HTMLCanvasElement|null=null;
    const touchMedia=matchMedia('(pointer:coarse)'),motion=matchMedia('(prefers-reduced-motion:reduce)');
    const touchChange=()=>setTouch(touchMedia.matches),motionChange=()=>{world?.update(fresh.current)};
    touchChange();touchMedia.addEventListener('change',touchChange);motion.addEventListener('change',motionChange);
    const publish=(stage:AssetStage)=>{if(!active)return;setAssetStage(stage);fresh.current.onAssetStageChange?.(stage)};
    const illustrationStage:AssetStage={status:'ready',loaded:0,total:0};
    const controller=new AbortController();const mode=forceLegacy.current?'legacy':queryRendererMode(location.search),rendererStart=performance.now();
    host.dataset.rendererRequest=mode;setRendererKind('initializing');setFallback(false);publish(initialAssetStage);
    let kind:RendererKind|undefined,failed=false;
    const illustration=()=>{setRendererKind('illustration');setFallback(true);publish(illustrationStage)};
    const failure=()=>{if(!active||failed)return;failed=true;world?.suspendLook();
      if(kind!=='legacy-webgl'&&!forceLegacy.current){forceLegacy.current=true;setGeneration(v=>v+1)}
      else{canvas?.removeEventListener('webglcontextlost',lost);canvas?.removeEventListener('webglcontextrestored',restore);world?.dispose();world=null;engine.current=null;illustration()}};
    const lost=(e:Event)=>{e.preventDefault();if(active){if(kind!=='legacy-webgl'){failure();return}world?.suspendLook();world?.stopRendering();illustration()}},restore=()=>{if(active&&!failed)setGeneration(v=>v+1)};
    void createGameRenderer(mode,controller.signal).then(handle=>{
      if(!active){disposeGameRenderer(handle.renderer);return}
      kind=handle.kind;host.dataset.rendererInitMs=(performance.now()-rendererStart).toFixed(1);
      try{world=new World(host,fresh.current,publish,handle,failure);engine.current=world;canvas=world.renderer.domElement;canvas.addEventListener('webglcontextlost',lost);canvas.addEventListener('webglcontextrestored',restore);setRendererKind(kind);setFallback(false)}
      catch{host.dataset.rendererFailure='construction';disposeGameRenderer(handle.renderer);failure()}
    }).catch(()=>{if(active)illustration()});
    return ()=>{active=false;controller.abort();canvas?.removeEventListener('webglcontextlost',lost);canvas?.removeEventListener('webglcontextrestored',restore);world?.dispose();engine.current=null;touchMedia.removeEventListener('change',touchChange);motion.removeEventListener('change',motionChange)}
  },[generation]);
  useEffect(()=>{if(fallback&&props.cursorMode==='look')props.onCursorModeChange?.('ui')},[fallback,props.cursorMode,props.onCursorModeChange]);
  const mobile=touch&&(props.scene==='home'||props.scene==='overworld')&&!fallback;
  const labels=cameraHints[props.locale??'en']??cameraHints.en;
  return <div ref={root} tabIndex={0} role="group" data-tanjo-world={props.scene} data-renderer={rendererKind} aria-label={cameraHints[props.locale??'en']?.cameraHint??cameraHints.en.cameraHint} style={{position:'relative',width:'100%',height:'100%',minHeight:0,overflow:'hidden',outlineOffset:-3,backgroundColor:'#323450',isolation:'isolate'}}>
    {fallback&&<SceneFallback {...props}/>}
    {!fallback&&assetStage.status!=='ready'&&<div className="rpg-scene-loader" role={assetStage.status==='error'?'alert':'status'} aria-live="polite" data-scene-loader={assetStage.status}><div className="rpg-scene-loader-card"><div className="rpg-scene-loader-seal" aria-hidden="true"><i/><b/></div><strong>The Last Summoners</strong><span>{assetStage.status==='error'?labels.errorGeneric:labels.loading}</span>{assetStage.status==='error'?<>{assetStage.failure&&<small data-asset-failure>{'ASSET-'+assetStage.failure.toUpperCase()}</small>}<button type="button" className="rpg-secondary" data-asset-retry onClick={()=>engine.current?.retryAssets()}>{labels.retry}</button></>:<><progress max={Math.max(1,assetStage.total)} value={assetStage.loaded} aria-label={labels.loading}/>{assetStage.total>0&&<small>{assetStage.loaded} / {assetStage.total}{(assetStage.downloadedBytes??0)>0?' · '+((assetStage.downloadedBytes??0)/1048576).toFixed(1)+' MiB':''}</small>}</>}</div></div>}
    <MobileLandscapePrompt host={root} locale={props.locale} touch={touch}/>
    {mobile&&<MobileControls engine={engine} locale={props.locale} disabled={props.cameraPaused||assetStage.status!=='ready'}/>}
    {fallback&&props.scene==='overworld'&&!props.cameraPaused&&<button data-interaction="townhall" type="button" className="rpg-secondary" style={{position:'absolute',left:'50%',bottom:100,transform:'translateX(-50%)',zIndex:2}} onClick={()=>props.onInteract?.('townhall')}>{starterLabel(props.locale??'en','mentorName')}</button>}
    {fallback&&props.scene==='ritual'&&!props.cue&&<div style={{position:'absolute',inset:'69% 8% auto',display:'flex',justifyContent:'center',gap:4,flexWrap:'wrap'}}>{Object.entries({...elementColor,...essenceColor}).map(([id,col])=><button type="button" title={id} aria-label={id} aria-pressed={props.selected?.includes(id)??false} disabled={!ritualCanToggle(props.selected??[],id,props.ritualLocked)} key={id} onClick={()=>props.onInteract?.(id)} style={{width:22,height:22,border:props.selected?.includes(id)?'3px solid white':'1px solid #364',borderRadius:'50%',background:'#'+col.toString(16).padStart(6,'0')}}/>)}</div>}
  </div>;
}
export default TanjoRpgScene;
export type { Props as TanjoRpgSceneProps } from './shapes';
