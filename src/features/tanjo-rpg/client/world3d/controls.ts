import type {Props} from './shapes';

type CursorMode='look'|'ui';
export function editableEscapeTarget(target:EventTarget|null){
  return target instanceof Element&&!!target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])');
}

export class MouseLookControl{
  root:HTMLDivElement;canvas:HTMLCanvasElement;props:Props;rotate:(dx:number,dy:number)=>void;third:()=>boolean;locked=false;pending=false;appRelease=false;valid=false;x=0;y=0;coarse:MediaQueryList;disposed=false;
  private lastSynced:CursorMode;private awaitingEcho?:CursorMode;private requestToken=0;private nativeUnlockAt=-Infinity;private upgradeAttempted=false;
  constructor(root:HTMLDivElement,canvas:HTMLCanvasElement,props:Props,rotate:(dx:number,dy:number)=>void,third:()=>boolean){
    this.root=root;this.canvas=canvas;this.props=props;this.rotate=rotate;this.third=third;this.lastSynced=props.cursorMode??'ui';this.coarse=matchMedia('(pointer:coarse)');
    document.addEventListener('pointerlockchange',this.lockchange);document.addEventListener('pointerlockerror',this.lockerror);document.addEventListener('mousemove',this.lockmove,true);document.addEventListener('click',this.toggleClick,true);document.addEventListener('keydown',this.escape,true);window.addEventListener('blur',this.windowBlur);this.coarse.addEventListener('change',this.mediaChange);this.apply();
  }
  allowed(){return this.third()&&!this.props.cameraPaused}
  active(){return this.allowed()&&this.props.cursorMode==='look'}
  actual(){return document.pointerLockElement===this.canvas}
  reset(){this.valid=false}
  sync(props:Props){
    const was=this.active(),incoming=props.cursorMode??'ui';
    if(this.awaitingEcho!==undefined){
      if(incoming===this.awaitingEcho)this.awaitingEcho=undefined;
      else if(incoming===this.lastSynced&&this.third()&&!props.cameraPaused)props={...props,cursorMode:this.awaitingEcho};
      else this.awaitingEcho=undefined;
    }
    this.lastSynced=incoming;this.props=props;
    const active=this.active();if(was!==active){this.reset();this.upgradeAttempted=false}
    if(active&&!was&&!this.coarse.matches)this.root.focus({preventScroll:true});
    if(!active&&(this.actual()||this.pending))this.release(false);
    this.apply();
  }
  private notifyMode(mode:CursorMode){
    if((this.props.cursorMode??'ui')!==mode){
      const callback=this.props.onCursorModeChange;this.props={...this.props,cursorMode:mode};this.awaitingEcho=mode===this.lastSynced?undefined:mode;this.upgradeAttempted=false;this.reset();this.apply();callback?.(mode);
    }else this.apply();
  }
  apply(){
    const active=this.active(),touch=this.coarse.matches;this.root.dataset.cursorMode=active?'look':'ui';this.root.dataset.pointerLock=touch?'touch':!active?'ui':this.actual()?'locked':'fallback';
    this.canvas.style.cursor=active&&!touch?'none':'default';
  }
  private cancelRequest(){if(this.pending){this.pending=false;this.requestToken++}}
  request(){
    if(this.disposed||!this.active()||this.coarse.matches||this.actual()||this.pending||this.upgradeAttempted)return;
    this.upgradeAttempted=true;this.reset();this.pending=true;const token=++this.requestToken;
    if(typeof this.canvas.requestPointerLock!=='function'){this.fail(token);return}
    try{const result=this.canvas.requestPointerLock();if(result&&typeof result.catch==='function')result.catch(()=>this.fail(token))}catch{this.fail(token)}
  }
  fail(token=this.requestToken){if(this.disposed||!this.pending||token!==this.requestToken)return;this.pending=false;if(this.active()){this.root.focus({preventScroll:true});this.reset()}this.apply()}
  lockerror=()=>{if(this.pending)this.fail()};
  lockchange=(e:Event)=>{
    if(this.disposed)return;const actual=this.actual(),was=this.locked;this.locked=actual;this.reset();
    if(actual){
      this.cancelRequest();this.appRelease=false;
      if(!this.active()||this.coarse.matches)this.release(false);else this.root.focus({preventScroll:true});
    }else{
      const expected=this.appRelease;this.appRelease=false;
      if(was&&!expected){this.nativeUnlockAt=e.timeStamp;this.cancelRequest();this.notifyMode('ui')}
    }
    this.apply();
  };
  lockmove=(e:MouseEvent)=>{if(this.actual()&&this.active()&&!this.coarse.matches)this.rotate(e.movementX,e.movementY)};
  fallbackMove(e:PointerEvent){
    if(e.pointerType!=='mouse')return;
    if(!this.active()||this.coarse.matches||this.actual()){this.reset();return}
    if(this.valid)this.rotate(e.clientX-this.x,e.clientY-this.y);this.x=e.clientX;this.y=e.clientY;this.valid=true;
  }
  private isGameToggle(e:Event){const element=e.target instanceof Element?e.target.closest('[data-cursor-toggle]'):null,game=this.root.closest('.tanjo-rpg-root');return !!element&&!!game&&game.contains(element)&&!(element instanceof HTMLButtonElement&&element.disabled)}
  private consume(e:Event){e.preventDefault();e.stopImmediatePropagation()}
  private toggle(nativeGesture:boolean){
    if(this.active())this.release(true);
    else{this.notifyMode('look');this.root.focus({preventScroll:true});if(nativeGesture)this.request()}
  }
  toggleClick=(e:MouseEvent)=>{
    if(this.disposed||!e.isTrusted||e.defaultPrevented||!this.isGameToggle(e)||!this.allowed()||this.coarse.matches)return;
    if('pointerType' in e&&(e as PointerEvent).pointerType==='touch')return;
    this.consume(e);this.toggle(e.isTrusted);
  };
  escape=(e:KeyboardEvent)=>{
    if(this.disposed||e.defaultPrevented||e.repeat||!this.allowed()||this.coarse.matches)return;
    if(e.code!=='Escape'&&e.key!=='Escape'){
      if(e.isTrusted&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!this.root.closest('.tanjo-rpg-root')?.querySelector('[role=dialog]')&&(e.target===this.root||e.target===this.canvas)&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))this.request();
      return;
    }
    const target=e.target,game=this.root.closest('.tanjo-rpg-root');
    if(editableEscapeTarget(target)||target instanceof Element&&target.closest('[role=dialog]'))return;
    if(game?.querySelector('[role=dialog]'))return;
    if(target instanceof Element&&target!==document.body&&target!==document.documentElement&&!game?.contains(target)&&!this.root.contains(target)&&!this.actual())return;
    // A queued key event created before a native unlock is stale, not a new press.
    // Never use a wall-clock cooldown: a distinct Escape must work immediately.
    if(e.timeStamp<this.nativeUnlockAt){this.consume(e);return}
    this.nativeUnlockAt=-Infinity;this.consume(e);this.toggle(false);
  };
  release(notify:boolean){
    this.cancelRequest();this.reset();
    if(this.actual()&&!this.appRelease){this.appRelease=true;try{document.exitPointerLock()}catch{this.appRelease=false}}
    if(notify)this.notifyMode('ui');else this.apply();
  }
  windowBlur=()=>{if(this.actual()||this.active()||this.pending)this.release(true);else this.reset()};
  suspend(){if(this.actual()||this.active()||this.pending)this.release(true);else this.reset()}
  mediaChange=()=>{if(this.coarse.matches&&(this.actual()||this.active()||this.pending))this.release(true);this.apply()};
  dispose(){this.disposed=true;this.release(false);document.removeEventListener('pointerlockchange',this.lockchange);document.removeEventListener('pointerlockerror',this.lockerror);document.removeEventListener('mousemove',this.lockmove,true);document.removeEventListener('click',this.toggleClick,true);document.removeEventListener('keydown',this.escape,true);window.removeEventListener('blur',this.windowBlur);this.coarse.removeEventListener('change',this.mediaChange)}
}
