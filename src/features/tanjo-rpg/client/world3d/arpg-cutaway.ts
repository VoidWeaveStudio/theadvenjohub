import * as T from 'three';
const high=/^(STAINED_UPPER|BATCH_ArchitectureUpper|BATCH_DecorUpper|BATCH_FloorUpper|BATCH_LibraryUpper)/;
type Cut={node:T.Mesh;full:T.BufferGeometry;cut:T.BufferGeometry;upper:boolean};
export function homeArpgCutaway(group:T.Group){
 const upper:T.Object3D[]=[],front:T.Object3D[]=[],upperFront:T.Object3D[]=[],cuts:Cut[]=[];
 group.updateMatrixWorld(true);
 const p=new T.Vector3(), box=new T.Box3();
 group.traverse(n=>{
  if(!(n instanceof T.Mesh)||!n.visible)return;
  const upperWall=/^BATCH_ArchitectureUpper/.test(n.name),lowerFloor=/^BATCH_FloorLower/.test(n.name);
  if(high.test(n.name)){upper.push(n);if(/^STAINED_UPPER_EAST/.test(n.name))upperFront.push(n);if(!upperWall)return}
  if(n instanceof T.InstancedMesh){box.setFromObject(n);if(box.min.y>3.25)upper.push(n);return}
  if(/^(STAINED_LOWER_EAST|BATCH_DoorLeaf)/.test(n.name)){front.push(n);return}
  if(!/^BATCH_ArchitectureLower/.test(n.name)&&!upperWall&&!lowerFloor)return;
  const g=n.geometry,a=g.getAttribute('position'),ix=g.index; if(!a)return;
  let out:number[]=[]; const count=ix?ix.count:a.count;
  if(count%3)return;
  for(let i=0;i<count;i+=3){
   const ids=[0,1,2].map(k=>ix?ix.getX(i+k):i+k);
   let east=0,south=0,stair=0,maxY=-Infinity,minY=Infinity;
   for(const k of ids){p.fromBufferAttribute(a,k).applyMatrix4(n.matrixWorld);east+=p.x>7.33?1:0;south+=p.z>5.83?1:0;stair+=p.x>=-7.15&&p.x<=.65&&p.z>=4.28&&p.z<=6.12?1:0;maxY=Math.max(maxY,p.y);minY=Math.min(minY,p.y)}
   if(lowerFloor){if(minY>2.75&&stair<3)continue;}else if(upperWall){if(maxY>4.5&&(east>=2||south>=2))continue;if(minY>6.8)continue;}else{if(maxY>.85&&(east>=2||south>=2))continue;if(minY>3.3)continue;}
   out.push(...ids)
  }
  if(out.length===count||out.length<3)return;
  const cut=g.clone();cut.setIndex(out);cut.clearGroups();cut.computeBoundingBox();cut.computeBoundingSphere();
  cuts.push({node:n,full:g,cut,upper:upperWall});
 });
 let current:boolean|undefined;
 return {
  apply(lower:boolean){if(lower===current)return;current=lower;for(const n of upper)n.visible=!lower;for(const n of front)n.visible=!lower;for(const n of upperFront)n.visible=false;for(const c of cuts)c.node.geometry=(c.upper?!lower:lower)?c.cut:c.full;},
  dispose(){for(const c of cuts){c.node.geometry=c.full;c.cut.dispose()}}
 }
}
