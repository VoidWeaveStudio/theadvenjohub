import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MouseLookControl} from '../src/features/tanjo-rpg/client/world3d/controls';

class FakeElement{
  parent:FakeElement|null=null;dataset:Record<string,string>={};style:Record<string,string>={};focusCount=0;dialog=false;
  constructor(public kind='element'){}
  closest(selector:string):FakeElement|null{
    if(selector==='.tanjo-rpg-root'&&this.kind==='game'||selector==='[role=dialog]'&&this.kind==='dialog'||selector==='[data-cursor-toggle]'&&this.kind==='toggle'||selector.startsWith('input,textarea,select')&&this.kind==='input')return this;
    return this.parent?.closest(selector)??null;
  }
  querySelector(selector:string){return selector==='[role=dialog]'&&this.dialog?new FakeElement('dialog'):null}
  contains(other:FakeElement):boolean{return other===this||!!other?.parent&&this.contains(other.parent)}
  focus(){this.focusCount++}
}
class FakeButton extends FakeElement{disabled=false}
function mock(mode:'ui'|'look'='ui',coarse=false){
  const before=new Map<string,PropertyDescriptor|undefined>(),game=new FakeElement('game'),root=new FakeElement('root'),canvas=Object.assign(new FakeElement('canvas'),{requestPointerLock:()=>{requests++;return undefined}}),button=new FakeButton('toggle');
  root.parent=game;canvas.parent=root;button.parent=game;
  let requests=0,releases=0,third=true;const notifications:string[]=[],rotations:number[][]=[];
  const document={pointerLockElement:null as FakeElement|null,body:new FakeElement('body'),documentElement:new FakeElement('html'),addEventListener(){},removeEventListener(){},exitPointerLock(){releases++}};
  const globals:Record<string,unknown>={document,window:{addEventListener(){},removeEventListener(){}},Element:FakeElement,HTMLButtonElement:FakeButton,matchMedia:()=>({matches:coarse,addEventListener(){},removeEventListener(){}})};
  for(const [key,value] of Object.entries(globals)){before.set(key,Object.getOwnPropertyDescriptor(globalThis,key));Object.defineProperty(globalThis,key,{configurable:true,writable:true,value})}
  const props={scene:'home' as const,cursorMode:mode,cameraPaused:false,onCursorModeChange:(m:string)=>notifications.push(m)};
  const c=new MouseLookControl(root as any,canvas as any,props,(x,y)=>rotations.push([x,y]),()=>third);
  function lock(timeStamp:number){document.pointerLockElement=canvas;c.lockchange({timeStamp} as Event)}
  function unlock(timeStamp:number){document.pointerLockElement=null;c.lockchange({timeStamp} as Event)}
  function sync(m:'ui'|'look',paused=false){c.sync({...props,cursorMode:m,cameraPaused:paused})}
  function dispose(){c.dispose();for(const [key,d] of before){if(d)Object.defineProperty(globalThis,key,d);else delete (globalThis as any)[key]}}
  const event=(timeStamp:number,opts:Record<string,unknown>={})=>({key:'Escape',code:'Escape',isTrusted:true,repeat:false,defaultPrevented:false,stopped:false,target:root,timeStamp,preventDefault(){this.defaultPrevented=true},stopImmediatePropagation(){this.stopped=true},...opts});
  function esc(timeStamp:number,opts:Record<string,unknown>={}){const e=event(timeStamp,opts);c.escape(e as any);return e}
  function click(timeStamp:number){const e=event(timeStamp,{target:button});c.toggleClick(e as any);return e}
  return {c,game,root,canvas,button,document,notifications,rotations,lock,unlock,sync,dispose,esc,click,requests:()=>requests,releases:()=>releases,setThird:(v:boolean)=>{third=v}}
}

