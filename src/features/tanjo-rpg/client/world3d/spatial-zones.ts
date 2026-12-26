import * as T from 'three';

type Axis=0|1|2;
type Partition={axis:Axis;low:number;high:number};
type ZonesStats={splitMeshes:number;before:number;after:number;triangles:number;extraVertices:number};
type Options={span:number;minTriangles?:number;maxParts?:number;include?:(mesh:T.Mesh)=>boolean};

const components=['x','y','z'] as const;
const finite=(x:number)=>Number.isFinite(x);
const mask=(a:T.BufferAttribute)=>a.array instanceof Float32Array||a.array instanceof Uint32Array||a.array instanceof Uint16Array||a.array instanceof Uint8Array||a.array instanceof Int8Array||a.array instanceof Int16Array||a.array instanceof Int32Array||a.array instanceof Uint8ClampedArray;

function extent(points:T.Vector3[],axes:Axis[],span:number):Partition|undefined{
 let best:Partition|undefined;
 for(const axis of axes){
  let low=Infinity,high=-Infinity;
  for(const p of points){const v=p[components[axis]];if(!finite(v))return;low=Math.min(low,v);high=Math.max(high,v)}
  if(high-low>=span&&(!best||high-low>best.high-best.low))best={axis,low,high};
 }
 return best;
}
export function splitInstanceRecords<TRecord>(records:TRecord[],matrix:(record:TRecord)=>readonly number[]):TRecord[][]{
 if(records.length<20)return [records];
 const points=records.map(r=>{const m=matrix(r);return new T.Vector3(m[12],m[13],m[14])});
 const y=extent(points,[1],3.2),horizontal=extent(points,[0,2],5.4),pivot=y?{...y,low:3.66,high:3.66}:horizontal;
 if(!pivot)return [records];
 const mid=(pivot.low+pivot.high)/2,output:[TRecord[],TRecord[]]=[[],[]];
 records.forEach((r,i)=>output[points[i][components[pivot.axis]]<mid?0:1].push(r));
 return output.every(group=>group.length>=4)?output:[records];
}

