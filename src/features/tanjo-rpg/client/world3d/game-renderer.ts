import * as T from 'three';
import type {WebGPURenderer} from 'three/webgpu';

export type GameRenderer=T.WebGLRenderer|WebGPURenderer;
export type RendererMode='auto'|'webgpu'|'webgl2'|'legacy';
export type RendererKind='webgpu'|'webgl2'|'legacy-webgl';
export type RendererHandle={renderer:GameRenderer;kind:RendererKind;weak:boolean;nodeMaterials:boolean};

const options={antialias:true,alpha:true,powerPreference:'high-performance' as const,stencil:false};

function weakGl(gl:WebGLRenderingContext|WebGL2RenderingContext){
 const debug=gl.getExtension('WEBGL_debug_renderer_info');
 const gpu=String(debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER));
 return /basic render|swiftshader|llvmpipe|software|intel.*hd graphics (4|3)\d{3}/i.test(gpu)||(navigator.hardwareConcurrency||8)<=4;
}
export function legacyGameRenderer():RendererHandle{
 const renderer=new T.WebGLRenderer(options);
 return {renderer,kind:'legacy-webgl',weak:weakGl(renderer.getContext()),nodeMaterials:false};
}
export function queryRendererMode(search:string):RendererMode{
 const mode=new URLSearchParams(search).get('tlsRenderer');
 return mode==='webgpu'||mode==='webgl2'||mode==='legacy'?mode:'auto';
}
export function nodeRenderer(renderer:GameRenderer):renderer is WebGPURenderer{
 return (renderer as WebGPURenderer).isWebGPURenderer===true;
}
export function disposeGameRenderer(renderer:GameRenderer){
 renderer.dispose();if(!nodeRenderer(renderer))renderer.forceContextLoss();renderer.domElement.remove();
}
export async function createGameRenderer(mode:RendererMode='auto',signal?:AbortSignal):Promise<RendererHandle>{
 if(signal?.aborted)throw new Error('Renderer cancelled');
 if(mode==='legacy')return legacyGameRenderer();
 let renderer:WebGPURenderer|undefined,timer:ReturnType<typeof setTimeout>|undefined,aborted=false,abort:()=>void=()=>{};
 try{
  const [module,parity]=await Promise.all([import('three/webgpu'),import('./renderer-tone-parity')]);
  if(signal?.aborted)throw new Error('Renderer cancelled');
  renderer=new module.WebGPURenderer({...options,forceWebGL:mode==='webgl2'||!('gpu' in navigator)});
  const candidate=renderer;
  const initialization=candidate.init();
  const cancelled=new Promise<never>((_,reject)=>{
   abort=()=>{aborted=true;reject(new Error('Renderer cancelled'))};
   if(signal?.aborted)abort();else signal?.addEventListener('abort',abort,{once:true});
   timer=setTimeout(()=>{aborted=true;reject(new Error('Renderer timeout'))},12000);
  });
  try{await Promise.race([initialization,cancelled])}catch(e){
   void initialization.then(()=>disposeGameRenderer(candidate),()=>candidate.domElement.remove());
   throw e;
  }
  if(aborted||signal?.aborted){aborted=true;disposeGameRenderer(candidate);throw new Error('Renderer cancelled')}
  parity.configureLegacyToneParity(candidate);
  const backend=candidate.backend as typeof candidate.backend & {isWebGPUBackend?:boolean;device?:{adapterInfo?:{isFallbackAdapter?:boolean}}};
  const gpu=backend.isWebGPUBackend===true;
  const weak=gpu?backend.device?.adapterInfo?.isFallbackAdapter===true||(navigator.hardwareConcurrency||8)<=4:weakGl(candidate.getContext() as WebGL2RenderingContext);
  return {renderer:candidate,kind:gpu?'webgpu':'webgl2',weak,nodeMaterials:true};
 }catch(error){
  if(renderer?.initialized&&!aborted)disposeGameRenderer(renderer);
  if(signal?.aborted)throw error;
  return legacyGameRenderer();
 }finally{
  if(timer!==undefined)clearTimeout(timer);signal?.removeEventListener('abort',abort);
 }
}
export function rendererDrawCalls(renderer:GameRenderer){
 return nodeRenderer(renderer)?renderer.info.render.drawCalls:renderer.info.render.calls;
}

export function rendererAdapterInfo(renderer:GameRenderer){
 if(nodeRenderer(renderer)){
  const backend=renderer.backend as typeof renderer.backend & {isWebGPUBackend?:boolean;device?:{adapterInfo?:{vendor?:string;architecture?:string;device?:string;description?:string;isFallbackAdapter?:boolean}}};
  if(backend.isWebGPUBackend===true){const info=backend.device?.adapterInfo;return {api:'webgpu',available:!!info,vendor:info?.vendor,architecture:info?.architecture,device:info?.device,description:info?.description,isFallbackAdapter:info?.isFallbackAdapter}}
 }
 try{const gl=renderer.getContext() as WebGL2RenderingContext,debug=gl.getExtension('WEBGL_debug_renderer_info');return {api:'webgl2',available:true,vendor:String(gl.getParameter(debug?debug.UNMASKED_VENDOR_WEBGL:gl.VENDOR)),renderer:String(gl.getParameter(debug?debug.UNMASKED_RENDERER_WEBGL:gl.RENDERER))}}catch{return {api:'webgl2',available:false}}
}
