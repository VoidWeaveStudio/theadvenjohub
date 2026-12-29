import * as T from 'three';
import {AssetSession,type AssetLease} from './asset-cache';
import {settleAll} from './scene-assets';
import {heroStream,STREAM_PACKS_ENABLED} from './streaming-assets';

export const HERO_ASSET_ROOT='/tanjo-pets-assets/glb/hero/';
export const HERO_WALK_SPEED=1.38/(34/30);
export const HERO_RUN_SPEED=3;
export const HERO_HEIGHT=2.00651;
export const HERO_CAPSULE_RADIUS=.38;
const CLIPS=['idle','walk','run','jump','idle_staff','walk_staff','run_staff','jump_staff','hit','attack','strike','heal','ward','ultimate'] as const;
type ClipName=typeof CLIPS[number];
type ActionName='jump'|'hit'|'attack'|'strike'|'heal'|'ward'|'ultimate';
type Marker={name:string,time_s:number};
type ClipDefinition={duration_s:number,loop:boolean,weapon_visible:boolean,markers:Marker[],root_motion:{mode:string,direction:number[],distance_m:number,duration_s:number,speed_m_s:number}};
type Gameplay={clips:Record<ClipName,ClipDefinition>};
type Attachment={main:string,weapon:string,alternate_mask:string,weapon_attach_socket:string,weapon_emitter:string,rig_bone_names:string[]};
type Slot={owner:string,asset:string,node_name:string,node_index:number,default_visible:boolean};
type Slots={slots:Record<string,Slot>,joint_count:number};
export type HeroFrame={moving?:boolean,movementSpeed?:number,armed:boolean,reduced?:boolean,action?:string,eventSeq?:number,actionDuration?:number,eventElapsed?:number,dead?:boolean,onMarker?:(name:string,position:T.Vector3)=>void};
const actions=new Set<string>(['jump','hit','attack','strike','heal','ward','ultimate']);
function eachMesh(root:T.Object3D,visit:(mesh:T.Mesh)=>void){root.traverse(o=>{if(o instanceof T.Mesh)visit(o)})}
function setup(root:T.Object3D){eachMesh(root,m=>{m.castShadow=true;m.receiveShadow=false;m.userData.shadowEligible=true;m.userData.shadowReceive=false;m.userData.shadowImportance=.4;if(m instanceof T.SkinnedMesh)m.frustumCulled=false})}
function shareSkeletons(root:T.Object3D){
 const palettes:T.Skeleton[]=[];
 eachMesh(root,m=>{if(!(m instanceof T.SkinnedMesh))return;
  const current=m.skeleton,shared=palettes.find(s=>s.bones.length===current.bones.length&&s.boneInverses.length===current.boneInverses.length&&s.bones.every((bone,i)=>bone===current.bones[i])&&s.boneInverses.every((matrix,i)=>matrix.equals(current.boneInverses[i])));
  if(shared)m.skeleton=shared;else palettes.push(current)
 });
}
const strideClip=(name:ClipName)=>name==='walk'||name==='run'||name==='walk_staff'||name==='run_staff';
const idleClip=(name:ClipName)=>name==='idle'||name==='idle_staff';
export class HeroRuntime{
 readonly root=new T.Group();
 readonly mixer:T.AnimationMixer;
 private readonly clipActions=new Map<ClipName,T.AnimationAction>();
 private readonly weights=new Map<T.AnimationAction,number>();
 private transition?:{target:T.AnimationAction,from:Map<T.AnimationAction,number>,elapsed:number,duration:number};
 private staffLease?:AssetLease;
 private ivoryLease?:AssetLease;
 private maskSkeletons=new Set<T.Skeleton>();
 private current?:T.AnimationAction;
 private currentName?:ClipName;
 private currentEvent?:number;
 private activeAction=false;
 private onceElapsed=0;
 private onceDuration=0;
 private markerCursor=0;
 private armed=false;
 private staff?:T.Group;
 private emitter?:T.Object3D;
 private pendingStaff?:Promise<void>;
 private ivory?:T.Object3D;
 private pendingIvory?:Promise<void>;
 private maskWanted:'Astral'|'Ivory'='Astral';
 private disposed=false;
 private combatLease?:AssetLease;
 private pendingCombat?:Promise<void>;
 private deadTime=0;
 constructor(private core:AssetLease,private session:AssetSession,private ownSession:boolean,private gameplay:Gameplay,private contract:Attachment,private slots:Slots,private astral:T.Object3D,private staffSocket:T.Object3D,private streamed=false){
  this.root.name='TANJO_EtherWanderer_V41';
  this.root.add(core.scene);shareSkeletons(core.scene);setup(core.scene);this.mixer=new T.AnimationMixer(core.scene);
  this.registerClips(core.animations,streamed?heroStream.baseClips as ClipName[]:CLIPS);
  this.play('idle',.0);this.mixer.update(0);
 }
 private registerClips(clips:T.AnimationClip[],names:readonly ClipName[]){
  const validated=names.map(name=>{const clip=clips.find(c=>c.name===name),def=this.gameplay.clips[name];if(!clip||!def||Math.abs(clip.duration-def.duration_s)>.002)throw new Error('Hero animation contract mismatch: '+name);return {name,clip,def}});
  for(const {name,clip,def} of validated){if(this.clipActions.has(name))continue;const action=this.mixer.clipAction(clip);action.setLoop(def.loop?T.LoopRepeat:T.LoopOnce,def.loop?Infinity:1);action.clampWhenFinished=!def.loop;this.clipActions.set(name,action)}
 }
 get combatReady(){return heroStream.combatClips.every(name=>this.clipActions.has(name as ClipName))}
 async ensureCombat(){
  if(this.combatReady||this.disposed)return;
  if(!this.pendingCombat)this.pendingCombat=this.session.acquireGLTF(heroStream.combat,{retain:true}).then(lease=>{
   if(this.disposed){lease.release();return}
   try{this.registerClips(lease.animations,heroStream.combatClips as ClipName[]);this.combatLease=lease}catch(e){lease.release();throw e}
  }).finally(()=>{this.pendingCombat=undefined});
  return this.pendingCombat
 }
 get animation(){return this.currentName??'idle'}
 get hasStaff(){return this.armed&&!!this.staff}
 get mask(){return this.maskWanted}
 markerTime(name:string,marker:string,duration?:number){const clip=this.gameplay.clips[name as ClipName],m=clip?.markers.find(v=>v.name.toLowerCase()===marker.toLowerCase());return clip&&m?m.time_s*(duration??clip.duration_s)/clip.duration_s:null}
 emitterPosition(out=new T.Vector3()){if(this.armed&&this.emitter)return this.emitter.getWorldPosition(out);return this.root.localToWorld(out.set(0,1.3,.15))}
 async setStaff(armed:boolean){this.armed=armed;if(this.staff)this.staff.visible=armed;if(!armed||this.staff||this.disposed)return;
  if(!this.pendingStaff){this.pendingStaff=this.session.acquireGLTF(HERO_ASSET_ROOT+this.contract.weapon).then(gltf=>{if(this.disposed){gltf.release();return}const emitter=gltf.scene.getObjectByName('StaffEmitter');if(!emitter){gltf.release();throw new Error('Hero staff emitter absent')}gltf.scene.name='TANJO_EquippedStaff';gltf.scene.position.set(0,0,0);gltf.scene.quaternion.identity();gltf.scene.scale.setScalar(1);setup(gltf.scene);this.staffSocket.add(gltf.scene);this.staff=gltf.scene;this.staffLease=gltf;this.emitter=emitter;this.staff.visible=this.armed;}).finally(()=>{this.pendingStaff=undefined});}
  return this.pendingStaff;
 }
 async setMask(mask:'Astral'|'Ivory'){
  if(this.disposed)return;this.maskWanted=mask;
  if(mask==='Astral'){this.astral.visible=true;if(this.ivory)this.ivory.visible=false;return}
  if(!this.ivory&&!this.pendingIvory)this.pendingIvory=this.session.acquireGLTF(HERO_ASSET_ROOT+this.contract.alternate_mask).then(async alt=>{
   if(this.disposed){alt.release();return}
   try{const definition=this.slots.slots['Mask/Ivory'],node=await alt.node(definition.node_index);if(this.disposed){alt.release();return}const originalParent=node.parent;if(!originalParent||!this.astral.parent)throw new Error('Hero alternate mask parent absent');
    const bones=new Map<string,T.Bone>();
    this.core.scene.traverse(o=>{if(o instanceof T.Bone)bones.set(o.name,o)});
    const replacements:{mesh:T.SkinnedMesh,original:T.Skeleton,next:T.Skeleton}[]=[];
    eachMesh(node,m=>{if(!(m instanceof T.SkinnedMesh))return;const mapped=m.skeleton.bones.map(b=>bones.get(b.name));if(mapped.length!==this.slots.joint_count||mapped.some(b=>!b))throw new Error('Hero alternate mask joint mismatch');replacements.push({mesh:m,original:m.skeleton,next:new T.Skeleton(mapped as T.Bone[],m.skeleton.boneInverses.map(v=>v.clone()))})});
    if(!replacements.length)throw new Error('Hero alternate mask skin absent');
    for(const r of replacements){r.mesh.bind(r.next,r.mesh.bindMatrix.clone());this.maskSkeletons.add(r.next)}
    this.astral.parent.add(node);setup(node);this.ivory=node;this.ivoryLease=alt;node.visible=this.maskWanted==='Ivory';this.astral.visible=this.maskWanted==='Astral'
   }catch(error){alt.release();throw error}
  }).catch(error=>{if(!this.disposed){this.maskWanted='Astral';this.astral.visible=true}throw error}).finally(()=>{this.pendingIvory=undefined});
  if(this.pendingIvory)await this.pendingIvory;
  if(this.ivory&&!this.disposed){this.ivory.visible=this.maskWanted==='Ivory';this.astral.visible=this.maskWanted==='Astral'}
 }
 private play(name:ClipName,fade=.11,rate=1,offset=0){
  const next=this.clipActions.get(name)!,prior=this.current,priorName=this.currentName;
  if(prior===next&&priorName===name&&offset===0&&!this.activeAction){next.setEffectiveTimeScale(rate);return}
  const initial=this.weights.get(next)??0,loop=this.gameplay.clips[name].loop,continuing=loop&&initial>0&&prior!==next;
  const duration=next.getClip().duration;
  if(!continuing){
   const aligned=loop&&prior&&priorName&&((strideClip(name)&&strideClip(priorName))||(idleClip(name)&&idleClip(priorName)));
   const phase=aligned?((prior.time/prior.getClip().duration)%1+1)%1:0;
   next.reset().setEffectiveWeight(initial).play();
   next.time=Math.min(Math.max(0,aligned?phase*duration:offset),Math.max(0,duration-1e-5))
  }
  next.stopFading();next.stopWarping();next.enabled=true;next.paused=false;next.setEffectiveTimeScale(rate);
  this.weights.set(next,initial);
  if(prior&&prior!==next&&fade>0)this.transition={target:next,from:new Map(this.weights),elapsed:0,duration:fade};
  else this.finishBlend(next);
  this.current=next;this.currentName=name;
 }
 private finishBlend(target:T.AnimationAction){
  for(const action of this.weights.keys())if(action!==target){action.stop();this.weights.delete(action)}
  this.weights.set(target,1);target.setEffectiveWeight(1);this.transition=undefined
 }
 private advance(dt:number){
  const tr=this.transition;
  if(tr){tr.elapsed+=dt;const progress=Math.min(1,tr.elapsed/tr.duration),k=progress*progress*(3-2*progress);
   for(const [action,from] of tr.from){const weight=from*(1-k)+(action===tr.target?k:0);this.weights.set(action,weight);action.setEffectiveWeight(weight)}
   if(progress>=1)this.finishBlend(tr.target)
  }
  this.mixer.update(dt);
 }
 update(dt:number,frame:HeroFrame){
  if(this.disposed||!Number.isFinite(dt)||dt<0)return;
  if(frame.armed!==this.armed)void this.setStaff(frame.armed).catch(()=>{this.root.userData.staffLoadFailed=true});
  const event=frame.eventSeq,action=frame.action;
  if(event!==undefined&&event!==this.currentEvent&&action&&actions.has(action)){
   this.currentEvent=event;
   const name=(action==='jump'&&frame.armed?'jump_staff':action) as ClipName,def=this.gameplay.clips[name];
   const duration=Number.isFinite(frame.actionDuration)&&frame.actionDuration!>0?Math.max(.05,frame.actionDuration!):def.duration_s;
   const offset=Number.isFinite(frame.eventElapsed)?Math.max(0,frame.eventElapsed!):0;
   if(this.clipActions.has(name)&&offset<duration&&(!frame.dead||action==='hit')){
    this.activeAction=true;this.onceElapsed=offset;this.onceDuration=duration;this.markerCursor=0;this.play(name,.08,def.duration_s/duration,offset*def.duration_s/duration);
    while(this.markerCursor<def.markers.length&&def.markers[this.markerCursor].time_s*duration/def.duration_s<offset)this.markerCursor++;
   }
  }
  if(frame.dead)this.deadTime+=dt;else this.deadTime=0;
  if(this.activeAction&&this.currentName){const def=this.gameplay.clips[this.currentName];this.onceElapsed+=dt;this.advance(dt);
   while(this.markerCursor<def.markers.length&&def.markers[this.markerCursor].time_s*this.onceDuration/def.duration_s<=this.onceElapsed){const marker=def.markers[this.markerCursor++];frame.onMarker?.(marker.name,this.emitterPosition())}
   if(this.onceElapsed>=this.onceDuration)this.activeAction=false;
  }else{
   const speed=Number.isFinite(frame.movementSpeed)?Math.max(0,frame.movementSpeed!):frame.moving?HERO_RUN_SPEED:0;
   const move=!frame.dead&&frame.moving&&speed>.04,wasRunning=this.currentName==='run'||this.currentName==='run_staff',walk=move&&speed<(wasRunning?1.95:2.15);
   const base=move?(walk?'walk':'run'):'idle',name=(frame.armed?base+'_staff':base) as ClipName;
   const scale=move?Math.max(.15,Math.min(2,speed/(walk?HERO_WALK_SPEED:HERO_RUN_SPEED))):1;
   this.play(this.clipActions.has(name)?name:base as ClipName,.12,scale);this.advance(dt);
  }
  const fallen=frame.dead?Math.min(1,Math.max(0,(this.deadTime-.15)/.55)):0,fall=fallen*fallen*(3-2*fallen);this.core.scene.rotation.z=fall*1.44;this.core.scene.position.y=fall*.22;
 }
 dispose(){if(this.disposed)return;this.disposed=true;this.mixer.stopAllAction();this.mixer.uncacheRoot(this.core.scene);this.ivory?.removeFromParent();for(const sk of this.maskSkeletons)sk.dispose();this.maskSkeletons.clear();this.ivoryLease?.release();this.staffLease?.release();this.combatLease?.release();this.core.release();this.root.removeFromParent();if(this.ownSession)this.session.dispose()}
}
export async function loadHeroRuntime(armed=false,provided?:AssetSession):Promise<HeroRuntime>{
 const session=provided??new AssetSession();let core:AssetLease|undefined,runtime:HeroRuntime|undefined;
 try{
  const [gameplay,contract,slots,model]=await settleAll([session.json<Gameplay>(HERO_ASSET_ROOT+'GameplayClips.json'),session.json<Attachment>(HERO_ASSET_ROOT+'AttachmentContract.json'),session.json<Slots>(HERO_ASSET_ROOT+'RuntimeSlots.json'),session.acquireGLTF(STREAM_PACKS_ENABLED?heroStream.base:heroStream.source).then(lease=>{core=lease;return lease})] as const);
  if(contract.main!=='TANJO-Summoner-V41.glb'||contract.weapon!=='AstralCompass-Weapon.glb'||contract.alternate_mask!=='IvoryVeil-Mask.glb'||!contract.weapon_emitter.includes('StaffEmitter')||slots.joint_count!==70)throw new Error('Unexpected hero asset contract');
  core=model;
  const astral=await core.node(slots.slots['Mask/Astral'].node_index),staff=core.scene.getObjectByName(contract.weapon_attach_socket);if(!astral||!staff)throw new Error('Hero attachment absent');runtime=new HeroRuntime(core,session,!provided,gameplay,contract,slots,astral,staff,STREAM_PACKS_ENABLED);if(armed)await Promise.all([runtime.setStaff(true),runtime.ensureCombat()]);return runtime
 }catch(error){if(runtime)runtime.dispose();else{core?.release();if(!provided)session.dispose()}throw error}
}
