import * as T from 'three';
import {V,seed,clamp,type Put,type SceneName} from './shapes';

const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const TAU=Math.PI*2;

export function atlasTerrain(scene:T.Scene,ruin:boolean,map:boolean,shadows:boolean){
  const points:number[]=[],colors:number[]=[],index:number[]=[];const sides=64,rings=9,sx=10.4,sz=8.30;
  const deep=new T.Color(ruin?0x51404a:map?0x625244:0x3a4657),edge=new T.Color(ruin?0x6e5148:map?0xa18a60:0x887967),green=new T.Color(ruin?0x746257:map?0x9b9462:0x6e8b70),high=new T.Color(ruin?0xb16f55:map?0xc4b58a:0xb5bc9b);
  const contour=(a:number)=>1+.09*Math.sin(a*3+.5)+.06*Math.cos(a*6)+.03*Math.sin(a*11);
  for(let r=0;r<rings;r++)for(let j=0;j<sides;j++){const a=j*TAU/sides,k=r/(rings-1),v=contour(a)*k,x=Math.cos(a)*sx*v,z=Math.sin(a)*sz*v,outer=Math.pow(k,2.7),y=2.17+(seed(j+r*17)-.5)*.19*outer+.15*Math.sin(a*4)*outer-.22*outer;points.push(x,y,z);const c=green.clone().lerp(high,clamp(.14+seed(j*7+r*59)*.26+outer*.22,0,.95));if(r===rings-1)c.lerp(edge,.77);colors.push(c.r,c.g,c.b)}
  for(let r=1;r<rings;r++)for(let i=0;i<sides;i++){const j=(i+1)%sides,a=(r-1)*sides+i,b=(r-1)*sides+j,c=r*sides+i,d=r*sides+j;index.push(a,d,c,a,b,d)}
  const profile=[[.98,1.91],[.91,.96],[.78,-.47],[.61,-1.93],[.40,-3.10],[.21,-4.03],[.03,-4.87]];
  profile.forEach(([r,y],l)=>{for(let i=0;i<sides;i++){const a=i*TAU/sides,k=contour(a)*r,jitter=l===0?0:(seed(i*11+l*13)-.5)*.57;points.push(Math.cos(a)*sx*k,y+jitter,Math.sin(a)*sz*k);const col=edge.clone().lerp(deep,.23+l*.12).multiplyScalar(.74+seed(i+l*143)*.34);colors.push(col.r,col.g,col.b);const q=rings+l,ip=(i+1)%sides,prev=(q-1)*sides;if(q>0)index.push(prev+i,q*sides+i,q*sides+ip,prev+i,q*sides+ip,prev+ip)}});
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(index);geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.97,side:T.DoubleSide,emissive:map?0x4d3920:0x3d475e,emissiveIntensity:map?.10:.24});const mesh=new T.Mesh(geo,mat);mesh.userData.shadowEligible=true;mesh.castShadow=shadows;mesh.receiveShadow=shadows;scene.add(mesh);
  return()=>{geo.dispose();mat.dispose()};
}

