import {versionedAssetUrl} from './asset-release-version';
import {validStreamBytes} from './streaming-assets';

export type AssetFailureCode='network'|'stall'|'deadline'|'http'|'format'|'decode'|'decoder';
export class AssetLoadError extends Error{
 constructor(readonly code:AssetFailureCode,readonly transient=false){super('Asset '+code);this.name='AssetLoadError'}
}
type TransferOptions={idleMs?:number;maxMs?:number;retryCount?:number;retryDelayMs?:number;onBytes?:(bytes:number)=>void;fetcher?:typeof fetch;signal?:AbortSignal};
const pause=(ms:number)=>new Promise<void>(resolve=>setTimeout(resolve,ms));

async function attempt(url:string,options:TransferOptions):Promise<ArrayBuffer>{
 const controller=new AbortController(),idleMs=options.idleMs??90000,maxMs=options.maxMs??600000;
 let failure:AssetFailureCode|undefined,idle:ReturnType<typeof setTimeout>|undefined;
 const abort=(reason:AssetFailureCode)=>{failure=reason;controller.abort()};
 const touch=()=>{if(idle!==undefined)clearTimeout(idle);idle=setTimeout(()=>abort('stall'),idleMs)};
 const deadline=setTimeout(()=>abort('deadline'),maxMs),cancel=()=>controller.abort();
 options.signal?.addEventListener('abort',cancel,{once:true});
 if(options.signal?.aborted)cancel();
 touch();
 try{
  const r=await (options.fetcher??fetch)(versionedAssetUrl(url),{signal:controller.signal});
  if(!r.ok)throw new AssetLoadError('http',r.status===408||r.status===429||r.status>=500);
  touch();
  if(!r.body){const bytes=await r.arrayBuffer();options.onBytes?.(bytes.byteLength);return bytes}
  const monitor=new TransformStream<Uint8Array,Uint8Array>({transform(chunk,stream){touch();options.onBytes?.(chunk.byteLength);stream.enqueue(chunk)}});
  return await new Response(r.body.pipeThrough(monitor,{signal:controller.signal})).arrayBuffer();
 }catch(error){if(error instanceof AssetLoadError)throw error;throw new AssetLoadError(failure??'network',failure!=='deadline'&&!options.signal?.aborted)}
 finally{if(idle!==undefined)clearTimeout(idle);clearTimeout(deadline);options.signal?.removeEventListener('abort',cancel)}
}

export async function transferAsset(url:string,options:TransferOptions={}):Promise<ArrayBuffer>{
 const retries=options.retryCount??1;
 for(let i=0;;i++){try{const bytes=await attempt(url,options);if(!await validStreamBytes(url,bytes))throw new AssetLoadError('format');return bytes}catch(error){if(!(error instanceof AssetLoadError)||!error.transient||options.signal?.aborted||i>=retries)throw error;await pause(options.retryDelayMs??1500);if(options.signal?.aborted)throw new AssetLoadError('network')}}
}
