import * as T from 'three';
import { AssetSession,type AssetLease } from './asset-cache';

type Quality='low'|'medium'|'high';
type ClipInfo={name:string;loop?:boolean;skill?:string;auto_duration_ms?:number;manual_duration_ms?:number|null;speed_mps?:number;visual_markers?:Record<string,{auto_ms:number;manual_ms?:number|null}>};
type Manifest={asset:string;form:number;profiles:Record<string,{file:string}>;animations:ClipInfo[];anchors?:Record<string,unknown>};
export type CompanionMotion={moving?:boolean;flying?:boolean;speed?:number;activity?:string;action?:string;eventSeq?:number;actionDuration?:number;dead?:boolean;hit?:boolean;reduced?:boolean};
const ROOT='/tanjo-pets-assets/glb/companions/';
const ASSETS:Record<number,{folder:string;manifest:string}>={
  15:{folder:'granite',manifest:'Granite-Runtime-Manifest.json'},
  7:{folder:'aurelia',manifest:'Aurelia-Manifest.json'}
};
export function supportsCompanion(petId:number){return Object.hasOwn(ASSETS,petId)}
function release(root:T.Object3D){
  const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>(),textures=new Set<T.Texture>(),images=new Set<ImageBitmap>(),skeletons=new Set<T.Skeleton>();
  root.traverse(obj=>{
    if(obj instanceof T.Mesh){geometries.add(obj.geometry);for(const m of Array.isArray(obj.material)?obj.material:[obj.material])materials.add(m)}
    if(obj instanceof T.SkinnedMesh)skeletons.add(obj.skeleton);
  });
  for(const m of materials)for(const value of Object.values(m))if(value instanceof T.Texture)textures.add(value);
  for(const s of skeletons)s.dispose();
  for(const g of geometries)g.dispose();
  for(const m of materials)m.dispose();
  for(const t of textures){const image=t.source?.data;if(typeof ImageBitmap!=='undefined'&&image instanceof ImageBitmap)images.add(image);t.dispose()}
  for(const image of images)image.close();
}
const stationClip=(value:string)=>{
  const id=value.toLowerCase();
  if(/sofa|chair|seat|bench|sit/.test(id))return 'sit';
  if(/bed|sleep|rest|lie|nest/.test(id))return 'sleep';
  if(/fire|hearth/.test(id))return 'fire';
  if(/book|window|table|garden|inspect|workbench|wardrobe|watch|glass|write/.test(id))return 'inspect';
  if(/companion|wave|pet|greet/.test(id))return 'wave';
  return '';
};
export class CompanionRuntime{
  readonly root:T.Group;
  readonly manifest:Manifest;
  readonly petId:number;
  readonly mixer:T.AnimationMixer;
  readonly height:number;
  private clips=new Map<string,T.AnimationClip>();
  private clipNames=new Map<string,string>();
  private anchors=new Map<string,T.Object3D>();
  private retiring=new Map<T.AnimationAction,number>();
  private clock=0;
  private infos=new Map<string,ClipInfo>();
  private skills=new Map<string,string>();
  private current?:T.AnimationAction;
  private currentName='';
  private oneShot=false;
  private finished=false;
  private lastEvent?:number;
  private lastEventName='';
  private station='';
  private dead=false;
  private airborne=false;
  private disposed=false;
  private lease?:AssetLease;
  private ownSession?:AssetSession;
  constructor(petId:number,root:T.Group,clips:T.AnimationClip[],manifest:Manifest,lease?:AssetLease,ownSession?:AssetSession){
    this.lease=lease;this.ownSession=ownSession;
    this.petId=petId;this.root=root;this.manifest=manifest;this.mixer=new T.AnimationMixer(root);
    this.root.name='CompanionGLB:'+manifest.asset;
    for(const clip of clips){this.clips.set(clip.name,clip);this.clipNames.set(clip.name.toLowerCase(),clip.name)}
    for(const info of manifest.animations){if(this.clips.has(info.name)){this.infos.set(info.name,info);if(info.skill)this.skills.set(info.skill,info.name)}}
    this.root.traverse(obj=>{if(obj.name&&!this.anchors.has(obj.name))this.anchors.set(obj.name,obj);if(obj instanceof T.Mesh){obj.castShadow=true;obj.receiveShadow=false;obj.userData.shadowEligible=true;obj.userData.shadowReceive=false;obj.userData.shadowImportance=1}});
    root.updateMatrixWorld(true);
    this.height=new T.Box3().setFromObject(root).getSize(new T.Vector3()).y;
    this.mixer.addEventListener('finished',this.onFinished);
    this.play(this.choose('Idle'),false);
  }
  private choose(...names:string[]){for(const name of names){const exact=this.clipNames.get(name.toLowerCase());if(exact)return exact}return ''}
  private match(regex:RegExp){return [...this.clips.keys()].find(n=>regex.test(n))??''}
  private onFinished=(e:{action:T.AnimationAction})=>{if(e.action===this.current)this.finished=true};
  private play(name:string,once?:boolean,duration?:number,force=false){
    if(!name||this.disposed)return;
    const clip=this.clips.get(name);if(!clip)return;
    const loop=once===undefined?(this.infos.get(name)?.loop??false):!once;
    if(name===this.currentName&&!force)return;
    const previous=this.current,next=this.mixer.clipAction(clip);
    this.retiring.delete(next);
    if(previous===next)previous.stop();
    next.reset();next.enabled=true;next.clampWhenFinished=!loop;next.setLoop(loop?T.LoopRepeat:T.LoopOnce,loop?Infinity:1);
    next.setEffectiveWeight(1);next.setEffectiveTimeScale(duration&&duration>0?clip.duration/duration:1);next.play();
    if(previous&&previous!==next){previous.fadeOut(.14);next.fadeIn(.14);this.retiring.set(previous,this.clock+.14)}
    this.current=next;this.currentName=name;this.oneShot=!loop;this.finished=false;
  }
  private advance(dt:number){const step=Math.min(dt,.25);this.clock+=step;this.mixer.update(step);for(const [action,until] of this.retiring){if(this.clock>=until&&action!==this.current){action.stop();this.retiring.delete(action)}}}
  moveSpeed(mode:'walk'|'run'){const name=mode==='walk'?this.choose('Walk','Flight','Fly'):this.choose('Run','Flight','Fly');return this.infos.get(name)?.speed_mps??(mode==='walk'?0.75:1.5)}
  clipForAction(action:string){
    if(this.skills.has(action))return this.skills.get(action)!;
    const exact=this.choose(action);if(exact)return exact;
    if(action==='hit')return this.choose('Hit','Hit_Air','Hit_Ground');
    if(action==='jump')return this.choose('Jump','Takeoff','Flight_Takeoff');
    const prefixes:Record<string,string>={ultimate:'Ultimate',ward:'Ward',heal:'Heal',strike:'Strike',attack:'Attack'};
    return prefixes[action]?this.match(new RegExp('^'+prefixes[action]+'[_-]')):'';
  }
  markerTimingMs(action:string,marker:string,durationSeconds?:number){
    const info=this.infos.get(this.clipForAction(action)),time=info?.visual_markers?.[marker]?.auto_ms;
    if(time===undefined)return undefined;
    return durationSeconds&&info?.auto_duration_ms?time*durationSeconds*1000/info.auto_duration_ms:time;
  }
  anchorPosition(name:string,out=new T.Vector3()){
    const obj=this.anchors.get(name)??this.anchors.get(T.PropertyBinding.sanitizeNodeName(name));return obj?.getWorldPosition(out);
  }
  get animationName(){return this.currentName}
  update(dt:number,state:CompanionMotion={}){
    if(this.disposed)return;
    if(!Number.isFinite(dt)||dt<0)dt=0;
    const active=state.action??(state.hit?'hit':'');
    const eventChanged=active!==''&&(state.eventSeq!==undefined?state.eventSeq!==this.lastEvent:active!==this.lastEventName);
    if(state.dead){
      if(!this.dead){this.dead=true;this.station='';this.play(this.choose('Lie','Death','Fall','Hit','Rest'),true,undefined,true)}
    }else{
      if(this.dead){this.dead=false;this.play(this.choose('Idle'),false)}
      if(eventChanged){this.lastEvent=state.eventSeq;this.lastEventName=active;const clip=this.clipForAction(active);if(clip){this.station='';this.play(clip,true,state.actionDuration,true)}}
      if(!active&&state.eventSeq===undefined)this.lastEventName='';
      if(!(this.oneShot&&!this.finished)){
        if(state.flying&&this.choose('Flight')){
          if(!this.airborne){this.airborne=true;this.play(this.choose('Takeoff')||this.choose('Flight'),!!this.choose('Takeoff'));this.advance(dt);return}
          this.play(this.choose(state.moving?'Flight':'Hover','Flight'),false);this.advance(dt);return
        }
        if(this.airborne){this.airborne=false;const land=this.choose('Land');if(land){this.play(land,true);this.advance(dt);return}}
        if(state.moving){
          if(this.station==='sit'||this.station==='sleep'){
            const stand=this.station==='sit'?this.choose('Stand','Rise','RecoverLie'):this.choose('RecoverLie','Stand','Rise');this.station='';
            if(stand)this.play(stand,true);
          }
          this.station='';
          if(!(this.oneShot&&!this.finished)){
            const speed=state.speed??this.moveSpeed('run'),walk=speed<=this.moveSpeed('walk')*1.35;
            const clip=walk?this.choose('Walk','Flight','Fly','Run'):this.choose('Run','Flight','Fly','Walk');
            this.play(clip,false);
            const native=this.infos.get(clip)?.speed_mps;
            if(this.current&&native&&Number.isFinite(speed))this.current.setEffectiveTimeScale(T.MathUtils.clamp(speed/native,0.25,3.0));
          }
        }else{
          const act=stationClip(state.activity??'');
          if(act!==this.station){
            this.station=act;
            if(act==='sit')this.play(this.choose('Sit','Perch','Land'),true);
            else if(act==='sleep')this.play(this.choose('Lie','Sit','Perch','Land'),true);
            else if(act==='fire')this.play(this.choose('Interact_StokeFire','interact_fireplace','Interact_Inspect'),true);
            else if(act==='inspect')this.play(this.choose('Interact_Inspect','interact_window','Interact_Look'),true);
            else if(act==='wave')this.play(this.choose('Interact_Wave','interact_social','Interact_Greet'),true);
          }
          if(!(this.oneShot&&!this.finished)){
            if(act==='sit')this.play(this.choose('Rest','Perch_Idle','Idle'),false);
            else if(act==='sleep')this.play(this.choose('Sleep','Rest','Perch_Idle','Idle'),false);
            else this.play(this.choose('Idle'),false);
          }
        }
      }
    }
    this.advance(dt);
  }
  dispose(){
    if(this.disposed)return;this.disposed=true;
    this.mixer.removeEventListener('finished',this.onFinished);this.mixer.stopAllAction();this.mixer.uncacheRoot(this.root);
    this.root.removeFromParent();this.retiring.clear();this.anchors.clear();if(this.lease)this.lease.release();else{release(this.root);this.root.clear()}this.ownSession?.dispose();
  }
}
export async function loadCompanionRuntime(petId:number,quality:Quality,session?:AssetSession):Promise<CompanionRuntime>{
  const config=ASSETS[petId];if(!config)throw new Error('Unsupported companion');
  const base=ROOT+config.folder+'/',assets=session??new AssetSession();
  let lease:AssetLease|undefined;
  try{
    const manifest=await assets.json<Manifest>(base+config.manifest);
    if(manifest.form!==1||!Array.isArray(manifest.animations)||!manifest.profiles)throw new Error('Invalid companion manifest');
    const coarse=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
    const profile=quality==='high'&&!coarse?manifest.profiles.HD:manifest.profiles.Mobile;
    if(!profile||!/^[A-Za-z0-9.-]+\.glb$/.test(profile.file))throw new Error('Invalid companion model');
    lease=await assets.acquireGLTF(base+profile.file,{retain:true});
    if(!lease.animations.some(c=>c.name.toLowerCase()==='idle'))throw new Error('Missing companion idle animation');
    for(const info of manifest.animations)if(!lease.animations.some(c=>c.name===info.name))throw new Error('Missing companion animation: '+info.name);
    return new CompanionRuntime(petId,lease.scene,lease.animations,manifest,lease,session?undefined:assets);
  }catch(error){lease?.release();if(!session)assets.dispose();throw error}
}
