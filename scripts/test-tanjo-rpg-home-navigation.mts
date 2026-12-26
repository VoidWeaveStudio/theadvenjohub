import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
import {makeHomeNavigation} from '../src/features/tanjo-rpg/client/world3d/home-navigation';

const base='public/tanjo-pets-assets/glb/home/',m=JSON.parse(readFileSync(base+'Interactions-YUp.json','utf8')),V=(a:number[])=>new T.Vector3(...a as [number,number,number]);
const treads=m.markers.filter((c:any)=>/^NAV_STAIR_/.test(c.name)).map((c:any)=>V(c.position_gltf)).sort((a:T.Vector3,b:T.Vector3)=>a.x-b.x) as T.Vector3[];
const anchor=(name:string)=>V(m.markers.find((c:any)=>c.name===name).position_gltf);
const bottom=anchor('UPPER_STAIR_BOTTOM'),top=anchor('UPPER_STAIR_TOP'),spawn=V(m.player_spawn_position_gltf),companion=V(m.companion_spawn_position_gltf);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.decoder':await draco3d.createDecoderModule()});
const doc=await io.read(base+'SummonerHome-Collision.glb'),nav:T.Mesh[]=[];
for(const n of doc.getRoot().listNodes()){
 const extras=n.getExtras();if(extras.kind!=='navigation_proxy')continue;
 for(const p of n.getMesh()!.listPrimitives()){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p.getAttribute('POSITION')!.getArray()!,3));g.setIndex(new T.BufferAttribute(p.getIndices()!.getArray()!,1));
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}));mesh.userData={...extras};mesh.matrix.fromArray(n.getWorldMatrix());mesh.matrixAutoUpdate=false;mesh.updateMatrixWorld(true);nav.push(mesh);
 }
}
const old=reference(),current=makeHomeNavigation(nav,treads,bottom,top,m.stair);
const distance=(a:T.Vector3|undefined,b:T.Vector3|undefined,where:string)=>{assert.equal(!!a,!!b,where);if(a&&b)assert.ok(a.distanceTo(b)<1e-6,where+' '+a.toArray()+' vs '+b.toArray())};
type Ground=(p:T.Vector3,x:number,z:number)=>T.Vector3|undefined;
function reference(){
 const heights=new Map<string,number[]>(),cells=new Map<string,{p:T.Vector3;links:string[]}>(),k=(f:number,x:number,z:number)=>f+':'+x+':'+z;
 for(const mesh of nav){
  const f=Number(mesh.userData.floor),attr=mesh.geometry.getAttribute('position'),idx=mesh.geometry.index!;
  for(let i=0;i<idx.count;i+=3){
   const a=new T.Vector3().fromBufferAttribute(attr,idx.getX(i)),b=new T.Vector3().fromBufferAttribute(attr,idx.getX(i+1)),c=new T.Vector3().fromBufferAttribute(attr,idx.getX(i+2));
   const p=a.clone().add(b).add(c).divideScalar(3).applyMatrix4(mesh.matrixWorld),key=Math.round((p.x+.07)/.21)+':'+Math.round(p.z/.21),prior=heights.get(key)??[];
   if(!prior.some(y=>Math.abs(y-p.y+.02)<.003))prior.push(p.y-.02);heights.set(key,prior);
   const q=a.applyMatrix4(mesh.matrixWorld).add(b.applyMatrix4(mesh.matrixWorld)).add(c.applyMatrix4(mesh.matrixWorld)).divideScalar(3),x=Math.round((q.x+.07)/.21),z=Math.round(q.z/.21);
   cells.set(k(f,x,z),{p:new T.Vector3(-.07+x*.21,q.y-.02,z*.21),links:[]});
  }
 }
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);let fullRaycasts=0;
 const ground:Ground=(p,x,z)=>{
  const candidates=(heights.get(Math.round((x+.07)/.21)+':'+Math.round(z/.21))??[]).filter(y=>Math.abs(y-p.y)<=.30);
  if(x>=.38&&x<=1.02&&Math.abs(z-5.15)<=.47&&Math.abs(p.y-3.66)<.29)candidates.push(3.66);
  for(const c of treads)if(Math.abs(x-c.x)<=m.stair.tread_m/2+.016&&Math.abs(z-c.z)<=m.stair.width_m/2-.38+.03&&Math.abs(c.y-p.y)<.29)candidates.push(c.y);
  if(!candidates.length){for(const [ox,oz] of [[0,0],[.026,0],[-.026,0],[0,.026],[0,-.026],[.026,.026],[-.026,-.026],[.026,-.026],[-.026,.026]]){fullRaycasts++;ray.set(new T.Vector3(x+ox,p.y+.30,z+oz),down);ray.far=.62;const hits=ray.intersectObjects(nav,false);for(const hit of hits)candidates.push(hit.point.y-.02);if(hits.length)break}}
  if(!candidates.length)return;return new T.Vector3(x,Math.max(...candidates),z);
 };
 const move=(from:T.Vector3,dx:number,dz:number)=>{const p=from.clone(),count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12));for(let i=0;i<count;i++){const x=dx/count,z=dz/count,next=ground(p,p.x+x,p.z+z)??ground(p,p.x+x,p.z)??ground(p,p.x,p.z+z);if(next)p.copy(next)}return p};
 const join=(a:string,b:string)=>{if(cells.has(a)&&cells.has(b)){cells.get(a)!.links.push(b);cells.get(b)!.links.push(a)}};
 for(const [key,cell] of cells){const [f,x,z]=key.split(':').map(Number);for(const b of [k(f,x+1,z),k(f,x,z+1)])if(cells.has(b)&&Math.abs(cell.p.y-cells.get(b)!.p.y)<.26)join(key,b)}
 const nearest=(p:T.Vector3)=>{let score=Infinity,id:string|undefined;for(const [key,c] of cells){const d=(c.p.x-p.x)**2+(c.p.z-p.z)**2+4*(c.p.y-p.y)**2;if(d<score){score=d;id=key}}return id};
 const a=nearest(bottom),b=nearest(top);for(const [i,p] of [bottom,...treads,top].entries()){const key='stairs'+i;cells.set(key,{p:p.clone(),links:[]});if(i>0)join('stairs'+(i-1),key)}if(a)join(a,'stairs0');if(b)join('stairs'+(treads.length+1),b);
 const route=(from:T.Vector3,to:T.Vector3)=>{
  const start=nearest(from),end=nearest(to);if(!start||!end)return [];const prev=new Map<string,string>(),seen=new Set<string>([start]),q=[start];for(let i=0;i<q.length&&q[i]!==end;i++)for(const n of cells.get(q[i])!.links)if(!seen.has(n)){seen.add(n);prev.set(n,q[i]);q.push(n)}if(!seen.has(end))return [];
  const points:T.Vector3[]=[];let cursor=end;while(cursor!==start){points.push(cells.get(cursor)!.p.clone());cursor=prev.get(cursor)!}points.reverse();points.push(to.clone());const out:T.Vector3[]=[];let current=from.clone(),index=0;
  while(index<points.length){let next=index;for(let j=index+1;j<Math.min(points.length,index+8);j++){const target=points[j],step=move(current,target.x-current.x,target.z-current.z);if(step.distanceTo(target)<.06)next=j;else break}out.push(points[next]);current=points[next];index=next+1}return out;
 };
 return {ground,move,route,raycasts:()=>fullRaycasts};
}
function timing<T>(items:T[],f:(item:T)=>unknown){
 let total=0,max=0;const results=items.map(item=>{const t=performance.now(),result=f(item),elapsed=performance.now()-t;total+=elapsed;max=Math.max(max,elapsed);return result});
 return {results,total,max};
}
test('real collision proxy: indexed ray fallback preserves exact floor, blocked edges and stair heights',()=>{
 assert.equal(nav.reduce((n,m)=>n+m.geometry.index!.count/3,0),6792);
 const samples:{p:T.Vector3;x:number;z:number}[]=[];
 let seed=17;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<600;i++){const x=rand()*14.7-7.35,z=rand()*12.5-6.25,y=i%2?3.66:.09;samples.push({p:new T.Vector3(x,y,z),x,z})}
 for(const center of [bottom,...treads,top])for(const dx of [-.08,0,.08])for(const dz of [-.32,0,.32])samples.push({p:center,x:center.x+dx,z:center.z+dz});
 const raycasts=old.raycasts(),a=timing(samples,s=>old.ground(s.p,s.x,s.z)),b=timing(samples,s=>current.ground(s.p,s.x,s.z));
 for(let i=0;i<samples.length;i++)distance(a.results[i],b.results[i],JSON.stringify(samples[i]));
 console.log('Ground queries',samples.length,'legacy full raycasts',old.raycasts()-raycasts,'total/worst ms old',a.total.toFixed(2),a.max.toFixed(2),'new',b.total.toFixed(2),b.max.toFixed(2));
});
test('real collision proxy: continuous movement across both floors, corners, and stairs matches reference',()=>{
 for(const from of [spawn,companion,bottom,top,...treads.slice(0,3)]){
  let a=from.clone(),b=from.clone();
  for(const [dx,dz] of [[.10,0],[0,.10],[-.10,0],[0,-.10],[.10,.12],[-.13,-.10]]){
   for(let i=0;i<8;i++){a=old.move(a,dx,dz);b=current.move(b,dx,dz);distance(a,b,'move from '+from.toArray())}
  }
 }
 // A blocked movement interval must still resolve to the same legal location for every frame.
 const from=new T.Vector3(7.1,.06,0),a=old.move(from,.12,0),b=current.move(from,.12,0);distance(a,b,'wall');
});
test('real collision proxy: long multi-level pet routes preserve every waypoint and do not corrupt subsequent routes',()=>{
 const locations=(m.controls as any[]).map(c=>V(c.position_gltf)),ground=locations.filter(p=>p.y<1),upper=locations.filter(p=>p.y>3),pairs=[
  [spawn,companion],[spawn,ground[0]],[ground[0],ground[ground.length-1]],[ground[0],upper[0]],[upper[upper.length-1],spawn],[bottom,top],[top,bottom],
 ];
 const rays=old.raycasts(),a=timing(pairs,([p,q])=>old.route(p,q)),b=timing(pairs,([p,q])=>current.route(p,q));
 assert.ok(a.results[3].length>0);assert.ok(a.results[4].length>0);
 for(let i=0;i<pairs.length;i++){
  assert.equal(b.results[i].length,a.results[i].length,'route '+i);
  for(let j=0;j<a.results[i].length;j++)distance(a.results[i][j],b.results[i][j],'route '+i+' '+j);
 }
 const copy=b.results[3].map(v=>v.clone());b.results[0][0]?.set(99,99,99);assert.deepEqual(current.route(...pairs[3] as [T.Vector3,T.Vector3]).map(v=>v.toArray()),copy.map(v=>v.toArray()));
 console.log('Route queries',pairs.length,'legacy full raycasts',old.raycasts()-rays,'total/worst ms old',a.total.toFixed(2),a.max.toFixed(2),'new',b.total.toFixed(2),b.max.toFixed(2));
});