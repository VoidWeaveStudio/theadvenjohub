import {AssetLoadError} from './asset-transfer';

const PROBE="q0tUWCAyMLsNChoKAAAAAAEAAABAAAAAQAAAAAAAAAAAAAAAAQAAAAcAAAACAAAA+AAAACwAAAAkAQAAmAAAAAAAAAAAAAAAAAAAAAAAAABaBAAAAAAAAGcAAAAAAAAAABAAAAAAAAAIAwAAAAAAAFIBAAAAAAAAAAQAAAAAAABQAgAAAAAAALgAAAAAAAAAAAEAAAAAAAAHAgAAAAAAAEkAAAAAAAAAQAAAAAAAAADuAQAAAAAAABkAAAAAAAAAEAAAAAAAAADVAQAAAAAAABkAAAAAAAAAEAAAAAAAAAC8AQAAAAAAABkAAAAAAAAAEAAAAAAAAAAsAAAAAAAAAAIAKACmAQIAAwMAABAAAAAAAAAAAAB/AAAAAAAAAAAA/////xIAAABLVFhvcmllbnRhdGlvbgByZAAAACcAAABLVFh3cml0ZXIAdG9rdHggdjQuNC4yIC8gbGlia3R4IHY0LjQuMgAAUAAAAEtUWHdyaXRlclNjUGFyYW1zAC0tZW5jb2RlIHVhc3RjIC0tdWFzdGNfcXVhbGl0eSAyIC0tdWFzdGNfcmRvX2wgMC4yNSAtLXpjbXAgMTIAKLUv/SAQgQAAl6CF5r8gSQEAAAAAAAAAACi1L/0gEIEAAKFJqxYgCNEwgYj0//T/9P8otS/9IBCBAAChY1MMUAAe2AECBYBI9iAFKLUv/SBAAQIAoUkLAQAACsAAAAMAABAuAGuxBqAAQASgBAAAQgAgBwCxXaMIAXjgBrDf+mz/3/7/oXQDANCACBgi5IN0MQEAECi1L/1gAAB1BQBSSiYvcGm1BsQoKwAYYP8VAN+IN24YRzLBpxrMqC8KQC2PLj1Fb4J99nOe9sXB7tXvL1Mv4X8X2rzkqMx5KDHlv/FiXnKW3bkfNV3g5gAbgMLzqmeANhAMGCAmoE7qpOoIEySUHimoN7rRBGcWHk8GFmDf0Rq0OunzoDCBA/RFX3kYHU+5XbViwoebVZcbZRf3nz57Pk4W+yTiIQEHIGB0OkUJsBxgyLGNaxbX5uAotS/9YAADRQoARBAXAADgHwBLkwYgAEACsAKAJAEA2wYAsUCzEQCxQAMQAAACIAAAACAAACDgsVKzASAADgABAEREAAD+/1uB5ldkSP87XynMnMycVSkThSYAmvQMAAAAkpqYmBgAsUDbCAAAAPMQAAADUAAAIiIAAP//sUnjB4BRQeBA8EDwUfBrgYbDs43uzg+33d5tcAMAS5MmUJL/t+3/BwCxQAMAAAAAAF6xQUB7gaZKLoSUWK9a+q/6r6VaW6HWJgEAMAg8wzV7gUZbbpDvPbFBu1MQMIj05GzQetB68puxSVvTEGCTlwMA3+6Kmd7dYwUADEABAAD//93dowWzBQAcAAJrkwYAUADAABoAfbAkGEKEqQKMDeGAFCAADHZDzmwYIAJgjOI31OPnYgwhizfwyedaYNuYAxagQAAYiDUzZA9nmDhJ0WubqRYM4Ci1L/1gAA/tAgA0AxcAAOAfAGPR8z8gkgJ3x1z/Py2aA5fBie1/EsoBNwQR8x8bSQG3oCToPwoFN0Fq7T8GiQ+gEOMGHwA5LVcDnVX6UvqEhZcAw3MQg4l/YCoM5k0gpS7cn39hdwI=";
export function decoderProbeBytes(){return Uint8Array.from(atob(PROBE),c=>c.charCodeAt(0)).buffer}
export function glbNeedsBasis(bytes:ArrayBuffer){
 try{const view=new DataView(bytes);if(view.byteLength<20||view.getUint32(0,true)!==0x46546c67||view.getUint32(16,true)!==0x4e4f534a)return false;const length=view.getUint32(12,true);if(length>bytes.byteLength-20)return false;const document=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,length)));return Array.isArray(document.extensionsUsed)&&document.extensionsUsed.includes('KHR_texture_basisu')||Array.isArray(document.extensionsRequired)&&document.extensionsRequired.includes('KHR_texture_basisu')}catch{return false}
}
type ProbeTexture={image:unknown;mipmaps:readonly unknown[];dispose:()=>void};
type Adapter={init:()=>Promise<unknown>;probe:()=>Promise<ProbeTexture>;dispose:()=>void;cleanupLateInit?:()=>void};
type Entry={adapter?:Adapter;ready:Promise<void>;failed:boolean;initialization?:Promise<unknown>;initialized:boolean;disposed:boolean};
export function waitDecoderStep<T>(pending:Promise<T>,timeoutMs:number,signal:AbortSignal,failure:()=>AssetLoadError,onLate?:(value:T)=>void):Promise<T>{
 return new Promise((resolve,reject)=>{
  let done=false,timer:ReturnType<typeof setTimeout>|undefined;
  const finish=()=>{if(done)return false;done=true;if(timer!==undefined)clearTimeout(timer);signal.removeEventListener('abort',abort);return true};
  const abort=()=>{if(finish())reject(new AssetLoadError('network'))};
  pending.then(value=>{if(finish())resolve(value);else onLate?.(value)},error=>{if(finish())reject(error instanceof AssetLoadError?error:failure())});
  if(signal.aborted){abort();return}signal.addEventListener('abort',abort,{once:true});timer=setTimeout(()=>{if(finish())reject(failure())},timeoutMs);
 });
}
export class DecoderHealth{
 private entry?:Entry;private closed=false;
 constructor(private readonly create:()=>Adapter,private readonly signal:AbortSignal,private readonly networkMs=90000,private readonly probeMs=12000){}
 ensure(){
  if(this.closed||this.signal.aborted)return Promise.reject(new AssetLoadError('network'));
  if(this.entry)return this.entry.ready;
  const e:Entry={ready:Promise.resolve(),failed:false,initialized:false,disposed:false};this.entry=e;
  e.ready=Promise.resolve().then(async()=>{
   if(this.closed||this.signal.aborted)throw new AssetLoadError('network');
   try{e.adapter=this.create()}catch{throw new AssetLoadError('decoder')}
   const adapter=e.adapter;
   e.initialization=Promise.resolve().then(()=>adapter.init()).then(value=>{e.initialized=true;return value});
   await waitDecoderStep(e.initialization.catch(()=>{throw new AssetLoadError('network',true)}),this.networkMs,this.signal,()=>new AssetLoadError('deadline'));
   const pending=Promise.resolve().then(()=>adapter.probe());
   const texture=await waitDecoderStep(pending,this.probeMs,this.signal,()=>new AssetLoadError('decoder'),texture=>texture.dispose());
   try{const image=texture.image as {width?:number;height?:number};if(!image||image.width!==64||image.height!==64||texture.mipmaps?.length!==7)throw new AssetLoadError('decoder')}finally{texture.dispose()}
  }).catch(error=>{e.failed=true;this.close(e);throw error instanceof AssetLoadError?error:new AssetLoadError('decoder')});
  return e.ready;
 }
 resetFailure(){if(this.entry?.failed)this.entry=undefined}
 private close(e:Entry){if(e.disposed)return;e.disposed=true;const adapter=e.adapter;if(!adapter)return;adapter.dispose();if(e.initialization&&!e.initialized)void e.initialization.then(()=>adapter.cleanupLateInit?.(),()=>{})}
 dispose(){if(this.closed)return;this.closed=true;if(this.entry)this.close(this.entry)}
}