function cloudTexture(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d')!;for(let i=0;i<14;i++){const a=i*2.39,r=9+22*seed(i+93),cx=64+Math.sin(a)*r,cy=63+Math.cos(a)*r*.53,rad=20+seed(i+84)*13;const g=x.createRadialGradient(cx,cy,rad*.10,cx,cy,rad);g.addColorStop(0,'rgba(255,255,255,.74)');g.addColorStop(.40,'rgba(249,245,237,.45)');g.addColorStop(1,'rgba(237,225,213,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;return texture;
}
export class Atmosphere{
  texture?:T.Texture; cloudSprites:{sprite:T.Sprite,x:number,z:number,y:number,base:number}[]=[]; mats:T.SpriteMaterial[]=[]; drift?:T.Points<T.BufferGeometry,T.PointsMaterial>; groups:T.Object3D[]=[];
  scene:T.Scene;quality:string;mode:SceneName;
  constructor(scene:T.Scene,mode:SceneName,quality:string){this.scene=scene;this.mode=mode;this.quality=quality;
    if(['island','below','breach','aftermath'].includes(mode)){
      this.texture=cloudTexture();const n=quality==='low'?11:quality==='high'?27:18;
      for(let i=0;i<n;i++){const a=i*2.3999,r=7+seed(i+43)*24,x=Math.cos(a)*r,z=Math.sin(a)*r,y=-2.2+seed(i+33)*4.0,base=.21+seed(i+66)*.20+(mode==='aftermath'?.11:0);const mat=new T.SpriteMaterial({map:this.texture,color:mode==='aftermath'?0x978080:0xffefe0,transparent:true,depthWrite:false,opacity:base});const sprite=new T.Sprite(mat);sprite.position.set(x,y,z);sprite.scale.set(6+seed(i+9)*11,1.7+seed(i+11)*4,1);scene.add(sprite);this.groups.push(sprite);this.mats.push(mat);this.cloudSprites.push({sprite,x,y,z,base})}
      if(mode==='island'){for(let i=0;i<3;i++){const mat=new T.SpriteMaterial({map:this.texture,color:0xffe1b5,transparent:true,depthWrite:false,depthTest:false,opacity:.1});const sprite=new T.Sprite(mat);sprite.scale.set(20+i*7,12+i*2,1);sprite.renderOrder=100;scene.add(sprite);this.groups.push(sprite);this.mats.push(mat);this.cloudSprites.push({sprite,x:0,y:0,z:0,base:-1})}}
    }else{const n=quality==='low'?24:quality==='high'?84:46,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[3*i]=(seed(i*5)-.5)*16;pos[3*i+1]=seed(i*5+2)*5+.1;pos[3*i+2]=(seed(i*5+3)-.5)*13}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));const mat=new T.PointsMaterial({color:mode==='home'?0xffd7a5:0xc6bbeb,size:mode==='home'?.023:.037,transparent:true,opacity:.38,depthWrite:false,blending:T.AdditiveBlending});this.drift=new T.Points(geo,mat);scene.add(this.drift)}
  }
  update(t:number,progress:number,camera:T.PerspectiveCamera,reduced:boolean){const clock=reduced?0:t;
    this.cloudSprites.forEach(({sprite,x,y,z,base},i)=>{if(base<0){const n=i%3,p=clamp(progress,0,1),phase=1-clamp((p-.024*n)/.36,0,1);sprite.visible=!reduced&&phase>.001;sprite.material.opacity=phase*.68;const forward=V(0,0,-1).applyQuaternion(camera.quaternion),right=V(1,0,0).applyQuaternion(camera.quaternion);sprite.position.copy(camera.position).addScaledVector(forward,9+n*4).addScaledVector(right,(2*p-1)*n*2.1-1.0);return}sprite.position.set(x+Math.sin(clock*.045+i)*1.2,y+Math.sin(clock*.032+i*.9)*.19,z+Math.sin(clock*.037+i*2)*.62)});
    if(this.drift){this.drift.rotation.y=clock*.009;this.drift.position.y=Math.sin(clock*.13)*.12}
  }
  close(){this.groups.forEach(x=>this.scene.remove(x));this.mats.forEach(x=>x.dispose());this.texture?.dispose();if(this.drift){this.scene.remove(this.drift);this.drift.geometry.dispose();this.drift.material.dispose()}}
}

