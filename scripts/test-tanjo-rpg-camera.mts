import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Object3D,PerspectiveCamera,Vector3} from 'three';
import {readFileSync} from 'node:fs';
import {FollowCamera,cameraObstructionDistance,shortestYaw} from '../src/features/tanjo-rpg/client/world3d/camera-motion';
import {World} from '../src/features/tanjo-rpg/client/world3d/world';

const v=(x=0,y=0,z=0)=>new Vector3(x,y,z);
const k=1-Math.exp(-5.1/60);
const base={hero:v(),yaw:0,pitch:.31,narrow:0,home:false};

test('orbit follows shortest arc across angular wrap and never cuts through the player',()=>{
  const camera=new FollowCamera();
  camera.update({...base,yaw:Math.PI-.05},1,true);
  const initial=camera.position.clone();
  camera.update({...base,yaw:-Math.PI+.05},k);
  assert.ok(shortestYaw(Math.PI-.05,camera.yaw)>0);
  assert.ok(Math.abs(shortestYaw(Math.PI-.05,camera.yaw))<.10);
  assert.ok(initial.distanceTo(camera.position)<.13);
  // A half-turn at fixed hero position follows an arc, not a Cartesian chord.
  for(let i=0;i<60;i++){
    camera.update({...base,yaw:0},k);
    assert.ok(Math.hypot(camera.position.x,camera.position.z)>5.5);
  }
  assert.ok(Math.abs(shortestYaw(camera.yaw,0))<.001);
});

test('world-space spring arm never flips sides near the old .22 wall threshold',()=>{
  const camera=new FollowCamera();
  const options={...base,hero:v(6.7,0,5.2),home:true,cameraDistance:(a:Vector3,b:Vector3)=>a.distanceTo(b)};
  camera.update({...options,yaw:.35},1,true);
  let prior=camera.position.clone();
  for(let i=0;i<=360;i++){
    camera.update({...options,yaw:.35+i*Math.PI/180},k);
    assert.ok(Math.abs(camera.position.x)<=7.05+1e-9);
    assert.ok(Math.abs(camera.position.z)<=6+1e-9);
    assert.ok(camera.position.distanceTo(prior)<.22, 'near-wall step '+camera.position.distanceTo(prior));
    assert.ok(camera.position.y>1.5);
    prior=camera.position.clone();
  }
});

test('obstruction compresses before clipping and recovers without snapping out',()=>{
  const camera=new FollowCamera();
  let distanceLimit=Infinity;
  const options={...base,home:true,cameraDistance:(a:Vector3,b:Vector3)=>Math.min(a.distanceTo(b),distanceLimit)};
  camera.update(options,1,true);
  distanceLimit=1.8;
  camera.update(options,k);
  const eye=v(0,1.48,0);
  assert.ok(camera.position.distanceTo(eye)<=1.8+1e-9);
  distanceLimit=Infinity;
  const compressed=camera.position.clone();
  camera.update(options,k);
  assert.ok(camera.position.distanceTo(eye)>1.8);
  assert.ok(camera.position.distanceTo(compressed)<1);
  for(let i=0;i<120;i++)camera.update(options,k);
  assert.ok(camera.position.distanceTo(eye)>5.7);
});

test('soft collision distance is continuous through a padded box edge and conservative on hard hits',()=>{
  const box=new Box3(v(1,0,2),v(2,4,3)),target=v(0,1.5,0);
  let prior:number|undefined;
  for(let i=0;i<=500;i++){
    const desired=v(.5+i*.006,2,5),distance=cameraObstructionDistance(target,desired,[box]);
    const actual=target.clone().lerp(desired,distance/target.distanceTo(desired));
    assert.ok(distance>=0&&distance<=target.distanceTo(desired)+1e-9);
    assert.equal(box.containsPoint(actual),false);
    if(prior!==undefined)assert.ok(Math.abs(distance-prior)<.25,'collision pop '+Math.abs(distance-prior));
    prior=distance;
  }
  assert.ok(cameraObstructionDistance(target,v(0,2,5),[box])>5);
});

test('standing and stair camera target follows smoothly across variable FPS',()=>{
  function run(fps:number){
    const camera=new FollowCamera();
    camera.update(base,1,true);
    for(let i=0;i<fps;i++)camera.update({...base,hero:v(.9,.5,-.5),yaw:.9,pitch:.53},1-Math.exp(-5.1/fps));
    return camera;
  }
  const a=run(30),b=run(60),c=run(144);
  assert.ok(a.position.distanceTo(b.position)<.001);
  assert.ok(b.position.distanceTo(c.position)<.001);
  assert.ok(a.look.distanceTo(c.look)<.001);
});

