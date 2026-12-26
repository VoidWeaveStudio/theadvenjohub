import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
import * as T from 'three';
import {splitInstanceRecords,partitionLocationZones} from '../src/features/tanjo-rpg/client/world3d/spatial-zones';
const root=path.join(process.cwd(),'public/tanjo-pets-assets/glb');
const stage=root;
const read=(f:string)=>JSON.parse(fs.readFileSync(f,'utf8'));
const original=read(path.join(root,'home/Instance-Manifest.json'));
const compact=read(path.join(stage,'home/Instance-Manifest.Compact.json'));
let props=0,batches=0;
for(const group of compact.groups){
 const source=original.groups.find((g:any)=>g.instance_group===group.instance_group);
 const projected=source.instances.filter((r:any)=>Array.isArray(r.gltf_uv_offset)).map((r:any)=>({gltf_world_matrix_column_major:r.gltf_world_matrix_column_major,gltf_uv_offset:r.gltf_uv_offset,gltf_uv_scale:r.gltf_uv_scale}));
 assert.deepEqual(group.instances,projected);
 const zones=splitInstanceRecords(group.instances,(r:any)=>r.gltf_world_matrix_column_major);
 assert.equal(zones.flat().length,group.instances.length);assert.equal(new Set(zones.flat()).size,group.instances.length);
 props+=group.instances.length;batches+=zones.length;
}
assert.equal(props,525);assert.equal(compact.groups.length,16); console.log('verified 525 exact props; draw groups 16 =>',batches);
const originalTemple=read(path.join(root,'temple/temple-runtime.json')),compactTemple=read(path.join(stage,'temple/temple-runtime.Compact.json'));
const subset=(actual:any,expected:any)=>{
 if(Array.isArray(actual)){assert.ok(Array.isArray(expected));assert.equal(actual.length,expected.length);for(let i=0;i<actual.length;i++)subset(actual[i],expected[i]);}
 else if(actual!==null&&typeof actual==='object'){for(const [k,v] of Object.entries(actual))subset(v,expected[k]);}
 else assert.equal(actual,expected);
}
const {runtimeCompactVersion,sourceFile,sourceSha256,...contract}=compactTemple;subset(contract,originalTemple);
console.log('temple compact contract exact');
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.decoder':await draco3d.createDecoderModule()});
const select=(mesh:T.Mesh)=>mesh.name.startsWith('BATCH_')&&!['BATCH_PropInstances','BATCH_RitualFixtures','BATCH_DoorLeaf'].includes(mesh.name);
const views=(kind:string)=>{
 if(kind==='temple')return originalTemple.cameras.map((c:any)=>({p:c.position,look:c.position.map((x:number,i:number)=>x+c.forward[i]),fov:c.fovDegreesVertical??c.verticalFovDegrees??55}));
 const m=read(path.join(root,'home/Interactions-YUp.json'));
 const positions=[m.player_spawn_position_gltf,...m.controls.map((c:any)=>c.position_gltf)];
 return positions.slice(0,15).flatMap((p:number[])=>[-1,1].flatMap(x=>[-1,1].map(z=>({p:[p[0],p[1]+1.65,p[2]],look:[p[0]+x,p[1]+1.35,p[2]+z],fov:44}))));
};
const count=(scene:T.Object3D,camera:T.PerspectiveCamera)=>{
 const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));let calls=0,tri=0;
 scene.traverseVisible(o=>{if(o instanceof T.Mesh&&f.intersectsObject(o)){calls++;tri+=o.geometry.index!.count/3}});
 return {calls,tri};
}
const validatePieces=(mesh:T.Mesh,pieces:T.Mesh[])=>{
 const base=mesh.geometry,index=base.index!;const attributes=Object.keys(base.attributes).sort();
 const key=(g:T.BufferGeometry,i:number)=>{
  const a=g.index!.getX(i),parts:number[]=[];
  for(const name of attributes){const v=g.getAttribute(name) as T.BufferAttribute;for(let j=0;j<v.itemSize;j++)parts.push(v.array[a*v.itemSize+j]);}
  return parts.join(',');
 };
 const triangles=new Map<string,number>();
 for(let i=0;i<index.count;i+=3){const k=[key(base,i),key(base,i+1),key(base,i+2)].join('|');triangles.set(k,(triangles.get(k)??0)+1)}
 for(const piece of pieces){const g=piece.geometry;assert.equal(piece.material,mesh.material);assert.deepEqual(piece.position.toArray(),mesh.position.toArray());assert.deepEqual(piece.quaternion.toArray(),mesh.quaternion.toArray());assert.deepEqual(piece.scale.toArray(),mesh.scale.toArray());assert.ok(g.boundingBox);assert.ok(g.boundingSphere);
  for(let i=0;i<g.index!.count;i+=3){const k=[key(g,i),key(g,i+1),key(g,i+2)].join('|');const n=triangles.get(k);assert.ok(n&&n>0);if(n===1)triangles.delete(k);else triangles.set(k,n-1)}
 }
 assert.equal(triangles.size,0,'every triangle and every raw UV/vertex attribute preserved exactly');
};
const templateDoc=await io.read(path.join(root,'home/SummonerHome-InstanceTemplates.glb'));
const propCams=views('home').map(({p,look,fov}:any)=>{const c=new T.PerspectiveCamera(fov,16/9,.07,142);c.position.fromArray(p);c.lookAt(new T.Vector3().fromArray(look));c.updateMatrixWorld(true);return c});
for(const group of compact.groups){
 const zones=splitInstanceRecords(group.instances,(r:any)=>r.gltf_world_matrix_column_major);if(zones.length<2)continue;
 const n=templateDoc.getRoot().listNodes().find(n=>n.getName()===group.instance_group)!;
 const primitive=n.getMesh()!.listPrimitives()[0],p=primitive.getAttribute('POSITION')!,geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(p.getArray()!,3));geometry.setIndex(new T.BufferAttribute(primitive.getIndices()!.getArray()!,1));
 const mat=new T.MeshBasicMaterial();
 const build=(records:any[])=>{const b=new T.InstancedMesh(geometry,mat,records.length);for(const [i,r] of records.entries())b.setMatrixAt(i,new T.Matrix4().fromArray(r.gltf_world_matrix_column_major));b.computeBoundingBox();b.computeBoundingSphere();b.updateMatrixWorld(true);return b};
 const old=build(group.instances),split=zones.map(build);
 let o=0,s=0,oc=0,sc=0;for(const c of propCams){const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));if(f.intersectsObject(old)){o+=old.count;oc++}for(const b of split)if(f.intersectsObject(b)){s+=b.count;sc++}}
 console.log(group.instance_group,'props',group.instances.length,'avg tris saved',Math.round((o-s)/propCams.length*geometry.index!.count/3),'avg extra calls',((sc-oc)/propCams.length).toFixed(2));
 old.dispose();split.forEach(b=>b.dispose());geometry.dispose();mat.dispose();
}
const files=[['home','home/SummonerHome-Mobile.glb',8],['home','home/SummonerHome-HD.glb',8],['temple','temple/temple-mobile-draco.glb',16],['temple','temple/temple-hd-draco.glb',16]] as const;
for(const [kind,file,span] of files){
 const doc=await io.read(path.join(root,file));const scene=new T.Group();const candidates:T.Mesh[]=[];
 for(const n of doc.getRoot().listNodes()){
  if(!n.getMesh())continue;
  for(const prim of n.getMesh()!.listPrimitives()){
   const g=new T.BufferGeometry();for(const semantic of prim.listSemantics()){const a=prim.getAttribute(semantic)!;const name={POSITION:'position',TEXCOORD_0:'uv',TEXCOORD_1:'uv1',NORMAL:'normal',COLOR_0:'color',TANGENT:'tangent'}[semantic]??semantic;g.setAttribute(name,new T.BufferAttribute(a.getArray()!,a.getElementSize(),a.getNormalized()))}
   g.setIndex(new T.BufferAttribute(prim.getIndices()!.getArray()!,1));
   const mat=new T.MeshBasicMaterial();mat.transparent=prim.getMaterial()?.getAlphaMode()==='BLEND';mat.alphaTest=prim.getMaterial()?.getAlphaMode()==='MASK'?.5:0;
   const mesh=new T.Mesh(g,mat);mesh.name=n.getName();mesh.position.fromArray(n.getTranslation());mesh.quaternion.fromArray(n.getRotation());mesh.scale.fromArray(n.getScale());scene.add(mesh);if(select(mesh))candidates.push(mesh)
  }
 }
 scene.updateMatrixWorld(true);
 const cameras=views(kind).map(({p,look,fov}:any)=>{const c=new T.PerspectiveCamera(fov,16/9,.07,142);c.position.fromArray(p);c.lookAt(new T.Vector3().fromArray(look));c.updateMatrixWorld(true);return c});
 const before=cameras.map(c=>count(scene,c));
 const start=performance.now();const result=partitionLocationZones(scene,kind);scene.updateMatrixWorld(true);
 console.log(kind,'split',JSON.stringify(result),'build ms',Math.round(performance.now()-start));
 for(const mesh of candidates.filter(m=>!m.visible))validatePieces(mesh,scene.children.filter(c=>c instanceof T.Mesh&&c.name.startsWith(mesh.name+'_Zone_')) as T.Mesh[]);
 const after=cameras.map(c=>count(scene,c));
 for(const mesh of candidates.filter(m=>!m.visible)){
  const pieces=scene.children.filter(c=>c instanceof T.Mesh&&c.name.startsWith(mesh.name+'_Zone_')) as T.Mesh[];
  let originalTris=0,splitTris=0,oldCalls=0,newCalls=0;
  for(const camera of cameras){const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));if(f.intersectsObject(mesh)){originalTris+=mesh.geometry.index!.count/3;oldCalls++}for(const p of pieces)if(f.intersectsObject(p)){splitTris+=p.geometry.index!.count/3;newCalls++}}
  console.log('  ',mesh.name,'avg triangles saved',Math.round((originalTris-splitTris)/cameras.length),'avg extra calls',((newCalls-oldCalls)/cameras.length).toFixed(2));
 }
 const sum=(v:{calls:number,tri:number}[],k:'calls'|'tri')=>v.reduce((n,p)=>n+p[k],0);
 console.log(kind,'view count',cameras.length,'avg drawcalls',sum(before,'calls')/cameras.length,'=>',sum(after,'calls')/cameras.length,'avg triangles',Math.round(sum(before,'tri')/cameras.length),'=>',Math.round(sum(after,'tri')/cameras.length),'worst extra calls',Math.max(...after.map((v,i)=>v.calls-before[i].calls)));
 console.log('exact vertex and UV multiset verified',kind);
 for(const mesh of scene.children){if(mesh instanceof T.Mesh){mesh.geometry.dispose();mesh.material.dispose()}}
}
