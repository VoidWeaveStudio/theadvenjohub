import * as T from 'three';
import type {NodeMaterial,WebGPURenderer} from 'three/webgpu';
import {output,toneMapping,toneMappingExposure,vec4} from 'three/tsl';

export function configureLegacyToneParity(renderer:WebGPURenderer){
 if(T.REVISION!=='185')throw new Error('Selective tone mapping needs review for this Three revision');
 const library=renderer.library as unknown as {fromMaterial:(source:T.Material)=>NodeMaterial|null};
 if(typeof library.fromMaterial!=='function')throw new Error('Missing r185 node library material conversion');
 const fromMaterial=library.fromMaterial.bind(library);
 renderer.toneMapping=T.NoToneMapping;
 library.fromMaterial=source=>{
  let node=fromMaterial(source);
  if(!node||source.toneMapped===false||renderer.getRenderTarget()!==null||node.outputNode!==null||node.fragmentNode!==null)return node;
  if(node===source)node=node.clone();
  node.outputNode=vec4(toneMapping(T.ACESFilmicToneMapping,toneMappingExposure,output.rgb).rgb,output.a);
  return node;
 };
}
