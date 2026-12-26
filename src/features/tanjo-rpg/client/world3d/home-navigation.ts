import * as T from 'three';

type Ground=(p:T.Vector3,x:number,z:number)=>T.Vector3|undefined;
type Cell={p:T.Vector3;links:number[]};
type NavTriangle={a:T.Vector3;b:T.Vector3;c:T.Vector3};
const grid=.21,offset=.07,radius=.38;
const padOffsets=[[0,0],[.026,0],[-.026,0],[0,.026],[0,-.026],[.026,.026],[-.026,-.026],[.026,-.026],[-.026,.026]] as const;
const groundKey=(x:number,z:number)=>x+':'+z;
const cellKey=(f:number,x:number,z:number)=>f+':'+x+':'+z;
const gridX=(x:number)=>Math.round((x+offset)/grid),gridZ=(z:number)=>Math.round(z/grid);
function walkSteps(from:T.Vector3,dx:number,dz:number,ground:Ground){
 const p=from.clone(),count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12));
 const x=dx/count,z=dz/count;
 for(let i=0;i<count;i++){
  const next=ground(p,p.x+x,p.z+z)??ground(p,p.x+x,p.z)??ground(p,p.x,p.z+z);
  if(next)p.copy(next);
 }
 return p;
}
export function makeHomeNavigation(nav:T.Mesh[],treads:T.Vector3[],bottom:T.Vector3,top:T.Vector3,stair:{tread_m:number;width_m:number}){
 const heights=new Map<string,number[]>(),triangles=new Map<string,NavTriangle[]>(),cells:Cell[]=[],ids=new Map<string,number>();
 const addCell=(id:string,p:T.Vector3)=>{
  let n=ids.get(id);
  if(n===undefined){n=cells.length;ids.set(id,n);cells.push({p,links:[]})}
  else cells[n].p=p;
  return n;
 };
 for(const mesh of nav){
  const f=Number(mesh.userData.floor),attr=mesh.geometry.getAttribute('position'),idx=mesh.geometry.index,count=idx?.count??attr.count;
  for(let i=0;i<count;i+=3){
   const a=new T.Vector3().fromBufferAttribute(attr,idx?.getX(i)??i),b=new T.Vector3().fromBufferAttribute(attr,idx?.getX(i+1)??i+1),c=new T.Vector3().fromBufferAttribute(attr,idx?.getX(i+2)??i+2);
   const p=a.clone().add(b).add(c).divideScalar(3).applyMatrix4(mesh.matrixWorld);
   const x=gridX(p.x),z=gridZ(p.z),key=groundKey(x,z),ys=heights.get(key)??[];
   if(!ys.some(y=>Math.abs(y-p.y+.02)<.003))ys.push(p.y-.02);
   heights.set(key,ys);
   a.applyMatrix4(mesh.matrixWorld);b.applyMatrix4(mesh.matrixWorld);c.applyMatrix4(mesh.matrixWorld);
   const center=a.clone().add(b).add(c).divideScalar(3),cx=gridX(center.x),cz=gridZ(center.z);
   addCell(cellKey(f,cx,cz),new T.Vector3(-offset+cx*grid,center.y-.02,cz*grid));
   // Conservative horizontal index: even the padded rays at cell edges test the original triangles.
   const tri={a,b,c},minX=gridX(Math.min(a.x,b.x,c.x)-1e-8),maxX=gridX(Math.max(a.x,b.x,c.x)+1e-8),minZ=gridZ(Math.min(a.z,b.z,c.z)-1e-8),maxZ=gridZ(Math.max(a.z,b.z,c.z)+1e-8);
   for(let x=minX;x<=maxX;x++)for(let z=minZ;z<=maxZ;z++){const key=groundKey(x,z),bin=triangles.get(key);if(bin)bin.push(tri);else triangles.set(key,[tri])}
  }
 }
 const join=(a:number|undefined,b:number|undefined)=>{if(a!==undefined&&b!==undefined){cells[a].links.push(b);cells[b].links.push(a)}};
 for(const [key,id] of ids){const [f,x,z]=key.split(':').map(Number);for(const next of [ids.get(cellKey(f,x+1,z)),ids.get(cellKey(f,x,z+1))])if(next!==undefined&&Math.abs(cells[id].p.y-cells[next].p.y)<.26)join(id,next)}
 function nearest(p:T.Vector3){
  let id=-1,score=Infinity;
  for(let i=0;i<cells.length;i++){const c=cells[i].p,dx=c.x-p.x,dz=c.z-p.z,dy=c.y-p.y,d=dx*dx+dz*dz+4*dy*dy;if(d<score){score=d;id=i}}
  return id;
 }
 const start=nearest(bottom),end=nearest(top);
 let last:number|undefined,first:number|undefined;
 for(const [i,p] of [bottom,...treads,top].entries()){const id=addCell('stairs'+i,p.clone());join(last,id);last=id;if(i===0)first=id}
 if(start>=0)join(start,first);if(end>=0)join(last,end);
 const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),hit=new T.Vector3();
 function ground(p:T.Vector3,x:number,z:number){
  let y=-Infinity;
  for(const height of heights.get(groundKey(gridX(x),gridZ(z)))??[])if(Math.abs(height-p.y)<=.30)y=Math.max(y,height);
  if(x>=.38&&x<=1.02&&Math.abs(z-5.15)<=.47&&Math.abs(p.y-3.66)<.29)y=Math.max(y,3.66);
  for(const c of treads)if(Math.abs(x-c.x)<=stair.tread_m/2+.016&&Math.abs(z-c.z)<=stair.width_m/2-radius+.03&&Math.abs(c.y-p.y)<.29)y=Math.max(y,c.y);
  if(y===-Infinity)for(const [ox,oz] of padOffsets){
   const sx=x+ox,sz=z+oz,bin=triangles.get(groundKey(gridX(sx),gridZ(sz)));if(!bin)continue;
   ray.origin.set(sx,p.y+.30,sz);
   for(const tri of bin){const h=ray.intersectTriangle(tri.a,tri.b,tri.c,false,hit);if(h&&ray.origin.distanceToSquared(h)<=.62*.62)y=Math.max(y,h.y-.02)}
   if(y!==-Infinity)break;
  }
  return y===-Infinity?undefined:new T.Vector3(x,y,z);
 }
 // BFS keeps the same graph, edge order and staircase paths, using scratch arrays in place of thousands of strings/maps.
 const prev=new Int32Array(cells.length),queue=new Int32Array(cells.length);
 function route(from:T.Vector3,to:T.Vector3){
  const start=nearest(from),end=nearest(to);if(start<0||end<0)return [];
  prev.fill(-2);prev[start]=-1;let tail=1;queue[0]=start;
  for(let i=0;i<tail&&queue[i]!==end;i++){const cell=queue[i];for(const next of cells[cell].links)if(prev[next]===-2){prev[next]=cell;queue[tail++]=next}}
  if(prev[end]===-2)return [];
  const points:T.Vector3[]=[];let cursor=end;while(cursor!==start){points.push(cells[cursor].p);cursor=prev[cursor]}points.reverse();points.push(to);
  const out:T.Vector3[]=[];let current=from,index=0;
  while(index<points.length){let next=index;for(let j=index+1;j<Math.min(points.length,index+8);j++){const target=points[j],step=walkSteps(current,target.x-current.x,target.z-current.z,ground);if(step.distanceTo(target)<.06)next=j;else break}out.push(points[next].clone());current=points[next];index=next+1}
  return out;
 }
 return {ground,route,move:(from:T.Vector3,dx:number,dz:number)=>walkSteps(from,dx,dz,ground)};
}