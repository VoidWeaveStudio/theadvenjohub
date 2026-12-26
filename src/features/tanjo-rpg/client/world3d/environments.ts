import {ink,elementColor,essenceColor,seed,type Marker,type Put} from './shapes';
import {compass} from './spectacle';
import {cavern as oldCavern} from './sets';

const TAU=Math.PI*2;
const brass=0x9e805a,darkGold=0x705a46,stone=0x485163,lightStone=0x827d86,shade=0x353b4c,wood=0x775038,trim=0x47362f;
function slab(p:Put,x:number,y:number,z:number,w:number,h:number,d:number,c:number){p('box',c,x,y,z,w,h,d);p('box',darkGold,x,y+h*.5+.012,z,w+.025,.024,d+.025)}
function wallPillar(p:Put,x:number,z:number,y=0,size=1,height=6.4){
  p('box',shade,x,y+.13,z,.94*size,.26,.94*size);p('box',stone,x,y+.43,z,.76*size,.37,.76*size);
  p('trunk',stone,x,y+height*.5+.42,z,.58*size,height,.63*size);
  for(let i=1;i<6;i++){const a=i*TAU/6;p('cyl',0x595969,x+Math.cos(a)*size*.303,y+height*.5+.42,z+Math.sin(a)*size*.303,.097*size,height*.97,.097*size);}
  p('box',0x6d6874,x,y+height+.47,z,.76*size,.20,.76*size);p('box',brass,x,y+height+.60,z,.82*size,.08,.82*size);p('box',shade,x,y+height+.71,z,.95*size,.20,.95*size);
}
function brazier(p:Put,x:number,z:number,size=1,y=0,c=0xffb74d){
  p('box',0x4e4649,x,y+.1*size,z,.72*size,.2*size,.72*size);p('trunk',darkGold,x,y+.55*size,z,.28*size,.86*size,.28*size);
  p('taper',0x625849,x,y+1.02*size,z,.68*size,.32*size,.68*size,0,0,Math.PI);
  p('ring',brass,x,y+1.21*size,z,.72*size,.75,.72*size);
  for(let i=0;i<4;i++)p('gem',i===1?0xffe5b0:c,x+(seed(i+4)-.5)*.29*size,y+1.38*size+i*.06*size,z+(seed(i+8)-.5)*.22*size,.23*size,(.52+seed(i+4)*.33)*size,.24*size,0,(seed(i+12)-.5)*.52,0,true);
}
function conifer(p:Put,x:number,z:number,size:number,y:number,foliage=0x57745d){
  p('trunk',0x685344,x,y+.52*size,z,.19*size,size,.19*size);
  for(let i=0;i<4;i++)p('cone',i===3?0x89a07a:foliage,x,y+(1+i*.37)*size,z,(1.21-.22*i)*size,1.02*size,(1.14-.21*i)*size,i*.82)
}
function roofHouse(p:Put,x:number,z:number,s:number,y:number,roof=0x945b4e){
  p('box',0xb5a182,x,y+.47*s,z,1.35*s,.94*s,1.18*s);
  p('box',roof,x-.35*s,y+1.08*s,z,.92*s,.10*s,1.48*s,0,.55);p('box',roof,x+.35*s,y+1.08*s,z,.92*s,.10*s,1.48*s,0,-.55);
  for(const sx of [-.63,.63])p('box',0x5d5249,x+sx*s,y+.47*s,z,.07*s,.94*s,1.22*s);
  p('box',0x61513f,x,y+.31*s,z+.594*s,.33*s,.62*s,.03*s);p('box',0xf7d28a,x+.38*s,y+.52*s,z+.599*s,.19*s,.24*s,.03*s,0,0,0,true);
  p('box',0x817269,x+.45*s,y+1.12*s,z-.40*s,.16*s,.52*s,.15*s);p('box',0x564c4d,x+.45*s,y+1.39*s,z-.40*s,.22*s,.08*s,.21*s)
}
function path(p:Put,points:number[][],color:number,width:number,y:number){
  for(let j=1;j<points.length;j++){const [x,z]=points[j-1],[a,b]=points[j],d=Math.hypot(a-x,b-z);p('box',color,(x+a)/2,y,(z+b)/2,width,.035,d+.08,Math.atan2(a-x,b-z))}
}
export function skyArchitecture(p:Put,ruin:boolean,below:boolean,map:boolean){
  const y=2.20,c=ruin?0x93816e:map?0xa19166:0xbab096,route=map?0xbdaa79:0xa59c7e;
  path(p,[[-8.1,1.5],[-5.6,1.8],[-4.0,.3],[-1.7,.3],[.1,-.4],[2.8,-1.5],[5.6,-1.95],[8.3,-1.1]],route,.19,y+.02);
  path(p,[[0,-5.7],[-.25,-3.4],[-.25,-1.2],[.1,-.4],[.4,2.5],[1.1,4.7],[2.4,6.05]],route,.17,y+.025);
  const regions=[[-5.2,.6],[4.4,-1.35],[.9,4.9],[-1.0,-4.5]];for(let k=0;k<regions.length;k++){const [x,z]=regions[k];for(let i=0;i<7;i++){const a=i*2.39996,r=.5+seed(i+k*27)*1.13,xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r;roofHouse(p,xx,zz,.38+seed(k*31+i)*.32,y,ruin?0x66524e:[0x845a4a,0x656d64,0x786477,0x9e744d][k]);if(ruin&&i%2===0)brazier(p,xx,zz,.47,y,0xff7d4c)}}
  const citadelX=.7,citadelZ=-.18;
  for(let i=0;i<10;i++){const a=i*TAU/10,x=citadelX+Math.sin(a)*1.53,z=citadelZ+Math.cos(a)*1.53;p('box',c,x,y+.23,z,.23,.51,.26,a);if(i%2===0){p('cyl',0x9c9283,x,y+.52,z,.35,1.04,.35);p('cone',0x655a66,x,y+1.16,z,.50,.47,.50)}}
  p('box',0xb3a395,citadelX,y+.69,citadelZ,1.18,1.38,.98);p('box',0x827879,citadelX,y+1.41,citadelZ,1.33,.16,1.11);
  for(const a of [-.45,.45]){p('cyl',0xb2a799,citadelX+a,y+1.28,citadelZ-.2,.38,2.20,.38);p('cone',0x665d78,citadelX+a,y+2.58,citadelZ-.2,.49,.68,.49)}
  p('arch',brass,citadelX,y+.86,citadelZ+.52,.74,1.16,.11);
  const dx=-2.15,dz=-2.70;p('cyl',0x676263,dx,y+.035,dz,1.65,.18,1.62);p('cyl',0x252631,dx,y+.14,dz,1.18,.03,1.15);p('ring',darkGold,dx,y+.18,dz,1.52,1,1.52,0,0,0,true);
  for(let i=0;i<8;i++){const a=i*TAU/8;p('box',c,dx+Math.sin(a)*.74,y+.27,dz+Math.cos(a)*.74,.14,.34,.15,a)}
  for(let i=0;i<38;i++){const a=i*2.399,r=3+seed(i+7)*5.7,x=Math.cos(a)*r,z=Math.sin(a)*r*.77;if(regions.some(([xx,zz])=>Math.hypot(x-xx,z-zz)<1.6))continue;conifer(p,x,z,.23+seed(i+20)*.31,y-.035,ruin?0x685c57:map?0x706f50:0x53775e)}
  for(let i=0;i<8;i++){const a=1.9+i*.16,r=6.1+seed(i+97)*2.2,x=Math.cos(a)*r,z=Math.sin(a)*r*.89;const size=.67+seed(i+111)*1.17;p('rock',map?0x9f9279:0x8b8b88,x,y+size*.32,z,size*1.48,size*.98,size*1.15,i*.43);p('cone',0xd4cec0,x,y+size*.78,z,size*.50,size*.52,size*.45,0)}
  for(let i=0;i<7;i++){const x=(i%2?1:-1)*(21+(i%3)*4.6+seed(i+29)*2.1),z=-18+(i%4)*5.1,s=1.6+seed(i+13)*1.75,h=-1.65+seed(i+81)*3.45;
    p('cone',0x575361,x,h-s*.38,z,s*1.76,s*.95,s*1.61,0,0,Math.PI);p('cyl',ruin?0x6c655e:0x87977b,x,h+.09,z,s*1.79,.23*s,s*1.56);for(let j=0;j<3;j++)conifer(p,x+(seed(i+j*11)-.5)*s*.90,z+(seed(i*13+j)-.5)*s*.83,s*.15,h+.19)}
  compass(p,5.6,y+.03,4.0,1.72);
  if(below){for(let i=0;i<11;i++){const a=i*2.399,r=2.6+seed(i+77)*4.7;p('gem',0x899fc3,Math.cos(a)*r,-1.8-seed(i)*1.84,Math.sin(a)*r*.69,.30+seed(i+12),.8+seed(i+101)*1.1,.28+seed(i+13),i,.3,0,true)}}
  if(ruin){for(let i=0;i<16;i++){const a=i*2.39,r=2.4+seed(i+96)*4.1,x=Math.cos(a)*r,z=Math.sin(a)*r*.79;p('gem',0xf9824b,x,y+.55,z,.31,.82,.29,0,.3,0,true)}}
}
export function cathedral(p:Put,interactive:boolean,selected:Set<string>,quality:string):Marker[]{
  const targets:Marker[]=[];p('box',0x2e3443,0,-.42,-2.20,18.6,.82,18.9);p('box',0x495065,0,.01,-2.20,18.2,.12,18.5);
  for(let x=-8;x<=8;x++)for(let z=-10;z<=6;z++)if((x*x+z*z)>19){p('box',(x+z)%2?[0x4a505b,0x4c525e,0x505561,0x535763][Math.floor(seed(x*13+z)*4)]:[0x484b56,0x4e505b,0x515460,0x565963][Math.floor(seed(x*15+z)*4)],x,.085,z,.965,.035,.962)}
  for(const sign of [-1,1])for(let i=0;i<5;i++){const z=-8.3+i*2.69,x=sign*6.1;wallPillar(p,x,z,0,1.22,6.10);p('arch',stone,x,5.36,z+1.28,2.77,3.13,.39,Math.PI/2);p('box',0x494555,x,7.08,z,1.15,.25,2.85)}
  p('box',shade,0,4.55,-10.35,16.2,9.15,.42);
  for(const x of [-5.1,0,5.1]){p('box',0x252c40,x,3.85,-10.06,2.82,6.70,.30);p('box',0x31495c,x,3.94,-9.88,2.68,5.11,.13);
    p('arch',brass,x,6.19,-9.79,2.95,3.48,.17);p('arch',0x74808a,x,6.30,-9.82,3.34,3.70,.18);p('box',brass,x,3.54,-9.76,.11,5.34,.14);p('box',brass,x,3.57,-9.75,2.72,.10,.14);
    for(let j=0;j<4;j++){p('gem',[0x79739e,0x76a2b2,0x9996b8,0xd19f82][j],x+(j%2-.5)*1.18,2.4+Math.floor(j/2)*2.05,-9.70,.47,1.28,.04,0,0,0,true)}
    p('arch',stone,x,6.61,-9.93,3.48,3.78,.36)}
  for(let i=0;i<3;i++){p('box',0x605d6b,0,.09+i*.14,-6.78-i*.31,6.0-i*.31,.24,.68);p('box',brass,0,.23+i*.14,-6.47-i*.30,5.95-i*.31,.035,.04)}
  p('box',0x595968,0,.73,-8.1,3.57,.89,1.35);slab(p,0,1.24,-8.1,3.85,.26,1.50,0x726b73);p('gem',0x94bcb6,0,1.73,-8.09,.83,.84,.58,0,0,0,true);
  for(let j=0;j<4;j++){p('cyl',[0x464858,0x595664,0x605861,0x6c5d6b][j],0,.09+j*.067,0,6.75-j*.49,.18,6.75-j*.49);p('ring',j%2?brass:0x8ad1c1,0,.184+j*.068,0,6.68-j*.49,1,6.68-j*.49,0,0,0,true)}
  p('ring',0xd4b67a,0,.415,0,1.62,1,1.62,0,0,0,true);compass(p,0,.39,0,4.48);
  for(let j=0;j<16;j++){const a=j*TAU/16;p('gem',j%2?0x8eb4c0:0xc1a785,Math.sin(a)*2.11,.41,Math.cos(a)*2.11,.12,.028,.26,a,0,0,true)}
  for(const x of [-4.80,4.80])for(const z of [-4.94,.2,3.40])brazier(p,x,z,1.12);
  for(let j=0;j<8;j++){const x=j%2?-4.3:4.3,z=-7.1+Math.floor(j/2)*1.9;p('box',0x403c48,x,2.78,z,.065,.92,.47);p('gem',brass,x-(x>0?.04:-.04),2.78,z,.055,.31,.24,0,0,0,true)}
  if(quality!=='low'){for(let j=0;j<12;j++){const x=j%2?-7.45:7.45,z=-8.3+Math.floor(j/2)*2.59;p('arch',0x414452,x,4.8,z,3.0,2.94,.23,Math.PI/2);p('gem',0x657082,x,4.40,z,.14,.67,.41,0,0,0,true)}}
  if(interactive)for(const [j,data] of [[0,elementColor],[1,essenceColor]] as const){const all=Object.entries(data);all.forEach(([id,c],i)=>{const a=j===0?-1.24+i*2.48/(all.length-1):Math.PI-1.17+i*2.34/(all.length-1),r=3.4,x=Math.sin(a)*r,z=Math.cos(a)*r*.90,active=selected.has(id);
    p('box',shade,x,.15,z,.77,.29,.77);p('taper',0x625a6a,x,.40,z,.58,.48,.58);p('ring',active?0xfff8cb:c,x,.67,z,.69,1,.69,0,0,0,true);p(j===0?'gem':'round',c,x,.87+(active?.21:0),z,.31,active?.78:.40,.31,.28*i,0,0,true);if(active){p('ring',ink.ivory,x,.73,z,.84,1,.84,0,0,0,true);p('gem',c,x,.39,z+.34,.15,.22,.046,0,0,0,true)}targets.push({id,x,z,r:.55})})}
  return targets;
}
function rug(p:Put,x:number,z:number,w:number,d:number){
  p('box',0x654657,x,.035,z,w,.055,d);p('box',0xaa866f,x,.070,z,w-.13,.022,d-.13);p('box',0x76536c,x,.082,z,w-.25,.012,d-.25);
  for(let i=0;i<8;i++){const xx=x-w*.41+(i%4)*w*.273,zz=z+d*(i<4?-.36:.36);p('gem',0xbc9173,xx,.092,zz,w*.15,.009,d*.10,Math.PI/4)}
  p('gem',0xaa866f,x,.093,z,w*.39,.009,d*.36,Math.PI/4);p('gem',0x654657,x,.098,z,w*.23,.009,d*.22,Math.PI/4)
}
function bookcase(p:Put,x:number,z:number,w:number,y:number,h:number){
  p('box',trim,x,y+h*.5,z,w,h,.40);for(let j=0;j<4;j++){const yy=y+.22+j*(h-.30)/4;p('box',wood,x,yy,z+.04,w,.085,.56);for(let i=0;i<7;i++){const bx=x-w*.39+i*w*.12,hei=.22+seed(i+j*21)*.24,col=[0x86605e,0x527672,0xb5a279,0x797087,0x506483][(i+j)%5];p('box',col,bx,yy+.052+hei*.5,z+.22,.11+w*.035,hei,.24,0,(seed(i+j*41)-.5)*.09);p('box',brass,bx,yy+.02+hei*.72,z+.348,.10+w*.034,.025,.008)}}p('box',wood,x,y+h+.04,z,w+.13,.17,.64)
}
function greenery(p:Put,x:number,z:number,size:number,y=0){p('taper',0x75564e,x,y+.21*size,z,.43*size,.42*size,.43*size,0,0,Math.PI);p('ring',brass,x,y+.42*size,z,.43*size,1,.43*size);
  for(let i=0;i<6;i++){const a=i*2.39;p('gem',i%2?0x78926b:0x496d5b,x+Math.cos(a)*.12*size,y+(.64+seed(i)*.30)*size,z+Math.sin(a)*.12*size,.24*size,.48*size,.15*size,a,.38*(i%2?-1:1),0)}}
