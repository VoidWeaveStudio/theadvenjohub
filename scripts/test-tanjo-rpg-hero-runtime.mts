import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {AssetSession,type AssetLease} from '../src/features/tanjo-rpg/client/world3d/asset-cache';
import {HeroRuntime,HERO_ASSET_ROOT,HERO_RUN_SPEED,HERO_WALK_SPEED} from '../src/features/tanjo-rpg/client/world3d/hero-runtime';
import {Workshop} from '../src/features/tanjo-rpg/client/world3d/shapes';

const base='public/tanjo-pets-assets/glb/hero/';
const read=(name:string)=>JSON.parse(readFileSync(base+name,'utf8'));
const gameplay=read('GameplayClips.json'), contract=read('AttachmentContract.json'), slots=read('RuntimeSlots.json');
function withoutTextures(file:string){
 const glb=readFileSync(base+file),len=glb.readUInt32LE(12),json=JSON.parse(glb.subarray(20,20+len).toString('utf8'));
 json.materials=json.materials.map((m:{name?:string,doubleSided?:boolean})=>({name:m.name,doubleSided:m.doubleSided}));delete json.textures;delete json.images;delete json.samplers;json.extensionsUsed=(json.extensionsUsed??[]).filter((x:string)=>x==='EXT_meshopt_compression');json.extensionsRequired=(json.extensionsRequired??[]).filter((x:string)=>x==='EXT_meshopt_compression');
 const text=Buffer.from(JSON.stringify(json)), padded=Buffer.alloc(Math.ceil(text.length/4)*4,0x20);text.copy(padded);
 const binary=glb.subarray(20+len),out=Buffer.alloc(20+padded.length+binary.length);glb.copy(out,0,0,20);out.writeUInt32LE(out.length,8);out.writeUInt32LE(padded.length,12);padded.copy(out,20);binary.copy(out,20+padded.length);
 return out.buffer.slice(out.byteOffset,out.byteOffset+out.byteLength);
}
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),main=await loader.parseAsync(withoutTextures(contract.main),'');
const skinned=(root:T.Object3D)=>{const meshes:T.SkinnedMesh[]=[];root.traverse(m=>{if(m instanceof T.SkinnedMesh)meshes.push(m)});return meshes};
const lease=async(session:AssetSession)=>session.acquireGLTF(HERO_ASSET_ROOT+contract.main);
async function runtime(session:AssetSession,core:AssetLease){
 const astral=await core.node(slots.slots['Mask/Astral'].node_index),staff=core.scene.getObjectByName(contract.weapon_attach_socket);assert.ok(staff);
 return new HeroRuntime(core,session,false,gameplay,contract,slots,astral,staff);
}
const sessionFor=()=>new AssetSession({load:async url=>url.endsWith(contract.main)?main:loader.parseAsync(withoutTextures(url.split('/').pop()!),'')});
test('real GLB single-skin primitives share one per-instance bone palette; preserve bind, pose and ownership',async()=>{
 const session=sessionFor(),a=await lease(session),b=await lease(session),oldA=skinned(a.scene),oldB=skinned(b.scene),skeletonsA=new Set(oldA.map(m=>m.skeleton)),initialBind=oldA.map(m=>m.bindMatrix.clone()),disposeCounts=new Map<T.Skeleton,number>();
 assert.equal(oldA.length,96);assert.equal(skeletonsA.size,96);assert.ok(oldA.every(m=>m.skeleton.bones.length===70));
 for(const item of skeletonsA){const original=item.dispose.bind(item);item.dispose=()=>{disposeCounts.set(item,(disposeCounts.get(item)??0)+1);original()}}
 const hero=await runtime(session,a),other=await runtime(session,b);
 try{
  assert.equal(new Set(skinned(a.scene).map(m=>m.skeleton)).size,1);
  assert.equal(new Set(skinned(b.scene).map(m=>m.skeleton)).size,1);
  assert.notEqual(oldA[0].skeleton,oldB[0].skeleton);assert.notEqual(oldA[0].skeleton.bones[0],oldB[0].skeleton.bones[0]);
  assert.ok(oldA.every((m,i)=>m.bindMatrix.equals(initialBind[i])));
  const walk=a.animations.find(c=>c.name==='walk')!;
  for(const actor of [hero,other])actor.update(.12,{moving:true,movementSpeed:HERO_WALK_SPEED,armed:false});
  hero.update(.22,{moving:true,movementSpeed:HERO_WALK_SPEED,armed:false});
  // The independent source GLTF uses its original shared single skin: compare the exact same pose.
  const control=new T.AnimationMixer(main.scene),action=control.clipAction(walk).play();action.time=hero.mixer.existingAction(walk)!.time;control.update(0);
  hero.root.updateMatrixWorld(true);other.root.updateMatrixWorld(true);main.scene.updateMatrixWorld(true);
  for(const [i,m] of oldA.entries()){
   const n=skinned(main.scene)[i],attr=m.geometry.getAttribute('position');
   for(const index of [0,Math.floor(attr.count/2),attr.count-1]){
    const pos=new T.Vector3().fromBufferAttribute(attr,index);
    assert.ok(m.applyBoneTransform(index,pos.clone()).distanceTo(n.applyBoneTransform(index,pos.clone()))<1e-5,m.name+' '+index);
   }
  }
  control.stopAllAction();control.uncacheRoot(main.scene);
  await hero.setMask('Ivory');assert.equal(hero.mask,'Ivory');await hero.setMask('Astral');assert.equal(hero.mask,'Astral');
  await hero.setStaff(true);assert.equal(hero.hasStaff,true);await hero.setStaff(false);assert.equal(hero.hasStaff,false);
  hero.dispose();hero.dispose();assert.equal(disposeCounts.size,skeletonsA.size);assert.ok([...disposeCounts.values()].every(n=>n===1));
  other.update(.05,{moving:true,movementSpeed:HERO_WALK_SPEED,armed:false});assert.equal(other.animation,'walk');
 }finally{hero.dispose();other.dispose();session.dispose()}
});
test('different inverse bind matrices cannot share even when bone names/references match',async()=>{
 const session=sessionFor(),a=await lease(session),mesh=skinned(a.scene)[0],inverse=mesh.skeleton.boneInverses.map(m=>m.clone());inverse[0].elements[12]+=.01;mesh.skeleton.boneInverses=inverse;
 const hero=await runtime(session,a);
 try{assert.equal(new Set(skinned(a.scene).map(m=>m.skeleton)).size,2);assert.equal(mesh.skeleton.boneInverses[0].elements[12],inverse[0].elements[12])}finally{hero.dispose();session.dispose()}
});
test('rapid locomotion reversal maintains normalized weights; walk/run keep foot-contact phase',async()=>{
 const session=sessionFor(),a=await lease(session),hero=await runtime(session,a),action=(name:string)=>hero.mixer.existingAction(a.animations.find(c=>c.name===name)!)!;
 const weight=()=>a.animations.reduce((sum,clip)=>sum+(hero.mixer.existingAction(clip)?.isScheduled()?hero.mixer.existingAction(clip)!.getEffectiveWeight():0),0);
 try{
  hero.update(.24,{moving:true,movementSpeed:HERO_WALK_SPEED,armed:false});const walk=action('walk'),phase=walk.time/walk.getClip().duration;
  hero.update(0,{moving:true,movementSpeed:HERO_RUN_SPEED,armed:false});const run=action('run');assert.ok(Math.abs(run.time/run.getClip().duration-phase)<1e-6);
  for(let i=0;i<120;i++){
   const moving=i%3!==0,speed=i%3===1?HERO_WALK_SPEED:HERO_RUN_SPEED;
   hero.update(1/120,{moving,movementSpeed:speed,armed:false});
   assert.ok(Math.abs(weight()-1)<1e-6,'blend weights must sum to one at frame '+i);
  }
  hero.update(.2,{moving:true,movementSpeed:HERO_RUN_SPEED,armed:false});assert.equal(hero.animation,'run');assert.ok(Math.abs(weight()-1)<1e-6);assert.equal(a.animations.filter(c=>hero.mixer.existingAction(c)?.isScheduled()).length,1);
  const time=run.time;hero.update(.01,{moving:true,movementSpeed:2.01,armed:false});assert.equal(hero.animation,'run');assert.ok(run.time!==time);
  hero.update(.01,{moving:true,movementSpeed:2.2,armed:false});assert.equal(hero.animation,'run');
  hero.update(.01,{moving:true,movementSpeed:1.90,armed:false});assert.equal(hero.animation,'walk');
 }finally{hero.dispose();session.dispose()}
});
test('moving hero casts shadows but never samples its stale self-shadow, including settings toggles',async()=>{
 const session=sessionFor(),a=await lease(session),hero=await runtime(session,a),scene=new T.Scene(),workshop=new Workshop();scene.add(hero.root);
 try{
  for(const quality of ['low','medium','high'])for(const enabled of [false,true]){
   workshop.setShadows(enabled,scene,quality);assert.ok(skinned(a.scene).every(m=>m.castShadow===enabled&&!m.receiveShadow));
  }
  const staticMesh=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());staticMesh.userData.shadowEligible=true;scene.add(staticMesh);workshop.setShadows(true,scene);assert.ok(staticMesh.receiveShadow);staticMesh.geometry.dispose();staticMesh.material.dispose();
 }finally{workshop.close();hero.dispose();session.dispose()}
});