export function compass(p:Put,x:number,y:number,z:number,s:number){
  p('ring',0xd5ba82,x,y,z,s,1,s,0,0,0,true);p('ring',0x594f46,x,y+.01,z,s*.88,1,s*.88,0,0,0,true);
  for(let i=0;i<8;i++){const a=i*TAU/8,d=s*(i%2?.22:.31);p('gem',i%2?0x94805a:0xe1cb92,x+Math.sin(a)*d,y+.05,z+Math.cos(a)*d,s*.075,.036,s*(i%2?.25:.40),a,0,0,true)}
  p('gem',0x493e3d,x,y+.065,z,s*.11,.04,s*.11,0,0,0,true);
}
type Ring={mesh:T.Mesh<T.TorusGeometry,T.MeshBasicMaterial>,at:T.Vector3};
type Beam={mesh:T.Mesh<T.CylinderGeometry,T.MeshBasicMaterial>};
type Particle={origin:T.Vector3,velocity:T.Vector3};
type Cast={from:T.Vector3,to:T.Vector3,start:number,color:T.Color,style:string,duration:number,power:number};
export class CombatFX{
  scene:T.Scene; ringGeometry=new T.TorusGeometry(.5,.028,6,40).rotateX(-Math.PI/2);beamGeometry=new T.CylinderGeometry(.035,.035,1,7);boltGeometry=new T.IcosahedronGeometry(.16,1);
  rings:Ring[]=[]; beams:Beam[]=[]; orb:T.Mesh<T.IcosahedronGeometry,T.MeshBasicMaterial>;cloud:T.Points<T.BufferGeometry,T.PointsMaterial>;pool:Particle[]=[];position:Float32Array;attribute:T.BufferAttribute;casts?:Cast;limit=70;quality:string;live=false;
  constructor(scene:T.Scene,quality:string){this.scene=scene;this.quality=quality;this.limit=quality==='low'?28:quality==='medium'?64:104;
    for(let i=0;i<5;i++){const mesh=new T.Mesh(this.ringGeometry,new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0xffffff,opacity:0,blending:T.AdditiveBlending}));mesh.visible=false;scene.add(mesh);this.rings.push({mesh,at:V()})}
    for(let i=0;i<10;i++){const mesh=new T.Mesh(this.beamGeometry,new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,opacity:0,blending:T.AdditiveBlending}));mesh.visible=false;scene.add(mesh);this.beams.push({mesh})}
    this.position=new Float32Array(this.limit*3);this.attribute=new T.BufferAttribute(this.position,3).setUsage(T.DynamicDrawUsage);const g=new T.BufferGeometry();g.setAttribute('position',this.attribute);const mat=new T.PointsMaterial({color:0xffffff,size:.075,transparent:true,depthWrite:false,opacity:0,blending:T.AdditiveBlending});this.cloud=new T.Points(g,mat);this.cloud.frustumCulled=false;this.cloud.visible=false;scene.add(this.cloud);
    this.orb=new T.Mesh(this.boltGeometry,new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,opacity:0,blending:T.AdditiveBlending}));this.orb.visible=false;scene.add(this.orb);
    for(let i=0;i<this.limit;i++)this.pool.push({origin:V(),velocity:V((seed(i+11)-.5)*2.7,(seed(i+71)-.18)*3.0,(seed(i+101)-.5)*2.7)});
  }
  fire(from:T.Vector3,to:T.Vector3,t:number,color:number,style:string,reduced:boolean){const power=style==='ultimate'?1.65:style==='strike'?1.08:.76,duration=reduced?.38:style==='ultimate'?1.5:style==='ward'||style==='heal'?1.16:.74;this.casts={from:from.clone().add(V(0,.96,0)),to:to.clone().add(V(0,.72,0)),start:t,color:new T.Color(color),style,duration,power};this.live=true}
  clear(){for(const {mesh} of this.rings)mesh.visible=false;for(const {mesh} of this.beams)mesh.visible=false;this.cloud.visible=false;this.orb.visible=false;this.casts=undefined;this.live=false}
  drawLine(mesh:T.Mesh<T.CylinderGeometry,T.MeshBasicMaterial>,a:T.Vector3,b:T.Vector3,col:T.Color,opacity:number,width:number){const d=b.clone().sub(a);mesh.position.copy(a).lerp(b,.5);mesh.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());mesh.scale.set(width,d.length(),width);mesh.material.color.copy(col);mesh.material.opacity=opacity;mesh.visible=opacity>.008}
  update(t:number,reduced:boolean){const c=this.casts;if(!c)return;const elapsed=t-c.start,p=clamp(elapsed/c.duration,0,1),support=c.style==='heal'||c.style==='ward',ultra=c.style==='ultimate',impact=clamp((p-.27)/.73,0,1);if(p>=1){this.clear();return}
    const color=c.color,burst=1-impact;
    for(let i=0;i<this.rings.length;i++){const r=this.rings[i],q=clamp((impact-i*.08)*1.32,0,1),enabled=support||p>.25;r.mesh.visible=enabled&&q<1;r.mesh.material.color.copy(color);r.mesh.material.opacity=(1-q)*(.74-i*.09)*(support?1:.87);r.mesh.position.copy(c.to);r.mesh.position.y=support?.10+i*.11:c.to.y*.12+i*.015;r.mesh.scale.setScalar(.20+q*c.power*(ultra?4.6:2.7));if(support&&c.style==='ward'){r.mesh.rotation.z=(i*.43+.2)*Math.PI;r.mesh.position.y=.63;r.mesh.scale.setScalar(1.25+q*.90)}else r.mesh.rotation.set(0,p*2+i,0)}
    const q=clamp(p/.4,0,1);this.orb.position.copy(c.from).lerp(c.to,q);this.orb.position.y+=(support?.2:.48)*Math.sin(q*Math.PI);this.orb.material.color.copy(color);this.orb.material.opacity=(1-p)*.96;this.orb.scale.setScalar(c.power*(.5+Math.sin(q*Math.PI)*1.3));this.orb.visible=!support&&!reduced&&p<.62;
    for(let i=0;i<this.beams.length;i++){const {mesh}=this.beams[i];if(reduced||support||p>.62||i>(ultra?8:3)){mesh.visible=false;continue}const d=i/(ultra?9:4),a=c.from.clone().lerp(c.to,clamp(q-d*.42,0,1)),b=c.from.clone().lerp(c.to,clamp(q-d*.42-.13,0,1));a.y+=Math.sin(clamp(q-d*.42,0,1)*Math.PI)*.43;b.y+=Math.sin(clamp(q-d*.42-.13,0,1)*Math.PI)*.43;this.drawLine(mesh,a,b,color,(1-d)*.8*(1-p),ultra?1.7:.8)}
    const use=reduced?Math.min(18,this.limit):this.limit;this.cloud.geometry.setDrawRange(0,use);for(let i=0;i<use;i++){const v=this.pool[i].velocity,n=i*3;
      if(support){const a=i*2.399+impact*8,r=(c.style==='ward'?.78:.49)*(1+impact*.65);this.position[n]=c.to.x+Math.cos(a)*r;this.position[n+1]=.20+((i*.071+impact*1.6)%1.65);this.position[n+2]=c.to.z+Math.sin(a)*r;}else{this.position[n]=c.to.x+v.x*impact*c.power;this.position[n+1]=Math.max(.08,c.to.y+v.y*impact*c.power-.8*impact*impact);this.position[n+2]=c.to.z+v.z*impact*c.power}
    }this.attribute.needsUpdate=true;this.cloud.material.color.copy(color);this.cloud.material.opacity=(support||p>.25)?burst*.96:0;this.cloud.material.size=(ultra?.103:.064)*(1+.14*Math.sin(impact*Math.PI));this.cloud.visible=this.cloud.material.opacity>.005;
  }
  dispose(){this.clear();this.rings.forEach(({mesh})=>{this.scene.remove(mesh);mesh.material.dispose()});this.beams.forEach(({mesh})=>{this.scene.remove(mesh);mesh.material.dispose()});this.scene.remove(this.orb,this.cloud);this.orb.material.dispose();this.cloud.geometry.dispose();this.cloud.material.dispose();this.boltGeometry.dispose();this.ringGeometry.dispose();this.beamGeometry.dispose()}
}
