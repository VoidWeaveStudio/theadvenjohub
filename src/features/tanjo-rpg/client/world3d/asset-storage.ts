import {versionedAssetUrl} from './asset-release-version';
import {validStreamBytes} from './streaming-assets';

const CACHE='last-summoners-static-glb-v1',MAX=128*1024*1024,MAX_FILE=48*1024*1024;
let writes:Promise<void>=Promise.resolve();
const hashPattern=/^\/tanjo-pets-assets\/glb\/[A-Za-z0-9_./-]+\.glb\?v=([a-f0-9]{16})$/;
function key(url:string){const version=versionedAssetUrl(url);return hashPattern.test(version)?version:null}
function cacheAvailable(){return typeof caches!=='undefined'&&typeof location!=='undefined'&&typeof crypto!=='undefined'&&!!crypto.subtle}
export async function validGlbBytes(bytes:ArrayBuffer,version:string){
 if(bytes.byteLength<20||bytes.byteLength>MAX_FILE)return false;
 const head=new DataView(bytes);if(head.getUint32(0,true)!==0x46546c67||head.getUint32(4,true)!==2||head.getUint32(8,true)!==bytes.byteLength)return false;
 if(!/^[a-f0-9]{16}$/.test(version)||typeof crypto==='undefined'||!crypto.subtle)return false;
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 return Array.from(digest.subarray(0,8),b=>b.toString(16).padStart(2,'0')).join('')===version;
}
async function readGlb(url:string):Promise<ArrayBuffer|undefined>{
 const path=key(url);if(!path||!cacheAvailable())return;
 try{const cache=await caches.open(CACHE),req=new Request(new URL(path,location.origin),{credentials:'omit'}),response=await cache.match(req);
  if(!response)return;const length=Number(response.headers.get('content-length'));
  if(!Number.isSafeInteger(length)||length<20||length>MAX_FILE){await cache.delete(req);return}
  const bytes=await response.arrayBuffer();if(bytes.byteLength!==length||!await validGlbBytes(bytes,hashPattern.exec(path)![1])||!await validStreamBytes(url,bytes)){await cache.delete(req);return}
  return bytes;
 }catch{return}
}
export async function readPersistentGlb(url:string):Promise<ArrayBuffer|undefined>{
 let timer:ReturnType<typeof setTimeout>|undefined;try{return await Promise.race([readGlb(url),new Promise<undefined>(resolve=>{timer=setTimeout(()=>resolve(undefined),4000)})])}finally{if(timer!==undefined)clearTimeout(timer)}
}
export function savePersistentGlb(url:string,bytes:ArrayBuffer):Promise<void>{
 const path=key(url);if(!path||!cacheAvailable()||bytes.byteLength>MAX_FILE)return Promise.resolve();
 const task=async()=>{try{
  if(!await validGlbBytes(bytes,hashPattern.exec(path)![1])||!await validStreamBytes(url,bytes))return;
  const estimate=typeof navigator!=='undefined'&&navigator.storage?.estimate?await navigator.storage.estimate():undefined;
  if(estimate?.quota!==undefined&&estimate.usage!==undefined&&estimate.quota-estimate.usage<bytes.byteLength+8*1024*1024)return;
  const cache=await caches.open(CACHE),req=new Request(new URL(path,location.origin),{credentials:'omit'}),existing=await cache.match(req);if(existing)return;
  const entries:{request:Request;size:number}[]=[];let total=0;
  for(const request of await cache.keys()){
   const u=new URL(request.url),current=u.pathname+u.search;const r=await cache.match(request);const size=Number(r?.headers.get('content-length'));
   if(u.origin!==location.origin||!hashPattern.test(current)||!Number.isSafeInteger(size)||size<20||size>MAX_FILE||versionedAssetUrl(u.pathname)!==current){await cache.delete(request);continue}
   entries.push({request,size});total+=size
  }
  for(const entry of entries){if(total+bytes.byteLength<=MAX)break;await cache.delete(entry.request);total-=entry.size}
  if(total+bytes.byteLength<=MAX)await cache.put(req,new Response(bytes,{headers:{'Content-Type':'model/gltf-binary','Content-Length':String(bytes.byteLength)}}));
 }catch{}};
 const result=writes.then(task,task);writes=result;return result;
}