test('actual World cameraPose branch keeps fixed fov and follows final collision ray',()=>{
  const hero={body:{position:v(6.65,0,5.1)}};
  const world=Object.assign(Object.create(World.prototype),{
    sceneType:'home',p:{},ratio:16/9,reduced:false,elapsed:0,progressSmoothed:0,
    camera:new PerspectiveCamera(),cameraLook:v(),followCamera:new FollowCamera(),
    units:new Map([['hero',hero]]),yaw:0,pitch:.31,
    location:{kind:'home',cameraDistance:(a:Vector3,b:Vector3)=>a.distanceTo(b)},
  }) as World;
  world.cameraPose(1,true);
  let prior=world.camera.position.clone();
  for(let i=1;i<=360;i++){
    world.yaw=i*Math.PI/180;
    world.cameraPose(k);
    assert.equal(world.camera.fov,44);
    assert.ok(world.camera.position.distanceTo(prior)<.23);
    prior=world.camera.position.clone();
  }
});

test('real home collision manifest, spawn and both floors remain within the spring-arm limits',()=>{
  const base=new URL('../public/tanjo-pets-assets/glb/home/',import.meta.url);
  const data=readFileSync(new URL('SummonerHome-Collision.glb',base));
  const gltf=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));
  // GLB accessor min/max and world transforms match the runtime Box3 construction
  // without decoding textures or using a browser/GPU.
  const nodes:Object3D[]=gltf.nodes.map((n:any)=>{
    const o=new Object3D();
    if(n.matrix)o.matrix.fromArray(n.matrix).decompose(o.position,o.quaternion,o.scale);
    else{if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale)}
    return o;
  });
  for(const [i,n] of gltf.nodes.entries())for(const child of n.children??[])nodes[i].add(nodes[child]);
  const scene=new Object3D();for(const i of gltf.scenes[0].nodes)scene.add(nodes[i]);scene.updateMatrixWorld(true);
  const boxes:Box3[]=[];
  for(const [i,n] of gltf.nodes.entries()){
    if(n.mesh===undefined||!['collision_proxy','upper_rail','upper_floor'].includes(n.extras?.kind)||/COLfloor/.test(n.name.replace(/[^A-Za-z]/g,'')))continue;
    const box=new Box3();
    for(const primitive of gltf.meshes[n.mesh].primitives){const a=gltf.accessors[primitive.attributes.POSITION];box.union(new Box3(v(...a.min as [number,number,number]),v(...a.max as [number,number,number])))}
    boxes.push(box.applyMatrix4(nodes[i].matrixWorld));
  }
  const manifest=JSON.parse(readFileSync(new URL('Interactions-YUp.json',base),'utf8'));
  for(const n of manifest.markers.filter((n:any)=>/^NAV_STAIR_/.test(n.name))){
    for(const side of [-1,1])boxes.push(new Box3().setFromCenterAndSize(v(...n.position_gltf as [number,number,number]).add(v(0,.5,side*manifest.stair.width_m/2)),v(manifest.stair.tread_m,1,.15)));
  }
  assert.ok(boxes.length>=80);
  for(const hero of [v(...manifest.player_spawn_position_gltf as [number,number,number]),v(0,.0935,0),v(5,.0935,0),v(0,3.66,0)]){
    const motion=new FollowCamera(),options={hero,yaw:0,pitch:.31,narrow:0,home:true,cameraDistance:(a:Vector3,b:Vector3)=>cameraObstructionDistance(a,b,boxes)};
    motion.update(options,1,true);
    const eye=hero.clone().add(v(0,1.48,0));
    let prior=motion.position.clone(),maxStep=0,minReach=Infinity;
    for(let i=0;i<=360;i++){
      motion.update({...options,yaw:i*Math.PI/180},k);
      assert.ok(Math.abs(motion.position.x)<=7.05+1e-8&&Math.abs(motion.position.z)<=6+1e-8);
      assert.ok(boxes.every(box=>box.containsPoint(eye)||!box.containsPoint(motion.position)));
      maxStep=Math.max(maxStep,motion.position.distanceTo(prior));
      minReach=Math.min(minReach,motion.position.distanceTo(eye));
      prior=motion.position.clone();
    }
    console.log('camera home sweep',hero.toArray(),'max-step',maxStep.toFixed(3),'min-reach',minReach.toFixed(3));
    assert.ok(maxStep<.32,'obstacle caused a large frame jump: '+maxStep);
    assert.ok(minReach>.35,'camera became too close to the character: '+minReach);
  }
});
test('camera can extend back into the room even when the hero hugs its safe inset',()=>{
  const camera=new FollowCamera();
  const options={...base,hero:v(7.05,0,0),home:true,cameraDistance:(a:Vector3,b:Vector3)=>a.distanceTo(b)};
  camera.update({...options,yaw:Math.PI/2},1,true);
  for(let i=0;i<240;i++){
    camera.update({...options,yaw:-Math.PI/2},k);
    assert.ok(Math.abs(camera.position.x)<=7.05+1e-9);
  }
  assert.ok(camera.position.x<2);
});