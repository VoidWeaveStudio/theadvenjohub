import * as T from 'three';
import {MeshBasicNodeMaterial} from 'three/webgpu';
import {attribute,float,materialColor,mix,positionWorld,smoothstep,step,texture,uniform,uv,vec4} from 'three/tsl';

export function ritualNodeMaterial(source:T.Material,markers:readonly T.Vector4[]){
 if(!(source instanceof T.MeshBasicMaterial))throw new Error('Expected baked unlit ritual fixture material');
 const material=new MeshBasicNodeMaterial({
  map:source.map,color:source.color,opacity:source.opacity,transparent:source.transparent,
  side:source.side,depthTest:source.depthTest,depthWrite:source.depthWrite,alphaTest:source.alphaTest,
  alphaMap:source.alphaMap,vertexColors:source.vertexColors,toneMapped:source.toneMapped,fog:source.fog,
  blending:source.blending,
 });
 material.name=source.name;
 let factor=float(1).mul(1);
 for(const marker of markers){
  const rc=uniform(marker);
  const horizontal=float(1).sub(smoothstep(.54,.70,positionWorld.xz.sub(rc.xz).length()));
  const vertical=step(positionWorld.y.sub(rc.y).abs(),.68);
  factor=factor.mul(mix(1,.43,horizontal.mul(vertical).mul(rc.w)));
 }
 material.colorNode=vec4(materialColor.rgb.mul(factor),1);
 return material;
}

export function atlasNodeMaterial(atlas:T.Texture){
 const material=new MeshBasicNodeMaterial({map:atlas,toneMapped:false,fog:false});
 const mappedUV=uv().mul(attribute('instanceUvScale','vec2')).add(attribute('instanceUvOffset','vec2'));
 material.colorNode=texture(atlas,mappedUV);
 return material;
}