test('first Escape enables fallback immediately and stale React props cannot revert it',()=>{
 const h=mock();try{
  h.canvas.requestPointerLock=(()=>undefined) as any;
  const e=h.esc(10);assert.equal(e.defaultPrevented,true);assert.equal(e.stopped,true);assert.deepEqual(h.notifications,['look']);assert.equal(h.c.active(),true);assert.equal(h.root.dataset.pointerLock,'fallback');assert.equal(h.canvas.style.cursor,'none');assert.equal(h.requests(),0,'Escape is the native unlock key; never request native lock on it');
  h.sync('ui');assert.equal(h.c.active(),true);h.sync('look');h.c.lockerror();assert.equal(h.c.active(),true);assert.equal(h.root.dataset.pointerLock,'fallback');
  assert.equal(h.esc(11,{repeat:true}).stopped,false);assert.deepEqual(h.notifications,['look']);
  h.esc(12);assert.deepEqual(h.notifications,['look','ui']);assert.equal(h.canvas.style.cursor,'default');h.sync('look');assert.equal(h.c.active(),false);h.sync('ui');
 }finally{h.dispose()}
});
test('native Escape swallowed by browser: lockchange releases mode, and next distinct Escape has no cooldown',()=>{
 const h=mock();try{
  assert.ok(h.click(1).stopped);h.sync('look');h.lock(2);assert.equal(h.root.dataset.pointerLock,'locked');
  h.unlock(100);assert.equal(h.c.active(),false);assert.deepEqual(h.notifications,['look','ui']);
  // A previously queued key event, older than observed native unlock, is not a separate press.
  assert.ok(h.esc(99).stopped);assert.deepEqual(h.notifications,['look','ui']);
  h.sync('ui');const priorRequests=h.requests();h.esc(101);assert.deepEqual(h.notifications,['look','ui','look']);assert.ok(h.c.active());assert.equal(h.root.dataset.pointerLock,'fallback');assert.equal(h.requests(),priorRequests);
 }finally{h.dispose()}
});
test('app Escape followed immediately by second distinct press before pointerlockchange leaves look active',()=>{
 const h=mock();try{
  h.click(1);h.sync('look');h.lock(2);
  const e=h.esc(5);assert.ok(e.stopped);assert.equal(h.releases(),1);assert.deepEqual(h.notifications,['look','ui']);
  h.sync('ui');h.esc(6);assert.deepEqual(h.notifications,['look','ui','look']);
  h.unlock(7);assert.ok(h.c.active());assert.equal(h.root.dataset.pointerLock,'fallback');assert.deepEqual(h.notifications,['look','ui','look']);h.sync('look');
 }finally{h.dispose()}
});
test('late native lock for a canceled request is released and cannot put user back in look',()=>{
 const h=mock();try{
  h.click(1);assert.ok(h.c.pending);h.sync('look');h.esc(2);h.sync('ui');assert.equal(h.c.pending,false);
  h.lock(3);assert.equal(h.releases(),1);assert.equal(h.c.active(),false);h.unlock(4);assert.deepEqual(h.notifications,['look','ui']);
 }finally{h.dispose()}
});
test('focus/editor/dialog/coarse controls do not steal Escape, including dialog before React pause',()=>{
 const h=mock();try{
  const input=new FakeElement('input');input.parent=h.game;assert.equal(h.esc(1,{target:input}).stopped,false);
  const dialog=new FakeElement('dialog');dialog.parent=h.game;assert.equal(h.esc(2,{target:dialog}).stopped,false);
  h.game.dialog=true;assert.equal(h.esc(3).stopped,false);h.game.dialog=false;
  const outside=new FakeElement();assert.equal(h.esc(4,{target:outside}).stopped,false);
  h.sync('ui',true);assert.equal(h.esc(5).stopped,false);h.sync('ui');h.setThird(false);assert.equal(h.esc(6).stopped,false);assert.deepEqual(h.notifications,[]);
 }finally{h.dispose()}
 const mobile=mock('ui',true);try{assert.equal(mobile.esc(1).stopped,false);assert.equal(mobile.click(2).stopped,false);assert.deepEqual(mobile.notifications,[])}finally{mobile.dispose()}
});
test('fallback camera turns only after the first real movement sample, stops in UI and no untrusted lock attempt',()=>{
 const h=mock();try{
  h.esc(1,{isTrusted:false});assert.equal(h.requests(),0);
  h.c.fallbackMove({pointerType:'mouse',clientX:10,clientY:20} as PointerEvent);
  h.c.fallbackMove({pointerType:'mouse',clientX:14,clientY:18} as PointerEvent);
  assert.deepEqual(h.rotations,[[4,-2]]);h.esc(2);h.c.fallbackMove({pointerType:'mouse',clientX:20,clientY:20} as PointerEvent);assert.deepEqual(h.rotations,[[4,-2]]);
 }finally{h.dispose()}
});
test('a trusted gameplay movement may upgrade fallback once without swallowing movement input',()=>{
 const h=mock();try{
  h.esc(1);assert.equal(h.requests(),0);assert.equal(h.root.dataset.pointerLock,'fallback');
  const movement=h.esc(2,{key:'w',code:'KeyW'});assert.equal(movement.stopped,false);assert.equal(movement.defaultPrevented,false);assert.equal(h.requests(),1);
  h.c.lockerror();assert.equal(h.c.active(),true);h.esc(3,{key:'a',code:'KeyA'});assert.equal(h.requests(),1,'one opportunistic request per look session');
  h.esc(4);h.esc(5);h.esc(6,{key:'w',code:'KeyW',isTrusted:false});assert.equal(h.requests(),1);
  h.esc(7,{key:'w',code:'KeyW'});assert.equal(h.requests(),2);
 }finally{h.dispose()}
});
test('RpgClient Escape listener closes only panels, respects editing, and cannot toggle world cursor a second time',()=>{
 const code=readFileSync(new URL('../src/features/tanjo-rpg/client/RpgClient.tsx',import.meta.url),'utf8');
 const handler=code.match(/useEffect\(\(\)=>\{const listener=\(e:KeyboardEvent\)=>\{[^\n]+window\.addEventListener\('keydown',listener\)[^\n]+/g)?.find(s=>s.includes("e.key!=='Escape'"));
 assert.ok(handler);assert.ok(handler.includes("if(panel!=='none')"));assert.ok(handler.includes("setPanel('none');setCursorMode('ui')"));assert.ok(handler.includes('contenteditable'));assert.ok(!handler.includes("setCursorMode(m=>"));assert.ok(!handler.includes('if(lookActive)'));
});
