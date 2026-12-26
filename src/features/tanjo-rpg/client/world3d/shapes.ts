import * as T from 'three';
import type {AssetStage} from './scene-assets';

export const ink={ivory:0xffe7b7,stone:0x514d70,gold:0xe4b76d,aqua:0x8bffe2,blue:0x364878,ruby:0xec6b68};
export const elementColor:Record<string,number>={fire:0xff825c,water:0x67ceff,earth:0xa1dc8b,air:0xbadcfa,light:0xffe8a4,shadow:0xab88f9,lightning:0xffcb64,arcane:0xdf8ff8};
export const essenceColor:Record<string,number>={vitality:0xff8696,fury:0xf59a55,focus:0x7bcbff,harmony:0xa8df96,protection:0xe5ca84,spirit:0xc993f0};
export const seed=(n:number)=>{const k=Math.sin(n*126.21+13.19)*41537.357;return k-Math.floor(k)};
export const clamp=(n:number,min:number,max:number)=>Math.min(max,Math.max(min,n));
export const smooth=(n:number)=>{n=clamp(n,0,1);return n*n*(3-2*n)};
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export type Shape='box'|'ball'|'rock'|'gem'|'cone'|'cyl'|'taper'|'ring'|'plane'|'arch'|'trunk'|'round';
export type Put=(s:Shape,c:number,x:number,y:number,z:number,w?:number,h?:number,d?:number,ry?:number,rz?:number,rx?:number,glow?:boolean)=>void;
export type Pose={body:T.Group,limbs:T.Group[],wings:T.Group[],head:T.Group,kind:string,id:string,seed:number,baseY:number,alive:boolean,baseScale:number};
export type Companion={id:string,petId:number,name?:string|null,element?:string,role?:string,body?:string,level?:number};
export type Unit={id:string,name:string,petId?:number,role:string,element:string,hp:number,maxHp:number};
export type Cue={id:string,scene:string,candidate?:number,effect?:'summon'|'dissolve'|'leave'|'refuse'|'burn'|'none'};
export type SceneName='overworld'|'temple'|'home'|'dungeon'|'battle'|'aftermath'|'island'|'below'|'breach'|'summoners'|'ritual';
export type Props={scene:SceneName,cue?:Cue,companions?:Companion[],party?:Unit[],enemies?:Unit[],event?:{seq:number,actor:string,target?:string,kind:string,damage?:number,heal?:number,skill?:string,actionDuration?:number,eventElapsed?:number}|null,phase?:'travel'|'combat'|'won'|'lost'|'retreat'|'breach',wave?:number,theme?:string,onInteract?:(id:string)=>void,reducedMotion?:boolean,selected?:string[],ritualLocked?:boolean,locale?:string,graphics?:'low'|'medium'|'high',shadows?:boolean,fpsLimit?:30|45|60|90|120|144,onAssetStageChange?:(stage:AssetStage)=>void,cameraPaused?:boolean,cueProgress?:number,target?:string|null,onTarget?:(id:string)=>void,onHomeActivity?:(station:string)=>void,cursorMode?:'look'|'ui',onCursorModeChange?:(mode:'look'|'ui')=>void,activeUnit?:string|null};
export type Marker={id:string,x:number,y?:number,z:number,r:number,semantic?:string,floor?:number};
function archGeometry(){const s=new T.Shape();for(let i=0;i<=16;i++){const a=Math.PI*i/16,x=Math.cos(a)*.5,y=Math.sin(a)*.5;i?s.lineTo(x,y):s.moveTo(x,y)}for(let i=16;i>=0;i--){const a=Math.PI*i/16;s.lineTo(Math.cos(a)*.37,Math.sin(a)*.37)}s.closePath();return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false}).translate(0,0,-.5)}
export class Workshop{
  geo:Record<Shape,T.BufferGeometry>={box:new T.BoxGeometry(1,1,1),ball:new T.SphereGeometry(.5,9,6),rock:new T.IcosahedronGeometry(.5,0),gem:new T.OctahedronGeometry(.5,0),cone:new T.ConeGeometry(.5,1,7),cyl:new T.CylinderGeometry(.5,.5,1,12),taper:new T.CylinderGeometry(.37,.5,1,8),ring:new T.TorusGeometry(.5,.023,5,44).rotateX(-Math.PI/2),plane:new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),arch:archGeometry(),trunk:new T.CylinderGeometry(.40,.5,1,7),round:new T.SphereGeometry(.5,18,10)};
  normal=new T.MeshStandardMaterial({roughness:.92,flatShading:true});
  lit=new T.MeshBasicMaterial();
  colors=new Map<string,T.Material>();
  groups=new Map<string,{s:Shape,glow:boolean,casts:boolean,m:T.Matrix4[],c:number[]}>();
  meshes:T.InstancedMesh[]=[];
  obj=new T.Object3D(); shadows=true; shadowLevel='medium';
  casts(importance:number){return this.shadows&&importance>(this.shadowLevel==='low'?.045:this.shadowLevel==='medium'?.009:0)}
  setShadows(enabled:boolean,root:T.Scene,quality='medium'){this.shadows=enabled;this.shadowLevel=quality;root.traverse(o=>{if(o instanceof T.Mesh&&o.userData.shadowEligible){o.castShadow=this.casts(o.userData.shadowImportance??1);o.receiveShadow=enabled&&o.userData.shadowReceive!==false}})}
  solid=(group:T.Group):Put=>(s,c,x,y,z,w=1,h=1,d=1,ry=0,rz=0,rx=0,glow=false)=>{
    const key=c+':'+glow; let mat=this.colors.get(key);
    if(!mat){mat=glow?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.79,flatShading:true});this.colors.set(key,mat)}
    const m=new T.Mesh(this.geo[s],mat);m.userData.shadowEligible=!glow;m.userData.shadowImportance=Math.abs(w*h*d);m.castShadow=!glow&&this.casts(m.userData.shadowImportance);m.receiveShadow=this.shadows&&!glow;m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.scale.set(w,h,d);group.add(m);
  };
  static:Put=(s,c,x,y,z,w=1,h=1,d=1,ry=0,rz=0,rx=0,glow=false)=>{
    const casts=!glow&&s!=='ring'&&s!=='plane'&&!(s==='box'&&h<.085),key=s+':'+glow+':'+casts;let batch=this.groups.get(key);if(!batch){batch={s,glow,casts,m:[],c:[]};this.groups.set(key,batch)}
    this.obj.position.set(x,y,z);this.obj.rotation.set(rx,ry,rz);this.obj.scale.set(w,h,d);this.obj.updateMatrix();batch.m.push(this.obj.matrix.clone());batch.c.push(c);
  };
  bake(parent:T.Scene){for(const b of this.groups.values()){const m=new T.InstancedMesh(this.geo[b.s],b.glow?this.lit:this.normal,b.m.length);b.m.forEach((v,i)=>{m.setMatrixAt(i,v);m.setColorAt(i,new T.Color(b.c[i]))});m.computeBoundingSphere();m.userData.shadowEligible=!b.glow;m.userData.shadowImportance=b.casts?1:0;m.castShadow=b.casts&&this.shadows;m.receiveShadow=this.shadows&&!b.glow;this.meshes.push(m);parent.add(m)}this.groups.clear()}
  reset(){this.meshes.forEach(m=>m.dispose());this.meshes=[];this.groups.clear()}
  close(){this.reset();Object.values(this.geo).forEach(g=>g.dispose());this.colors.forEach(m=>m.dispose());this.lit.dispose();this.normal.dispose()}
}
function joint(base:T.Group,x:number,y:number,z:number){const g=new T.Group();g.position.set(x,y,z);base.add(g);return g}
const bodyTypes=['winged','humanoid','spirit','beast','humanoid','beast','winged','tree','spirit','beast','beast','robot','spirit','bird','golem','robot','spirit','beast','bird','beast'];
const skins=[0xc58b69,0xf3bc94,0x995f4a,0xdba77d,0xcf8d76,0x8f665c,0xce9e80],hair=[0x352634,0xb35743,0x312a32,0x4d3931,0xa6b1ca,0x493447,0x2d3048];
const coats=[0x6484a7,0xb75871,0x578f9b,0xb78a5f,0x8078bb,0x9c7275,0x539c8e];
export function figure(w:Workshop,id:string,kind:string,n:number,c:number,size=1):Pose{
  const g=new T.Group(),b=new T.Group();g.add(b);const p=w.solid(b),k=Math.abs(n)%7,limbs:T.Group[]=[],wings:T.Group[]=[];
  let head:T.Group;
  const leg=(x:number,y:number,z:number,h:number,col:number,thick=.18)=>{const a=joint(b,x,y,z);w.solid(a)('taper',col,0,-h/2,0,thick,h,thick);w.solid(a)('box',0x323446,0,-h,.04,thick*1.2,.14,thick*1.65);limbs.push(a);return a};
  const wing=(x:number,y:number,z:number,sg:number,col:number)=>{const a=joint(b,x,y,z);w.solid(a)('gem',col,sg*.32,.09,-.12,.74,.57,.17,0,sg*.36);w.solid(a)('gem',ink.ivory,sg*.65,.21,-.12,.30,.18,.1,0,sg*.45);wings.push(a)};
  if(kind==='human'||kind==='steward'||kind==='humanoid'||kind==='winged'){
    const skin=skins[k],robe=kind==='human'?coats[k]:c;
    p('taper',robe,0,.93,0,.65,.76,.48);p('taper',0x30344f,0,.64,0,.59,.32,.45);
    p('box',ink.gold,0,.80,.015,.53,.074,.47);p('box',ink.ivory,.105,1.01,.215,.095,.45,.025,0,-.28);p('gem',c,-.10,1.17,.24,.14,.16,.053,0,0,0,true);
    p('taper',kind==='steward'?ink.ivory:0x514669,0,1.04,-.18,.68,.84,.17,0,0,-.18);
    head=joint(b,0,1.43,0);const h=w.solid(head);
    h('ball',skin,0,0,0,.46,.49,.42);h('ball',hair[k],0,.14,-.025,.49,.27,.45);
    h('box',hair[k],-.16,0,-.07,.10,k%2===1?.46:.19,.26);h('box',hair[k],.18,.04,-.08,.08,.22,.22);
    for(const sg of [-1,1]){h('box',0x342936,sg*.09,.018,.206,.052,.037,.018);leg(sg*.15,.62,0,.44,0x45465d);const a=joint(b,sg*.30,1.18,0);const ap=w.solid(a);ap('taper',robe,0,-.19,0,.205,.36,.22);ap('ball',skin,0,-.42,.022,.14,.18,.15);limbs.push(a)}
    if(kind==='winged'){wing(-.23,1.18,-.13,-1,c);wing(.23,1.18,-.13,1,c);h('cone',0x55365a,-.16,.29,-.02,.14,.32,.14,0,-.32);h('cone',0x55365a,.16,.29,-.02,.14,.32,.14,0,.32)}
    if(kind==='steward'){h('cone',0xdcdad3,0,-.15,.146,.29,.32,.14,0,0,Math.PI);p('cyl',ink.gold,.52,.83,.10,.045,1.65,.045);p('gem',ink.aqua,.52,1.75,.10,.17,.26,.17,0,0,0,true)}
  }else if(kind==='robot'||kind==='golem'||kind==='tree'){
    const tree=kind==='tree',metal=kind==='robot',base=tree?0x856f50:metal?0x4b5b70:0x66627c;
    p(tree?'taper':'rock',base,0,.77,0,.83,.89,.65);p('gem',c,0,.88,.27,.28,.43,.14,0,0,0,true);head=joint(b,0,1.29,0);const h=w.solid(head);h(metal?'box':'rock',tree?c:base,0,0,0,.60,.51,.51);h('box',0x2e3447,0,.02,.25,.43,.14,.04);h('box',c,0,.03,.275,.32,.052,.02,0,0,0,true);
    for(const sg of [-1,1]){leg(sg*.22,.48,0,.32,base,.34);const a=joint(b,sg*.46,.99,0);const ap=w.solid(a);ap('rock',base,0,-.22,0,.36,.58,.37);ap('gem',c,0,.13,.04,.23,.34,.23);limbs.push(a);if(tree)h('rock',c,sg*.24,.25,0,.56,.52,.47)}
  }else if(kind==='spirit'||kind==='bird'){
    p('gem',c,0,.81,0,.55,.82,.49);p('gem',ink.ivory,0,.43,0,.35,.46,.32);head=joint(b,0,1.13,.07);const h=w.solid(head);h('ball',c,0,0,0,.52,.48,.50);for(const sg of [-1,1]){h('ball',0x30334d,sg*.115,.01,.212,.065,.075,.036);wing(sg*.21,.92,0,sg,c)}h('cone',kind==='bird'?ink.gold:ink.ivory,0,-.055,.23,.12,.19,.12,0,0,Math.PI/2);
  }else{
    const evil=kind==='enemy'||kind==='boss';p('ball',c,0,.66,-.08,.71,.65,.94);p('ball',evil?0x4c3b66:ink.ivory,0,.55,.15,.53,.36,.55);head=joint(b,0,.92,.34);const h=w.solid(head);h('rock',c,0,0,0,.63,.55,.55);h('ball',evil?0x4d354b:ink.ivory,0,-.09,.22,.37,.24,.36);
    for(const sg of [-1,1]){h('cone',evil?ink.gold:c,sg*.20,.26,-.04,.20,evil?.47:.31,.17,0,-sg*.18);h('gem',evil?0xff6d5f:0x29354c,sg*.145,.03,.23,.088,.076,.04,0,sg*.18,0,evil);leg(sg*.21,.47,.20,.33,c);leg(sg*.22,.47,-.39,.33,c)}
    const tail=joint(b,0,.72,-.47);w.solid(tail)('gem',c,.03,.14,-.22,.26,.41,.63,0,0,-.48);wings.push(tail);
    if(kind==='boss'){wing(-.23,.78,-.14,-1,c);wing(.23,.78,-.14,1,c);h('cone',ink.gold,0,.38,0,.30,.35,.30)}
  }
  const evo=n>0&&kind!=='human'&&kind!=='steward'?((n%4)+1):0;
  if(evo>0&&kind!=='enemy'&&kind!=='boss'){p('gem',ink.gold,.26,.88,-.16,.13+evo*.02,.24,.1,0,0,0,true)}
  g.scale.setScalar(size);return {body:g,limbs,wings,head,kind,id,seed:n*.74,baseY:0,alive:true,baseScale:size};
}
export const bodyFor=(p:Companion|Unit)=>('body' in p&&p.body?p.body:bodyTypes[(p.petId??1)-1]??'beast');
export function animateFigure(p:Pose,t:number,stride:number,reduced:boolean){const f=reduced?.10:1,phase=t*2.05+p.seed,w=t*8+p.seed;p.body.children[0].position.y=f*(Math.sin(phase)*.021+(p.kind==='spirit'||p.kind==='bird'?.13+Math.sin(phase)*.06:0)+Math.abs(Math.sin(w))*stride*.065);p.head.rotation.y=Math.sin(phase*.57)*.055*f;p.limbs.forEach((j,i)=>{j.rotation.x=f*(stride*Math.sin(w+(i===0||i===3?0:Math.PI))*.65+Math.sin(phase+i)*.032)});p.wings.forEach((a,i)=>{a.rotation.z=Math.sin(phase*(p.kind==='bird'?2:1))*.16*(i%2?1:-1)*f});}
