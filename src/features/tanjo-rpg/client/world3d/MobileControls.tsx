'use client';
import {useEffect,useRef,useState,type PointerEvent as ReactPointerEvent,type MouseEvent as ReactMouseEvent,type RefObject} from 'react';
import {createPortal} from 'react-dom';
import {ArrowUpToLine,Footprints,Hand,Maximize,Smartphone} from 'lucide-react';
import {joystickVector} from './touch-movement';
import {mobileLabels} from './mobile-labels';
import type {World} from './world';
import './mobile-controls.css';

type EngineRef={current:World|null};
export function MobileControls({engine,locale,disabled=false}:{engine:EngineRef;locale?:string;disabled?:boolean}){
 const pointer=useRef<number|null>(null),pad=useRef<HTMLButtonElement>(null),knob=useRef<HTMLSpanElement>(null);
 const [running,setRunning]=useState(true),runValue=useRef(true),touchActions=useRef(new Set<string>()),labels=mobileLabels(locale);
 function release(){
  const previous=pointer.current;pointer.current=null;
  if(previous!==null&&pad.current?.hasPointerCapture(previous)){try{pad.current.releasePointerCapture(previous)}catch{}}
  if(knob.current)knob.current.style.transform='translate(-50%,-50%)';
  engine.current?.setTouchMovement(0,0);
  if(pad.current)delete pad.current.dataset.active;
 }
 useEffect(()=>{engine.current?.setTouchRun(running)},[engine,running]);
 useEffect(()=>{
  if(disabled)release();
  const visibility=()=>{if(document.hidden)release()};
  window.addEventListener('blur',release);window.addEventListener('orientationchange',release);
  document.addEventListener('visibilitychange',visibility);
  return()=>{release();window.removeEventListener('blur',release);window.removeEventListener('orientationchange',release);document.removeEventListener('visibilitychange',visibility)};
 },[engine,disabled]);
 const move=(e:ReactPointerEvent<HTMLButtonElement>)=>{
  if(pointer.current!==e.pointerId||disabled)return;
  e.preventDefault();e.stopPropagation();
  const rect=e.currentTarget.getBoundingClientRect(),radius=Math.min(rect.width,rect.height)*.36;
  const vector=joystickVector(e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2,radius);
  if(knob.current)knob.current.style.transform='translate(calc(-50% + '+vector.knobX+'px),calc(-50% + '+vector.knobY+'px))';
  engine.current?.setTouchRun(running);engine.current?.setTouchMovement(vector.x,vector.z);
 };
 const down=(e:ReactPointerEvent<HTMLButtonElement>)=>{
  if(disabled||e.button!==0||pointer.current!==null)return;
  e.preventDefault();e.stopPropagation();pointer.current=e.pointerId;
  try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}
  e.currentTarget.dataset.active='true';move(e);
 };
 const end=(e:ReactPointerEvent<HTMLButtonElement>)=>{
  if(pointer.current===e.pointerId){e.preventDefault();e.stopPropagation();release()}
 };
 // Secondary touches must activate actions even while the movement stick is held.
 const bindAction=(id:string,activate:()=>void)=>({
  onPointerDown:(e:ReactPointerEvent<HTMLButtonElement>)=>{
   if(e.pointerType==='mouse'){touchActions.current.delete(id);return}
   if(disabled||e.button!==0)return;e.preventDefault();e.stopPropagation();touchActions.current.add(id);activate();
  },
  onClick:(e:ReactMouseEvent<HTMLButtonElement>)=>{
   const kind=(e.nativeEvent as PointerEvent).pointerType;
   if(kind&&kind!=='mouse'||e.detail>0&&touchActions.current.has(id)){touchActions.current.delete(id);return}
   if(!disabled)activate();
  },
  onContextMenu:(e:ReactMouseEvent<HTMLButtonElement>)=>e.preventDefault()
 });
 if(disabled)return null;
 return <>
  <div className="rpg-mobile-move">
   <button type="button" ref={pad} data-touch-joystick className="rpg-touch-stick" aria-label={labels.movement}
    onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
    onContextMenu={e=>e.preventDefault()}>
    <span aria-hidden className="rpg-touch-stick-ring"/><span aria-hidden className="rpg-touch-stick-knob" ref={knob}/>
   </button>
  </div>
  <div className="rpg-mobile-actions">
   <button type="button" className="rpg-touch-run" data-touch-run aria-label={running?labels.run:labels.walk} aria-pressed={running}
    title={running?labels.run:labels.walk} {...bindAction('run',()=>{const next=!runValue.current;runValue.current=next;engine.current?.setTouchRun(next);setRunning(next)})}>
    <Footprints aria-hidden size={22}/><span>{running?labels.run:labels.walk}</span>
   </button>
   <button type="button" data-touch-interact aria-label={labels.interact} title={labels.interact}
    {...bindAction('interact',()=>engine.current?.activateNearest())}><Hand aria-hidden size={24}/></button>
   <button type="button" data-touch-jump aria-label={labels.jump} title={labels.jump}
    {...bindAction('jump',()=>engine.current?.requestJump())}><ArrowUpToLine aria-hidden size={25}/></button>
  </div>
 </>;
}

type LockableOrientation=ScreenOrientation&{lock?:(mode:'landscape')=>Promise<void>};
export function MobileLandscapePrompt({host,locale,touch}:{host:RefObject<HTMLDivElement|null>;locale?:string;touch:boolean}){
 const [portrait,setPortrait]=useState(false),[dismissed,setDismissed]=useState(false),[target,setTarget]=useState<HTMLElement|null>(null);
 const ownsFullscreen=useRef<HTMLElement|null>(null),ownsLock=useRef(false),labels=mobileLabels(locale);
 useEffect(()=>{
  const media=matchMedia('(orientation:portrait)'),change=()=>{setPortrait(media.matches);if(!media.matches)setDismissed(false)};
  setTarget(host.current?.closest<HTMLElement>('.tanjo-rpg-root')??null);change();media.addEventListener('change',change);
  return()=>{media.removeEventListener('change',change);if(ownsLock.current)try{screen.orientation.unlock()}catch{};if(ownsFullscreen.current&&document.fullscreenElement===ownsFullscreen.current)void document.exitFullscreen?.().catch(()=>{})};
 },[host]);
 const fullscreen=async()=>{
  if(!target)return;
  if(!document.fullscreenElement&&typeof target.requestFullscreen==='function')try{await target.requestFullscreen();if(document.fullscreenElement===target)ownsFullscreen.current=target}catch{}
  const orientation=screen.orientation as LockableOrientation|undefined;
  if(orientation?.lock&&document.fullscreenElement===target)try{await orientation.lock('landscape');ownsLock.current=true}catch{}
 };
 if(!touch||!portrait||dismissed||!target)return null;
 return createPortal(<section className="rpg-mobile-orientation" role="region" aria-label={labels.rotate} data-landscape-prompt>
  <div className="rpg-mobile-orientation-card"><div className="rpg-rotate-icon"><Smartphone size={56} aria-hidden/></div>
  <h2>{labels.rotate}</h2><p>{labels.rotateHint}</p>
  <button type="button" data-landscape-fullscreen onClick={()=>void fullscreen()}><Maximize aria-hidden size={20}/>{labels.fullscreen}</button>
  <button type="button" data-landscape-continue className="rpg-secondary" onClick={()=>setDismissed(true)}>{labels.portrait}</button></div>
 </section>,target);
}
