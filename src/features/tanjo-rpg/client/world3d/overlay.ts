import * as T from 'three';
import {clamp,V,type Pose,type Props,type Unit} from './shapes';
export type Nearby={id:string,position:T.Vector3,radius:number,distance:number,label?:string,pointer?:boolean,disabled?:boolean,selected?:boolean};
type HpView={root:HTMLDivElement,track:HTMLDivElement,fill:HTMLDivElement,amount:HTMLSpanElement,pose:Pose,height:number,unit:Unit};

export class WorldOverlay{
  root:HTMLDivElement;layer:HTMLDivElement;hint:HTMLButtonElement;hp=new Map<string,HpView>();coarse:MediaQueryList;activate:()=>void;nearest:Nearby|null=null;
  constructor(root:HTMLDivElement,activate:()=>void){
    this.root=root;this.activate=activate;this.coarse=matchMedia('(pointer:coarse)');this.layer=document.createElement('div');this.layer.dataset.hpOverlay='';this.layer.setAttribute('aria-hidden','true');this.layer.style.cssText='position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden';
    this.root.appendChild(this.layer);this.hint=document.createElement('button');this.hint.type='button';this.hint.dataset.interactionHint='';this.hint.textContent='E';this.hint.setAttribute('aria-label','E');
    this.hint.style.cssText='display:none;position:absolute;z-index:3;left:0;top:0;min-width:29px;height:29px;align-items:center;justify-content:center;color:#fff1cb;background:#172031e8;border:1px solid #f4d49a;border-radius:7px;padding:0 7px;font:800 15px system-ui;box-shadow:0 2px 11px #0c111f80;touch-action:manipulation;transform:translate(-50%,-115%)';
    this.hint.addEventListener('click',this.touchInteract);this.hint.addEventListener('pointerdown',this.stopPointer);this.root.appendChild(this.hint);this.coarse.addEventListener('change',this.setTouch);this.setTouch();
  }
  setTouch=()=>{const touch=this.coarse.matches;this.hint.style.pointerEvents=touch?'auto':'none';this.hint.tabIndex=touch?0:-1;this.hint.setAttribute('aria-hidden',touch?'false':'true');this.hint.style.minWidth=touch?'44px':'29px';this.hint.style.height=touch?'44px':'29px'};
  stopPointer=(e:PointerEvent)=>e.stopPropagation();
  touchInteract=(e:MouseEvent)=>{e.stopPropagation();if(this.coarse.matches&&this.nearest)this.activate()};
  clear(){this.hp.clear();this.layer.replaceChildren();this.nearest=null;this.hint.style.display='none';this.root.dataset.nearbyInteraction=''}
  private add(unit:Unit,pose:Pose,enemy:boolean){
    pose.body.updateWorldMatrix(true,true);const height=Number.isFinite(pose.body.userData.runtimeHeight)?pose.body.userData.runtimeHeight:(new T.Box3().setFromObject(pose.body).max.y-pose.body.position.y)/Math.max(.1,pose.baseScale);
    const root=document.createElement('div'),track=document.createElement('div'),fill=document.createElement('div'),amount=document.createElement('span');
    root.dataset.hpUnit=unit.id;root.dataset.side=enemy?'enemy':'ally';
    root.style.cssText='position:absolute;left:0;top:0;width:64px;transform:translate(-50%,-100%);box-sizing:border-box;opacity:.97;filter:drop-shadow(0 1px 2px #1119);display:none;pointer-events:none';
    amount.style.cssText='display:block;text-align:center;font:700 10px/1.1 system-ui;color:#fff9df;text-shadow:1px 1px 2px #000,-1px -1px 1px #10111c;margin-bottom:3px;white-space:nowrap;text-overflow:clip';
    track.style.cssText='height:7px;background:#131a28ee;border:1px solid #d9d8e6a6;border-radius:3px;overflow:hidden;box-sizing:border-box';
    fill.style.cssText='height:100%;width:100%;background:#59bed3;border-radius:1px';
    track.appendChild(fill);root.append(amount,track);this.layer.appendChild(root);
    const view={root,track,fill,amount,pose,height:Math.max(.78,height),unit};this.hp.set(unit.id,view);return view;
  }
  sync(p:Props,units:Map<string,Pose>,battle:boolean){
    if(!battle){if(this.hp.size){this.hp.clear();this.layer.replaceChildren()}return}
    const present=new Set<string>();
    for(const [enemy,list] of [[false,p.party??[]],[true,p.enemies??[]]] as const){for(const unit of list){
      present.add(unit.id);const pose=units.get(unit.id);if(!pose)continue;let view=this.hp.get(unit.id);if(!view)view=this.add(unit,pose,enemy);view.unit=unit;view.pose=pose;
      const hp=clamp(Number.isFinite(unit.hp)?unit.hp:0,0,Math.max(1,unit.maxHp||1)),max=Math.max(1,unit.maxHp||1),ratio=hp/max,active=unit.id===p.activeUnit,target=unit.id===p.target;
      rootData(view.root,'hp',String(hp));rootData(view.root,'maxHp',String(max));rootData(view.root,'active',String(active));rootData(view.root,'target',String(target));rootData(view.root,'alive',String(hp>0));
      view.fill.style.width=(ratio*100).toFixed(2)+'%';view.fill.style.background=ratio<.27?'#dc9c64':enemy?'#e8ae73':'#66cad7';
      view.track.style.borderColor=target?'#f5d697':active?'#bdf4fb':'#c5d0e3a3';view.track.style.boxShadow=target?'0 0 5px #f3cd7f8c':active?'0 0 5px #8bdae687':'none';
      view.amount.textContent=Math.ceil(hp)+'/'+Math.ceil(max);if(hp<=0)view.root.style.display='none';
    }}
    for(const [id,view] of this.hp)if(!present.has(id)){view.root.remove();this.hp.delete(id)}
  }
  positions(camera:T.PerspectiveCamera,nearest:Nearby|null){
    const width=this.root.clientWidth,height=this.root.clientHeight;if(!width||!height)return;
    const projected=V(),placed:{x:number,y:number,w:number}[]=[];
    for(const v of this.hp.values()){
      if(!v.pose.alive||v.unit.hp<=0){v.root.style.display='none';continue}
      const visual=v.pose.body.userData.runtimeHeight?v.pose.body.children.at(-1)??v.pose.body:v.pose.body.children[0]??v.pose.body;projected.set(0,v.height+.30,0);visual.localToWorld(projected);projected.project(camera);
      const inView=projected.z>=-1&&projected.z<=1&&Math.abs(projected.x)<.97&&Math.abs(projected.y)<.96;
      if(!inView){v.root.style.display='none';continue}
      const x=(projected.x+1)*width*.5;let y=(1-projected.y)*height*.5;const barW=clamp(width*.052,44,82);
      for(const prev of placed)if(Math.abs(x-prev.x)<(barW+prev.w)*.5+3&&Math.abs(y-prev.y)<24)y=prev.y-24;
      placed.push({x,y,w:barW});v.root.style.display='block';v.root.style.width=barW+'px';v.root.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) translate(-50%,-100%)';
    }
    this.nearest=nearest;rootData(this.root,'nearbyInteraction',nearest?.id??'');const label=nearest?.pointer?(nearest.label??'')+(nearest.selected?' ✓':nearest.disabled?' 🔒':''):nearest?.label?'E · '+nearest.label:'E';this.hint.dataset.ritualPointer=String(!!nearest?.pointer);this.hint.dataset.ritualBlocked=String(!!nearest?.disabled);this.hint.style.opacity=nearest?.disabled?'.65':'1';this.hint.style.pointerEvents=nearest?.pointer?'none':this.coarse.matches?'auto':'none';if(this.hint.textContent!==label){this.hint.textContent=label;this.hint.setAttribute('aria-label',label)}
    if(!nearest){this.hint.style.display='none';return}
    projected.copy(nearest.position).project(camera);const visible=projected.z>=-1&&projected.z<=1&&Math.abs(projected.x)<1.1&&Math.abs(projected.y)<1.1;
    const x=visible?clamp((projected.x+1)*width*.5,width*.10,width*.90):width*.50,y=visible?clamp((1-projected.y)*height*.5,height*.18,height*.73):height*.70;
    this.hint.style.display='flex';this.hint.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) translate(-50%,-112%)';
  }
  dispose(){this.clear();this.coarse.removeEventListener('change',this.setTouch);this.hint.removeEventListener('click',this.touchInteract);this.hint.removeEventListener('pointerdown',this.stopPointer);this.hint.remove();this.layer.remove()}
}
function rootData(el:HTMLElement,key:string,value:string){if(el.dataset[key]!==value)el.dataset[key]=value}
