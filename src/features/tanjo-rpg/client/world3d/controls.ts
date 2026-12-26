import type {Props} from './shapes';

export class MouseLookControl{
  root:HTMLDivElement;canvas:HTMLCanvasElement;props:Props;rotate:(dx:number,dy:number)=>void;third:()=>boolean;locked=false;pending=false;appRelease=false;valid=false;x=0;y=0;lastNativeEscape=-Infinity;coarse:MediaQueryList;disposed=false;requestedGesture=false;
  constructor(root:HTMLDivElement,canvas:HTMLCanvasElement,props:Props,rotate:(dx:number,dy:number)=>void,third:()=>boolean){
    this.root=root;this.canvas=canvas;this.props=props;this.rotate=rotate;this.third=third;this.coarse=matchMedia('(pointer:coarse)');
    document.addEventListener('pointerlockchange',this.lockchange);document.addEventListener('pointerlockerror',this.lockerror);document.addEventListener('mousemove',this.lockmove,true);document.addEventListener('click',this.toggleClick,true);document.addEventListener('keydown',this.escape,true);window.addEventListener('blur',this.windowBlur);this.coarse.addEventListener('change',this.mediaChange);this.apply();
  }
  allowed(){return this.third()&&!this.props.cameraPaused}
  active(){return this.allowed()&&this.props.cursorMode==='look'}
  actual(){return document.pointerLockElement===this.canvas}
  reset(){this.valid=false}
  sync(props:Props){const was=this.active();this.props=props;const active=this.active();if(was!==active)this.reset();if(active&&this.requestedGesture){this.requestedGesture=false;this.root.focus({preventScroll:true})}if(!active&&this.actual())this.release(false);this.apply()}
  apply(){
    const active=this.active(),touch=this.coarse.matches;this.root.dataset.cursorMode=active?'look':'ui';this.root.dataset.pointerLock=touch?'touch':!active?'ui':this.actual()?'locked':'fallback';
    this.canvas.style.cursor=active&&!touch?'none':'default';
  }
  request(){
    if(this.disposed||!this.allowed()||this.coarse.matches||this.actual()||this.pending)return;
    this.reset();this.pending=true;this.appRelease=false;this.requestedGesture=true;
    if(typeof this.canvas.requestPointerLock!=='function'){this.fail();return}
    try{const result=this.canvas.requestPointerLock();if(result&&typeof result.catch==='function')result.catch(()=>this.fail())}catch{this.fail()}
  }
  fail(){if(this.disposed)return;this.pending=false;if(this.active()){this.root.focus({preventScroll:true});this.reset()}this.apply()}
  lockerror=()=>{if(this.pending)this.fail()};
  lockchange=()=>{
    if(this.disposed)return;const actual=this.actual(),was=this.locked;this.pending=false;this.locked=actual;this.reset();
    if(actual){this.appRelease=false;this.root.focus({preventScroll:true});if(!this.allowed())this.release(false);else if(!this.active())setTimeout(()=>{if(!this.disposed&&this.actual()&&!this.active())this.release(false)},0)}
    else if(was&&!this.appRelease){this.lastNativeEscape=performance.now();this.notifyUi()}
    this.appRelease=false;this.apply();
  };
  lockmove=(e:MouseEvent)=>{if(this.actual()&&this.active()&&!this.coarse.matches)this.rotate(e.movementX,e.movementY)};
  fallbackMove(e:PointerEvent){
    if(e.pointerType!=='mouse')return;
    if(!this.active()||this.coarse.matches||this.actual()){this.reset();return}
    if(this.valid)this.rotate(e.clientX-this.x,e.clientY-this.y);this.x=e.clientX;this.y=e.clientY;this.valid=true;
  }
  private isGameToggle(e:Event){const element=e.target instanceof Element?e.target.closest('[data-cursor-toggle]'):null,game=this.root.closest('.tanjo-rpg-root');return !!element&&!!game&&game.contains(element)&&!(element instanceof HTMLButtonElement&&element.disabled)}
  toggleClick=(e:MouseEvent)=>{
    if(!e.isTrusted||!this.isGameToggle(e)||!this.allowed()||this.coarse.matches)return;
    if('pointerType' in e&&(e as PointerEvent).pointerType==='touch')return;
    if(this.active())this.release(false);else this.request();
  };
  escape=(e:KeyboardEvent)=>{
    if(e.code!=='Escape'||e.repeat||!this.allowed())return;
    const nativeWindow=performance.now()-this.lastNativeEscape<240;
    if(nativeWindow||this.active()||this.actual()){
      e.preventDefault();e.stopImmediatePropagation();this.release(true);return
    }
    const target=e.target;if(target instanceof HTMLElement&&target.closest('input,textarea,select,[contenteditable=true],[role=dialog]'))return;
    if(e.isTrusted&&!this.coarse.matches)this.request();
  };
  notifyUi(){const callback=this.props.onCursorModeChange;this.props={...this.props,cursorMode:'ui'};callback?.('ui')}
  release(notify:boolean){
    this.pending=false;this.requestedGesture=false;this.reset();if(this.actual()){this.appRelease=true;try{document.exitPointerLock()}catch{}}else this.locked=false;
    if(notify)this.notifyUi();this.apply();
  }
  windowBlur=()=>{if(this.actual()||this.active())this.release(true);else this.reset()};
  suspend(){if(this.actual()||this.active())this.release(true);else this.reset()}
  mediaChange=()=>{if(this.coarse.matches&&this.actual())this.release(true);this.apply()};
  dispose(){this.disposed=true;this.release(false);document.removeEventListener('pointerlockchange',this.lockchange);document.removeEventListener('pointerlockerror',this.lockerror);document.removeEventListener('mousemove',this.lockmove,true);document.removeEventListener('click',this.toggleClick,true);document.removeEventListener('keydown',this.escape,true);window.removeEventListener('blur',this.windowBlur);this.coarse.removeEventListener('change',this.mediaChange)}
}