function lantern(p:Put,x:number,z:number,y:number,s=1){p('cyl',darkGold,x,y+.09*s,z,.36*s,.15*s,.36*s);p('round',0xffd694,x,y+.29*s,z,.34*s,.38*s,.34*s,0,0,0,true);for(let i=0;i<4;i++){p('cyl',brass,x+Math.cos(i*TAU/4)*.15*s,y+.29*s,z+Math.sin(i*TAU/4)*.15*s,.022*s,.39*s,.022*s)}p('cone',darkGold,x,y+.53*s,z,.43*s,.18*s,.43*s)}
export function manor(p:Put):Marker[]{
  const wall=0xb4a08e;p('box',trim,0,-.29,0,15.2,.48,13.0);
  for(let j=0;j<26;j++)for(let i=0;i<6;i++){const x=-6.28+i*2.53+(j%2?.13:-.13),z=-6.22+j*.49;p('box',[0x987354,0x8f6c50,0xa17c5d,0xa78464][(i+j*3)%4],x,-.045,z,2.53,.105,.474)}
  p('box',wall,0,2.18,-6.45,15.3,4.36,.38);p('box',0x8b8077,-7.59,1.7,-2.91,.31,3.47,6.87);p('box',0x8e8279,7.59,1.7,-2.91,.31,3.47,6.84);
  for(const x of [-7.40,-4.91,-2.6,.05,2.60,4.9,7.4]){p('box',trim,x,2.18,-6.19,.19,4.36,.23);p('box',wood,x,2.18,-6.03,.085,4.20,.085)}
  p('box',trim,0,.17,-6.18,15.2,.31,.21);p('box',trim,0,4.20,-6.16,15.2,.26,.30);
  for(const side of [-7.53,7.53]){p('box',trim,side,.19,0,.25,.35,12.66);p('box',wood,side,.43,3.25,.22,.10,6.0)}
  rug(p,0,.04,.30+5,4.0);rug(p,-4.5,2.1,2.35,2.45);rug(p,4.9,2.56,2.7,2.5);
  const sx=-4.70,sz=-3.75;p('box',trim,sx,.24,sz,3.01,.48,1.46);p('box',0x34565b,sx,.55,sz,2.91,.31,1.36);p('box',0x426e6e,sx,1.06,sz-.54,2.97,1.02,.43);
  for(const x of [sx-1.28,sx+1.28]){p('box',0x426c69,x,.77,sz,.36,.64,1.38);p('round',0x547c76,x,1.04,sz,.39,.31,1.40)}
  for(let i=0;i<3;i++)p('round',i===1?0x8c6771:0xb69673,sx-.78+i*.79,.76,sz-.25,.74,.24,.88,0,.11*(i-1));for(let i=0;i<3;i++)p('round',[0xb99465,0x8e777b,0x668d85][i],sx-1.02+i*.92,1.06,sz-.19,.64,.62,.29,0,.2*(1-i));
  const hx=0,hz=-5.48;p('box',0x645b61,hx,1.43,hz,3.02,2.84,1.28);p('box',0x282931,hx,.80,hz+.64,1.91,1.53,.10);p('arch',0x8a7770,hx,1.50,hz+.72,2.20,1.38,.23);p('box',0x8c7d74,hx,2.29,hz+.24,3.35,.19,1.57);p('box',0x6d6262,hx,3.31,hz,2.16,1.87,.84);
  for(let i=0;i<5;i++)p('box',0x8c7569,hx,2.51+i*.29,hz+.45,2.12,.046,.06);
  p('box',0x827064,hx,.13,hz+.85,2.96,.21,1.15);for(let j=0;j<5;j++){p('trunk',wood,hx-.65+j*.32,.37,hz+.55,.17,.67,.19,.18,Math.PI/2);p('gem',j%2?0xffd493:0xff9455,hx-.59+j*.29,.77+seed(j)*.14,hz+.66,.27,.70+seed(j+42)*.35,.24,0,.23*(j-2),0,true)}lantern(p,1, -5.13,2.41,.68);greenery(p,-1.1,-5.1,.62,2.41);
  p('box',0x5f5047,4.47,2.49,-6.16,3.53,2.65,.17);p('box',0x7fadc2,4.47,2.49,-6.04,3.32,2.43,.06,0,0,0,true);p('box',0xa8c2c5,4.47,1.58,-5.996,3.27,.55,.025,0,0,0,true);
  for(let i=0;i<3;i++)p('box',wood,4.47+(i-1)*1.06,2.49,-5.94,.12,2.43,.11);
  p('box',wood,4.47,2.53,-5.94,3.32,.10,.11);p('box',trim,4.47,1.12,-5.90,3.73,.16,.45);p('cyl',darkGold,4.47,3.92,-5.79,.065,3.89,.065,0,Math.PI/2);
  for(const sign of [-1,1])for(let i=0;i<5;i++)p('round',i%2?0x526f77:0x64848c,4.47+sign*(1.39+i*.135),2.47,-5.85,.27,2.72,.19);
  bookcase(p,-6.93,-5.56,1.35,.13,2.90);bookcase(p,-2.64,-5.89,1.26,.13,2.92);
  const bx=5.18,bz=2.48;p('cyl',wood,bx,.15,bz,2.08,.29,1.6);p('round',0x98738a,bx,.39,bz,1.91,.50,1.48);p('round',0xbc98a0,bx,.54,bz,1.60,.23,1.17);
  const tx=-4.51,tz=1.58;for(const dx of [-.82,.82])for(const dz of [-.55,.55])p('box',trim,tx+dx,.42,tz+dz,.19,.84,.19);p('box',wood,tx,.88,tz,2.12,.17,1.43);slab(p,tx,.975,tz,2.0,.045,1.29,0x9d764f);p('cyl',0x9ea392,tx-.52,1.16,tz-.22,.29,.30,.29);p('box',0x7b5969,tx+.31,1.04,tz,.52,.09,.40,0,.0);p('box',0xd5be96,tx+.31,1.08,tz,.46,.024,.36);lantern(p,tx+.67,tz-.42,1.06,.63);
  for(const dx of [-1.25,1.25]){p('box',trim,tx+dx,.37,tz,.64,.12,.61);for(const x of [-.25,.25])for(const z of [-.22,.22])p('box',trim,tx+dx+x,.16,tz+z,.085,.32,.085);p('box',wood,tx+dx,.82,tz-.24,.65,.68,.10)}
  const wx=-5.6,wz=4.25;p('box',wood,wx,.76,wz,2.29,.19,.91);p('box',trim,wx,.39,wz,2.12,.72,.60);p('box',0x685d63,wx-.45,.94,wz,.58,.26,.44);p('gem',0x83aeba,wx-.16,1.17,wz,.24,.32,.20,0,.2,0,true);p('box',brass,wx+.59,.93,wz,.51,.07,.34);
  greenery(p,6.12,-3.91,1.24);greenery(p,5.28,-2.67,.98);greenery(p,6.39,-1.95,.72);greenery(p,-6.8,-2.76,.91);
  for(const x of [-5.90,5.90]){p('box',trim,x,2.85,-6.00,.18,.12,.42);lantern(p,x,-5.72,2.57,.66)}
  return [{id:'sofa',x:sx,z:sz,r:1.37},{id:'hearth',x:hx,z:hz+.75,r:1.40},{id:'window',x:4.47,z:-5.86,r:1.10},{id:'bed',x:bx,z:bz,r:1.14},{id:'books',x:-2.5,z:-5.57,r:.92},{id:'table',x:tx,z:tz,r:1.2},{id:'garden',x:5.64,z:-2.58,r:.94},{id:'workbench',x:wx,z:wz,r:1.03}];
}
export function lavishCavern(p:Put,theme:string,wave:number,quality:string){oldCavern(p,theme,wave);
  const stone=theme==='forest'?0x607363:theme==='storm'?0x526a7b:theme==='abyss'?0x51445c:0x6c6177,accent=theme==='forest'?0x87cfad:theme==='storm'?0x8bcbef:theme==='abyss'?0xc78ea8:0xd8a6ce;
  for(let i=0;i<7;i++)for(let j=0;j<4;j++){const x=(i-3)*2.5,z=-3.9+j*2.06;p('box',stone,x,.018,z,1.73,.045,1.45,seed(i*7+j)*.13);if(quality!=='low')p('box',0x9a9d91,x,.048,z-.61,.48,.015,.037);}
  for(const x of [-7.6,7.6])for(let j=0;j<3;j++){const z=-3.9+j*3.8;wallPillar(p,x,z,0,.60,3.10);p('gem',accent,x+(x>0?-.45:.45),1.80,z,.26,.66,.19,0,0,0,true);}
  if(wave>=3){p('ring',accent,2.1,.073,0,3.1,1,3.1,0,0,0,true);p('ring',accent,2.1,.071,0,2.60,1,2.60,0,0,0,true);for(let i=0;i<8;i++){const a=i*TAU/8;p('gem',accent,2.1+Math.cos(a)*1.34,.082,Math.sin(a)*1.34,.09,.013,.19,a,0,0,true)}}
}
