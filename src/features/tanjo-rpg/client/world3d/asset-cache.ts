import {AssetLoadError,transferAsset} from './asset-transfer';
import {readPersistentGlb,savePersistentGlb} from './asset-storage';
import {AssetReadAhead} from './asset-read-ahead';
import {DecoderHealth,decoderProbeBytes,glbNeedsBasis} from './decoder-health';
import * as T from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';

type Options={cloneMaterials?:boolean;retain?:boolean};
type ResourceSet={geometries:Set<T.BufferGeometry>;materials:Set<T.Material>;textures:Set<T.Texture>;skeletons:Set<T.Skeleton>;instances:Set<T.InstancedMesh>;bitmaps:Set<ImageBitmap>;bytes:number};
type Entry={url:string;refs:number;used:number;retain:boolean;promise:Promise<GLTF>;source?:GLTF;resources?:ResourceSet};
export type AssetLease={scene:T.Group;animations:T.AnimationClip[];node:(index:number)=>Promise<T.Object3D>;release:()=>void};
type Config={renderer?:Parameters<KTX2Loader['detectSupport']>[0];maxEntries?:number;maxTextureMiB?:number;load?:(url:string)=>Promise<GLTF>;onTransfer?:(bytes:number)=>void};

async function parseAsset(loader:GLTFLoader,url:string,signal:AbortSignal,request:Promise<ArrayBuffer>):Promise<GLTF>{
 const bytes=await request;if(signal.aborted)throw new AssetLoadError("network");let expired=false,timer:ReturnType<typeof setTimeout>|undefined;
 const parsed=loader.parseAsync(bytes,url.slice(0,url.lastIndexOf('/')+1)).then(gltf=>{if(!expired)return gltf;const r=collect(gltf.scenes.length?gltf.scenes:[gltf.scene],gltf.animations);for(const o of r.instances)o.dispose();for(const o of r.skeletons)o.dispose();for(const o of r.geometries)o.dispose();for(const o of r.materials)o.dispose();for(const o of r.textures)o.dispose();for(const o of r.bitmaps)o.close();throw new AssetLoadError('decode')}).catch(()=>{throw new AssetLoadError('decode')});
 try{return await Promise.race([parsed,new Promise<never>((_,reject)=>{timer=setTimeout(()=>{expired=true;reject(new AssetLoadError('decode'))},180000)})])}finally{if(timer!==undefined)clearTimeout(timer)}
}
function meshLike(o:T.Object3D):o is T.Mesh{const m=o as T.Mesh;return !!m.geometry&&!!m.material}
export function estimateTextureBytes(texture:T.Texture){
 const compressed=texture as T.CompressedTexture;
 if(compressed.isCompressedTexture&&compressed.mipmaps?.length){
  return compressed.mipmaps.reduce((sum,mip)=>sum+(mip.data?.byteLength??0),0);
 }
 const image=texture.source?.data as {width?:number;height?:number}|undefined;
 return image?.width&&image?.height?image.width*image.height*4*(texture.generateMipmaps?4/3:1):0;
}
function collect(roots:T.Object3D[],clips:T.AnimationClip[]=[]):ResourceSet{
 const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>(),textures=new Set<T.Texture>(),skeletons=new Set<T.Skeleton>(),instances=new Set<T.InstancedMesh>(),bitmaps=new Set<ImageBitmap>(),imageSources=new Set<unknown>(),buffers=new Set<ArrayBufferLike>();let bytes=0;
 for(const root of roots)root.traverse(o=>{if(meshLike(o)){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m)}if(o instanceof T.SkinnedMesh)skeletons.add(o.skeleton);if(o instanceof T.InstancedMesh)instances.add(o)});
 for(const mat of materials)for(const v of Object.values(mat))if(v instanceof T.Texture)textures.add(v);
 for(const t of textures){const image=t.source?.data;if(typeof ImageBitmap!=='undefined'&&image instanceof ImageBitmap)bitmaps.add(image);if(!image||imageSources.has(image))continue;imageSources.add(image);bytes+=estimateTextureBytes(t)}
 const add=(a:unknown)=>{const x=a as {buffer?:ArrayBufferLike};if(x?.buffer&&!buffers.has(x.buffer)){buffers.add(x.buffer);bytes+=x.buffer.byteLength}};
 for(const g of geometries){for(const a of Object.values(g.attributes))add(a.array);if(g.index)add(g.index.array);for(const a of Object.values(g.morphAttributes))for(const b of a??[])add(b.array)}
 for(const c of clips)for(const tr of c.tracks){add(tr.times);add(tr.values)}
 return {geometries,materials,textures,skeletons,instances,bitmaps,bytes}
}
export class AssetSession{
 private readonly entries=new Map<string,Entry>();
 private readonly documents=new Map<string,Promise<unknown>>();
 private readonly owners=new Map<object,number>();
 private readonly draco?:DRACOLoader;
 private readonly decoderHealth?:DecoderHealth;
 private readonly load:(url:string)=>Promise<GLTF>;
 private readonly readAhead=new AssetReadAhead(url=>this.fetchBytes(url));private readonly networkLoad:boolean;
 private readonly maxEntries:number;
 private readonly maxBytes:number;
 private readonly controller=new AbortController();
 private persistedHits=0;private transferred=0;private transferAt=0;private onTransfer?:(bytes:number)=>void;
 private pending=0;
 private hits=0;
 private misses=0;
 private loads=0;
 private evictions=0;
 private order=0;
 private closed=false;
 private decoderClosed=false;
 constructor(options:Config={}){
  this.onTransfer=options.onTransfer;this.maxEntries=Math.max(1,options.maxEntries??18);this.maxBytes=Math.max(32,options.maxTextureMiB??640)*1024**2;
  this.networkLoad=!options.load;if(options.load)this.load=options.load;else{const loader=new GLTFLoader(),draco=new DRACOLoader();draco.setDecoderPath('/tanjo-pets-assets/glb/draco/');draco.setWorkerLimit(2);loader.setDRACOLoader(draco);loader.setMeshoptDecoder(MeshoptDecoder);this.draco=draco;if(options.renderer){const renderer=options.renderer;this.decoderHealth=new DecoderHealth(()=>{const ktx2=new KTX2Loader();ktx2.setTranscoderPath('/tanjo-pets-assets/glb/basis-r185-csp-v15002-em608/');ktx2.setWorkerLimit(2);ktx2.detectSupport(renderer);loader.setKTX2Loader(ktx2);return {init:()=>ktx2.init(),probe:()=>new Promise((resolve,reject)=>ktx2.parse(decoderProbeBytes(),resolve,reject)),dispose:()=>ktx2.dispose(),cleanupLateInit:()=>{ktx2.workerPool.dispose();if(ktx2.workerSourceURL)URL.revokeObjectURL(ktx2.workerSourceURL)}}},this.controller.signal)}this.load=url=>parseAsset(loader,url,this.controller.signal,this.readAhead.take(url).then(async bytes=>{if(this.decoderHealth&&glbNeedsBasis(bytes))await this.decoderHealth.ensure();return bytes}))}
 }
 private async fetchBytes(url:string){let bytes=await readPersistentGlb(url);if(bytes)this.persistedHits++;else{bytes=await transferAsset(url,{signal:this.controller.signal,onBytes:this.transferredChunk});if(!this.controller.signal.aborted)void savePersistentGlb(url,bytes)}return bytes}
 retryFailedDecoder(){this.decoderHealth?.resetFailure()}
 prefetchGLTF(url:string){if(this.networkLoad&&!this.closed&&!this.entries.has(url))this.readAhead.start(url)}
 get transferredBytes(){return this.transferred}
 private transferredChunk=(bytes:number)=>{this.transferred+=bytes;const now=Date.now();if(now-this.transferAt>=250){this.transferAt=now;this.onTransfer?.(this.transferred)}};
 stats(){let bytes=0,leases=0;for(const e of this.entries.values()){bytes+=e.resources?.bytes??0;leases+=e.refs}return {entries:this.entries.size,pending:this.pending,leases,hits:this.hits,misses:this.misses,loads:this.loads,evictions:this.evictions,estimatedMiB:Math.round(bytes/1024**2),persistentHits:this.persistedHits,closed:this.closed}}
 private assertOpen(){if(this.closed)throw new Error('Asset session closed')}
 json<TData>(url:string):Promise<TData>{this.assertOpen();let p=this.documents.get(url);if(!p){p=transferAsset(url,{signal:this.controller.signal,onBytes:this.transferredChunk}).then(bytes=>{try{return JSON.parse(new TextDecoder().decode(bytes))}catch{throw new AssetLoadError('format')}}).catch(error=>{if(this.documents.get(url)===p)this.documents.delete(url);throw error});this.documents.set(url,p)}return p as Promise<TData>}
 private own(r:ResourceSet){for(const set of [r.geometries,r.materials,r.textures,r.skeletons,r.instances,r.bitmaps])for(const object of set)this.owners.set(object,(this.owners.get(object)??0)+1)}
 private disown(r:ResourceSet){const groups:[Iterable<object>,(o:any)=>void][]=[[r.instances,o=>o.dispose()],[r.skeletons,o=>o.dispose()],[r.geometries,o=>o.dispose()],[r.materials,o=>o.dispose()],[r.textures,o=>o.dispose()],[r.bitmaps,o=>o.close()]];for(const [set,dispose] of groups)for(const o of set){const refs=this.owners.get(o)??0;if(refs>1)this.owners.set(o,refs-1);else if(refs===1){this.owners.delete(o);dispose(o)}}}
 private evict(e:Entry){if(e.refs||!e.source||this.entries.get(e.url)!==e)return;this.entries.delete(e.url);this.evictions++;if(e.resources)this.disown(e.resources);for(const scene of e.source.scenes)scene.removeFromParent();e.source=undefined;e.resources=undefined}
 private trim(){let bytes=0;for(const e of this.entries.values())bytes+=e.resources?.bytes??0;for(const e of [...this.entries.values()].filter(e=>!e.refs&&!!e.source).sort((a,b)=>a.used-b.used)){if(!this.closed&&this.entries.size<=this.maxEntries&&bytes<=this.maxBytes&&e.retain)continue;bytes-=e.resources?.bytes??0;this.evict(e)}}
 private decoderCheck(){if(this.closed&&!this.pending&&!this.decoderClosed){this.decoderClosed=true;this.draco?.dispose();this.decoderHealth?.dispose()}}
 private unref(e:Entry){e.refs=Math.max(0,e.refs-1);e.used=++this.order;this.trim();this.decoderCheck()}
 async acquireGLTF(url:string,options:Options={}):Promise<AssetLease>{
  this.assertOpen();let entry=this.entries.get(url);
  if(!entry){this.misses++;const e:Entry={url,refs:0,used:++this.order,retain:options.retain!==false,promise:Promise.resolve(null as unknown as GLTF)};entry=e;this.entries.set(url,e);this.pending++;
   e.promise=Promise.resolve().then(()=>{this.loads++;return this.load(url)}).then(gltf=>{e.source=gltf;e.resources=collect(gltf.scenes.length?gltf.scenes:[gltf.scene],gltf.animations);this.own(e.resources);return gltf}).catch(error=>{if(this.entries.get(url)===e)this.entries.delete(url);throw error}).finally(()=>{this.pending--;this.trim();this.decoderCheck()})
  }else{this.hits++;if(options.retain!==false)entry.retain=true}
  const e=entry;e.refs++;e.used=++this.order;
  let scene:T.Group|undefined,ownedMaterials=new Map<T.Material,T.Material>(),ownedSkeletons=new Set<T.Skeleton>(),ownedInstances=new Set<T.InstancedMesh>();
  try{
   const source=await e.promise;this.assertOpen();scene=clone(source.scene) as T.Group;
   const originals:T.Object3D[]=[],clones:T.Object3D[]=[];source.scene.traverse(v=>originals.push(v));scene.traverse(v=>clones.push(v));if(originals.length!==clones.length)throw new Error('Asset clone hierarchy mismatch');
   const map=new Map<T.Object3D,T.Object3D>(originals.map((v,i)=>[v,clones[i]]));
   scene.traverse(o=>{if(o instanceof T.SkinnedMesh)ownedSkeletons.add(o.skeleton);if(o instanceof T.InstancedMesh)ownedInstances.add(o);if(options.cloneMaterials&&meshLike(o)){const copy=(m:T.Material)=>{let c=ownedMaterials.get(m);if(!c){c=m.clone();ownedMaterials.set(m,c)}return c};o.material=Array.isArray(o.material)?o.material.map(copy):copy(o.material)}});
   let released=false;const local=scene;const release=()=>{if(released)return;released=true;local.removeFromParent();for(const item of ownedInstances)item.dispose();for(const sk of ownedSkeletons)sk.dispose();for(const mat of ownedMaterials.values())mat.dispose();this.unref(e)};
   return {scene:local,animations:source.animations,node:async(index:number)=>{if(released)throw new Error('Asset lease released');const src=await source.parser.getDependency('node',index) as T.Object3D;const node=map.get(src);if(!node)throw new Error('Asset node outside active scene: '+index);return node},release}
  }catch(error){scene?.removeFromParent();for(const item of ownedInstances)item.dispose();for(const sk of ownedSkeletons)sk.dispose();for(const mat of ownedMaterials.values())mat.dispose();this.unref(e);throw error}
 }
 dispose(){if(this.closed)return;this.closed=true;this.controller.abort();this.readAhead.clear();this.documents.clear();this.trim();this.decoderCheck()}
}