function localGeometry(mesh:T.Mesh,ids:number[],seen:Set<number>){
 const base=mesh.geometry,positions=base.getAttribute('position') as T.BufferAttribute;
 const local=new T.BufferGeometry(),remap=new Map<number,number>(),sources:number[]=[],indices=new Uint32Array(ids.length);
 for(let i=0;i<ids.length;i++){
  const source=ids[i];let n=remap.get(source);
  if(n===undefined){n=sources.length;remap.set(source,n);sources.push(source);seen.add(source)}
  indices[i]=n;
 }
 for(const [name,attribute] of Object.entries(base.attributes)){
  const from=attribute as T.BufferAttribute,Type=from.array.constructor as {new(length:number):T.TypedArray};
  const values=new Type(sources.length*from.itemSize);
  for(let i=0;i<sources.length;i++){const offset=sources[i]*from.itemSize;for(let j=0;j<from.itemSize;j++)values[i*from.itemSize+j]=from.array[offset+j]}
  local.setAttribute(name,new T.BufferAttribute(values,from.itemSize,from.normalized));
 }
 local.setIndex(new T.BufferAttribute(sources.length<=65535?new Uint16Array(indices):indices,1));
 local.computeBoundingBox();local.computeBoundingSphere();
 if(local.index!.count!==ids.length||positions.count!==base.getAttribute('position').count)throw new Error('Invalid zone index coverage');
 return {geometry:local,vertices:sources.length};
}
export function partitionOpaqueMesh(mesh:T.Mesh,{span,minTriangles=12000,maxParts=3}:Options){
 const geometry=mesh.geometry,position=geometry.getAttribute('position'),index=geometry.index;
 if(!mesh.visible||mesh instanceof T.SkinnedMesh||mesh instanceof T.InstancedMesh||Array.isArray(mesh.material)||mesh.material.transparent||!mesh.material.depthWrite||mesh.material.alphaTest>0||!index||!position||index.count%3!==0||index.count/3<minTriangles||geometry.groups.length>1||geometry.drawRange.start!==0||geometry.drawRange.count<index.count||Object.keys(geometry.morphAttributes).length)return;
 if(!Object.values(geometry.attributes).every(a=>a instanceof T.BufferAttribute&&mask(a)&&a.count===position.count))return;
 geometry.computeBoundingBox();const b=geometry.boundingBox;if(!b)return;
 const p=extent([b.min,b.max],[0,2],span);if(!p)return;
 const parts=Math.max(2,Math.min(maxParts,Math.ceil((p.high-p.low)/span))),bins:Array<number[]>=Array.from({length:parts},()=>[]);
 for(let i=0;i<index.count;i+=3){
  const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
  if(Math.min(a,b,c)<0||Math.max(a,b,c)>=position.count)return;
  const get=p.axis===0?(i:number)=>position.getX(i):(i:number)=>position.getZ(i);
  const centroid=(get(a)+get(b)+get(c))/3;
  if(!finite(centroid))return;
  const bin=Math.max(0,Math.min(parts-1,Math.floor((centroid-p.low)/(p.high-p.low)*parts)));
  bins[bin].push(a,b,c);
 }
 const nonempty=bins.filter(b=>b.length);
 if(nonempty.length<2||nonempty.some(b=>b.length<index.count*.045))return;
 if(nonempty.reduce((sum,b)=>sum+b.length,0)!==index.count)throw new Error('Incomplete zone triangle partition');
 const seen=new Set<number>(),chunks:T.Mesh[]=[],vertexCount={n:0};
 try{
  for(const [part,ids] of nonempty.entries()){
   const chunk=localGeometry(mesh,ids,seen);vertexCount.n+=chunk.vertices;
   const model=new T.Mesh(chunk.geometry,mesh.material);
   model.name=mesh.name+'_Zone_'+(part+1);
   model.rotation.order=mesh.rotation.order;model.position.copy(mesh.position);model.quaternion.copy(mesh.quaternion);model.scale.copy(mesh.scale);
   model.matrix.copy(mesh.matrix);model.matrixAutoUpdate=mesh.matrixAutoUpdate;
   model.renderOrder=mesh.renderOrder;model.layers.mask=mesh.layers.mask;model.castShadow=mesh.castShadow;model.receiveShadow=mesh.receiveShadow;model.frustumCulled=true;
   model.userData={...mesh.userData,staticZone:true};chunks.push(model);
  }
 }catch(error){for(const chunk of chunks)chunk.geometry.dispose();throw error}
 const extraVertices=vertexCount.n-seen.size;
 if(extraVertices>seen.size*.05){for(const chunk of chunks)chunk.geometry.dispose();return}
 return {chunks,triangles:index.count/3,extraVertices};
}
export function partitionStaticLocation(root:T.Object3D,options:Options):ZonesStats{
 const matches:T.Mesh[]=[];
 root.traverse(object=>{if(object instanceof T.Mesh&&(!options.include||options.include(object))&&object.parent)matches.push(object)});
 const stats:ZonesStats={splitMeshes:0,before:0,after:0,triangles:0,extraVertices:0};
 for(const mesh of matches){
  const split=partitionOpaqueMesh(mesh,options);if(!split)continue;
  if(!mesh.parent){for(const child of split.chunks)child.geometry.dispose();continue}
  for(const child of split.chunks)mesh.parent.add(child);
  mesh.visible=false;stats.splitMeshes++;stats.before++;stats.after+=split.chunks.length;stats.triangles+=split.triangles;stats.extraVertices+=split.extraVertices;
 }
 return stats;
}


const staticZoneProfile={
 home:{span:8,names:new Set(['BATCH_DiningWindow','BATCH_LibraryUpper'])},
 temple:{span:16,names:new Set(['BATCH_SealedGate'])},
};
export function partitionLocationZones(root:T.Object3D,kind:'home'|'temple'){
 const p=staticZoneProfile[kind];
 return partitionStaticLocation(root,{span:p.span,minTriangles:12000,maxParts:3,include:mesh=>p.names.has(mesh.name)});
}
