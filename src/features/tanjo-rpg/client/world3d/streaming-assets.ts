import type {AssetLease} from './asset-cache';
import * as T from 'three';
import {settleAll} from './scene-assets';
import manifest from './stream-pack-manifest.json';

type File={bytes:number;sha256:string};
type Part={zone:string;url:string;nodeIndices:number[]};
type Location={sha256:string;parts:Part[]};
const root='/tanjo-pets-assets/glb/';
const locations:Readonly<Record<string,Location>>=manifest.locations;
const files:Readonly<Record<string,File>>=manifest.files;
export const STREAM_PACKS_ENABLED=true;
export const heroStream=Object.freeze(manifest.hero);
export const streamVersions:Readonly<Record<string,string>>=Object.freeze(Object.fromEntries(Object.entries(files).map(([url,v])=>[url,v.sha256.slice(0,16)])));

export function locationParts(url:string):readonly Part[]{return STREAM_PACKS_ENABLED?(locations[url]?.parts??[]):[]}
export async function validStreamBytes(url:string,bytes:ArrayBuffer):Promise<boolean>{
 const expected=files[url];if(!expected)return true;
 if(bytes.byteLength!==expected.bytes||!globalThis.crypto?.subtle)return false;
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
 return hash===expected.sha256
}

export async function loadStreamedLocation(url:string,load:(url:string)=>Promise<AssetLease>):Promise<T.Group>{
 const parts=locationParts(url);
 if(!parts.length)return (await load(url)).scene;
 const acquired:AssetLease[]=[];
 try{
 const leases=await settleAll(parts.map(p=>load(p.url).then(lease=>{acquired.push(lease);return lease})));
 const ordered: {index:number;node:T.Object3D}[]=[];
 for(let p=0;p<parts.length;p++){
  const nodes=[...leases[p].scene.children];
  if(nodes.length!==parts[p].nodeIndices.length)throw new Error('Stream zone root count mismatch: '+parts[p].url);
  nodes.forEach((node,i)=>ordered.push({node,index:parts[p].nodeIndices[i]}));
 }
 ordered.sort((a,b)=>a.index-b.index);
 const scene=new T.Group();scene.name='StreamedLocation';for(const {node} of ordered) scene.add(node);
 return scene;
 }catch(error){for(const lease of acquired)lease.release();throw error}
}
export type PrefetchContext={cue?:string;mobile:boolean;weak:boolean;saveData?:boolean;effectiveType?:string;downlink?:number;deviceMemory?:number;estimatedMiB:number};
export function streamPrefetchPlan(c:PrefetchContext):string[]{
 if(!STREAM_PACKS_ENABLED||c.saveData||['slow-2g','2g','3g'].includes(c.effectiveType??'')||(c.downlink!==undefined&&c.downlink<3)||c.estimatedMiB>(c.mobile?320:440))return [];
 const lowMemory=c.weak||(c.deviceMemory!==undefined&&c.deviceMemory<=4);
 const budget=(lowMemory||c.mobile?5:16)*1024**2;
 const temple=root+'temple/'+(c.mobile?'temple-mobile-draco.glb':'temple-hd-draco.glb');
 const home=root+'home/'+(c.mobile?'SummonerHome-Mobile.glb':'SummonerHome-HD.glb');
 const location=c.cue==='edge'?temple:c.cue==='bond'?home:undefined;
 if(!location)return [];
 const parts=[...locationParts(location)];
 const priorities=c.cue==='edge'?['approach','cave','ritual','east','west']:['lower','instances','upper','effects','anchors'];
 parts.sort((a,b)=>priorities.indexOf(a.zone)-priorities.indexOf(b.zone));
 const urls=[...(c.cue==='edge'?[heroStream.base]:[heroStream.combat]),...parts.map(x=>x.url)];
 const result:string[]=[];let bytes=0;
 for(const u of urls){const size=files[u].bytes;if(bytes+size<=budget&&result.length<2){result.push(u);bytes+=size}}
 return result;
}
