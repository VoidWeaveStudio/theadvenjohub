import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import type {GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {AssetSession} from '../src/features/tanjo-rpg/client/world3d/asset-cache';
import {SceneAssetGate,settleAll} from '../src/features/tanjo-rpg/client/world3d/scene-assets';
import {FPS_LIMITS,renderDefaults,renderPixelRatio} from '../src/features/tanjo-rpg/client/render-settings';

test('ready scene cannot reveal partial models, failed loads or before first complete render',()=>{
 const gate=new SceneAssetGate();gate.reset(['location','hero','pet','pet']);
 assert.deepEqual(gate.snapshot(),{status:'loading',loaded:0,total:3});
 assert.equal(gate.settle('obsolete',true),false);
 gate.settle('hero',true);gate.settle('pet',true);assert.equal(gate.reveal(),false);
 gate.settle('location',false);assert.equal(gate.snapshot().status,'error');assert.equal(gate.canRender,false);
 gate.reset(['location','hero','pet']);gate.settle('hero',true);gate.settle('pet',true);gate.settle('location',true);
 assert.equal(gate.canRender,true);assert.equal(gate.snapshot().status,'loading');assert.ok(gate.reveal());assert.equal(gate.snapshot().status,'ready');
 gate.reset([]);assert.equal(gate.canRender,true);assert.equal(gate.snapshot().status,'loading');gate.reveal();assert.equal(gate.snapshot().status,'ready');
});
test('mobile defaults draw above original sub-CSS resolution without native-size overrun; all caps supported',()=>{
 assert.deepEqual(FPS_LIMITS,[30,45,60,90,120,144]);assert.deepEqual(renderDefaults(true),{graphics:'medium',shadows:false,fpsLimit:60});
 const args={mobile:true,weak:false,dpr:2.75,width:873,height:393};
 const low=renderPixelRatio({...args,graphics:'low'}),medium=renderPixelRatio({...args,graphics:'medium'}),high=renderPixelRatio({...args,graphics:'high'});
 assert.equal(low,1.25);assert.equal(medium,2);assert.equal(high,2.75);assert.ok(high*high*args.width*args.height<2_800_000);
 assert.ok(renderPixelRatio({...args,width:5000,height:5000,graphics:'high'})**2*25_000_000<=2_800_001);
});
test('parallel load waits for outstanding leases after a failure before allowing cleanup',async()=>{
 let resolved=false;
 const later=new Promise<number>(resolve=>setTimeout(()=>{resolved=true;resolve(4)},15));
 await assert.rejects(settleAll([Promise.reject(new Error('manifest')),later] as const),/manifest/);
 assert.ok(resolved);assert.deepEqual(await settleAll([Promise.resolve(1),Promise.resolve('ready')] as const),[1,'ready']);
});
test('decoded GLBs de-duplicate concurrent loads, persist released sources and retry rejected requests',async()=>{
 const scene=new T.Group(),mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());scene.add(mesh);
 const gltf={scene,scenes:[scene],animations:[],parser:{getDependency:async()=>mesh}} as unknown as GLTF;
 let requests=0;const session=new AssetSession({load:async url=>{requests++;if(url==='bad'&&requests===2)throw Error('network');return gltf}});
 const [a,b]=await Promise.all([session.acquireGLTF('hero'),session.acquireGLTF('hero')]);assert.equal(requests,1);assert.notEqual(a.scene,b.scene);assert.equal((a.scene.children[0] as T.Mesh).geometry,mesh.geometry);
 a.release();b.release();const c=await session.acquireGLTF('hero');assert.equal(requests,1);assert.equal(session.stats().hits,2);c.release();
 await assert.rejects(session.acquireGLTF('bad'),/network/);const d=await session.acquireGLTF('bad');assert.equal(requests,3);d.release();session.dispose();assert.equal(session.stats().entries,0);assert.equal(session.stats().leases,0);
});
