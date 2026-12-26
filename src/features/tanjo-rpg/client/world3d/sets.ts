import { elementColor,essenceColor,ink,seed,type Marker,type Put,type SceneName } from './shapes';
const TAU=Math.PI*2;
function tree(p:Put,x:number,z:number,s=1, y=0,hue=0x577d70){
  p('taper',0x785c50,x,y+.65*s,z,.24*s,1.3*s,.24*s);
  for(let j=0;j<3;j++)p('cone',j===1?0x6a9c83:hue,x,y+(1.18+j*.51)*s,z,(1.3-j*.25)*s,(1.33-j*.15)*s,(1.3-j*.25)*s,j*.24);
}
function crystal(p:Put,x:number,z:number,s:number,c:number,y=0){
  for(let i=0;i<3;i++){const x1=x+(i-1)*s*.17,h=s*(i===1?1:.54);p('gem',c,x1,y+h*.64,z-i*.04,.34*s,h,.31*s,.3*i,-(i-1)*.21);p('gem',ink.ivory,x1+.03*s,y+h*.9,z-i*.04+.04,.085*s,.16*s,.084*s,0,0,0,true)}
}
function lamp(p:Put,x:number,z:number,y=0,s=1){p('cyl',0x786353,x,y+.66*s,z,.10*s,1.32*s,.10*s);p('box',0xfad6a0,x,y+1.32*s,z,.28*s,.35*s,.28*s,0,0,0,true);p('cone',0x4b5368,x,y+1.56*s,z,.47*s,.25*s,.47*s)}
function roof(p:Put,x:number,z:number,s:number,c:number,y=0){
  p('box',0xc6a789,x,y+.68*s,z,1.62*s,1.36*s,1.35*s);
  p('box',0x7d686a,x-.8*s,y+.68*s,z,.07*s,1.35*s,1.4*s);p('box',0x7d686a,x+.8*s,y+.68*s,z,.07*s,1.35*s,1.4*s);
  p('box',c,x-.44*s,y+1.62*s,z,1.13*s,.13*s,1.7*s,0,.57);p('box',c,x+.44*s,y+1.62*s,z,1.13*s,.13*s,1.7*s,0,-.57);
  p('box',0x6a524b,x,y+.37*s,z+.69*s,.42*s,.74*s,.07*s);p('box',0xffdd9a,x+.45*s,y+.81*s,z+.706*s,.31*s,.31*s,.04*s,0,0,0,true);
  p('box',0x766d70,x+.48*s,y+1.73*s,z-.33*s,.21*s,.85*s,.23*s);
}
function pillar(p:Put,x:number,z:number,h:number,c=0x8492a4,y=0){
  p('box',0x4c5067,x,y+.12,z,.79,.24,.79);
  p('taper',c,x,y+h/2+.17,z,.56,h,.56);p('box',ink.gold,x,y+h+.16,z,.65,.10,.65);p('box',0xac9d98,x,y+h+.31,z,.78,.21,.78);
}
function island(p:Put,x:number,z:number,s:number,y:number,col:number,detail:boolean){
  p('cone',0x595775,x,y-s*.25,z,s*1.92,s*.7,s*1.72,.21,0,Math.PI);
  p('cyl',0x738080,x,y+s*.05,z,s*1.99,s*.23,s*1.77,.13);
  p('cyl',col,x,y+s*.17,z,s*1.96,.16*s,s*1.73,.13);
  if(!detail)return;
  for(let i=0;i<15;i++){const a=i*2.3999,r=(.12+.60*seed(i+11))*s,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r*.8;
    if(i%4===0)roof(p,px,pz,s*.073,i%2?0x566479:0xb15b61,y+s*.25);else tree(p,px,pz,s*(.062+.03*seed(i+51)),y+s*.25);
  }
}
export function skyIsles(p:Put,ruin=false,below=false){
  island(p,0,0,8.8,0,ruin?0x66595e:0x719780,true);
  for(let i=0;i<9;i++){const a=i*2.399,s=1.5+seed(i+46)*2.5,x=Math.cos(a)*(12+seed(i+2)*14),z=Math.sin(a)*(12+seed(i+9)*12);island(p,x,z,s,-1.3+seed(i+71)*4,ruin?0x63596a:0x668c85,i%2===0)}
  p('cyl',0x4f536f,-1,2.34,-.4,3.6,.20,3.1);p('cyl',0x25263e,-1,2.46,-.4,2.5,.08,2.25);
  for(let i=0;i<8;i++){const a=i*TAU/8,x=-1+Math.cos(a)*1.5,z=-.4+Math.sin(a)*1.32;pillar(p,x,z,.66,0xaaa19b,2.23)}
  for(let i=0;i<32;i++){const a=i*2.3999,dist=8+seed(i+60)*32;const x=Math.cos(a)*dist,z=Math.sin(a)*dist,y=-1.8-seed(i+33)*3.3;p('ball',ruin?0x55516e:0xadc2cf,x,y,z,2+seed(i+12)*7,.56+seed(i+82),2+seed(i+1)*3)}
  for(let i=0;i<5;i++){const y=-2.9-seed(i+3)*2,pz=(i-2)*1.05;crystal(p,(i-2)*1.43,pz,1.3,below?0x85d3ff:0xc3cbf4,y)}
  if(ruin){for(let i=0;i<19;i++){const a=i*2.39,r=1.5+seed(i+89)*4.7,x=Math.cos(a)*r,z=Math.sin(a)*r*.83;for(let j=0;j<3;j++)p('gem',j%2?0xffcc78:0xfb7359,x+j*.08,2.62+j*.35,z,.45-j*.09,1.12-j*.20,.39-j*.07,0,.14*j,0,true);for(let j=0;j<4;j++)p('rock',0x534853,x+j*.22,3.7+j*.5,z,.6+j*.28,.7+j*.2,.6+j*.28)}}
}
export function temple(p:Put,interactive:boolean,selected:Set<string>):Marker[]{
  const targets:Marker[]=[];p('cyl',0x454a65,0,-.34,0,16,.64,14);p('cyl',0x9f8e8b,0,-.03,0,15.7,.16,13.75);
  for(let i=0;i<18;i++){const a=i*TAU/18;const x=Math.sin(a)*7,z=Math.cos(a)*6.0;
    if(z<3.3){pillar(p,x,z,3.45,0xb9a7a5);p('box',0x625e77,x,3.75,z,1.06,.33,1.05);if(i%2===0){p('gem',0xa9f1de,x,4.20,z,.45,.79,.45,.21,0,0,true)}}
  }
  for(let i=0;i<4;i++){p('cyl',i%2?0x827988:0x635f79,0,.07+i*.072,0,6.5-i*.50,.16,6.5-i*.50);p('ring',i%2?ink.gold:ink.aqua,0,.17+i*.074,0,6.35-i*.5,1,6.35-i*.5,0,0,0,true)}
  p('ring',ink.gold,0,.41,0,1.5,1,1.5,0,0,0,true);
  for(let i=0;i<12;i++){const a=i*TAU/12,r=2.1;p('box',i%2?ink.aqua:ink.ivory,Math.sin(a)*r,.346,Math.cos(a)*r,.07,.03,.3,a,0,0,true)}
  for(let i=0;i<3;i++){p('box',0xaaa1a2,0,.11+i*.13,-5.62-i*.18,5.8,.25,.48);p('box',0x67617e,-4.35+4.35*i,2.5,-5.45,.92,3.3,.11);p('gem',ink.gold,-4.35+4.35*i,2.5,-5.35,.38,.70,.10)}
  for(const x of [-5.1,5.1]){for(const z of [-3.4,2.3]){p('taper',0x786578,x,.54,z,.73,1.15,.73);p('cyl',ink.gold,x,1.12,z,.8,.12,.8);p('gem',0xffbc85,x,1.53,z,.43,.91,.43,0,0,0,true)}}
  if(interactive){for(const [j,data] of [[0,elementColor],[1,essenceColor]] as const){const all=Object.entries(data);all.forEach(([id,c],i)=>{
    const a=j===0?-1.24+i*2.48/(all.length-1):Math.PI-1.17+i*2.34/(all.length-1),r=3.4,x=Math.sin(a)*r,z=Math.cos(a)*r*.90;const active=selected.has(id);
    p('taper',0x534d67,x,.28,z,.66,.45,.66);p('ring',active?0xffffc2:c,x,.53,z,.68,1,.68,0,0,0,true);p(j===0?'gem':'ball',c,x,.74+(active?.23:0),z,.30,active?.81:.44,.30,.28*i,0,0,true);
    if(active)p('ring',ink.ivory,x,.62,z,.86,1,.86,0,0,0,true);targets.push({id,x,z,r:.57})})}}
  return targets;
}
export function home(p:Put):Marker[]{
  for(let j=0;j<17;j++){p('box',j%3?0x986e56:0xa47a60,0,-.08,-4.33+j*.54,10.7,.16,.525)}
  p('box',0xc8a585,0,1.8,-4.7,10.8,3.62,.27);p('box',0xa38b85,-5.42,1.45,-.65,.22,2.94,8.3);p('box',0xbe9d82,5.42,.23,-.65,.22,.48,8.3);
  for(const x of [-5,-2.75,1.8,5])p('box',0x725343,x,1.8,-4.43,.20,3.62,.22);
  p('box',0x765d51,0,3.48,-4.41,10.72,.22,.25);p('box',0x70536d,0,.04,.14,3.9,.054,3.2);p('box',0xb1917b,0,.073,.14,3.7,.025,3.0);p('box',0x897095,0,.09,.14,3.55,.025,2.85);
  p('box',0x684b45,-3.5,.32,-2.3,2.54,.49,1.24);p('box',0x497d80,-3.5,.58,-2.25,2.37,.29,1.12);p('box',0x54898a,-3.5,.88,-2.83,2.52,.85,.24);
  for(const x of [-4.67,-2.34])p('box',0x608c8a,x,.66,-2.28,.28,.43,1.2);
  p('box',0xd6b177,-4.1,.85,-2.48,.49,.46,.20,0,.22);p('box',0xc48b8c,-3.43,.86,-2.50,.52,.46,.19,0,-.12);
  p('box',0x706778,.10,1.14,-4.03,2.43,2.30,.92);p('box',0x343140,.10,.70,-3.52,1.41,1.31,.15);p('box',0x927c72,.10,1.83,-3.43,2.73,.18,.46);
  for(let j=0;j<6;j++)p('gem',j%2?0xffd493:0xff975f,-.37+j*.19,.55+seed(j+6)*.16,-3.39,.24,.46+seed(j+42)*.38,.21,0,.16*j,0,true);
  p('cyl',0x74594d,3.3,.15,1.7,1.82,.29,1.45);p('ball',0xb09bad,3.3,.33,1.7,1.59,.35,1.28);
  p('box',0x6a594f,3.43,1.95,-4.46,2.61,1.9,.13);p('box',0x9cd7db,3.43,1.95,-4.36,2.38,1.66,.06,0,0,0,true);
  p('box',0x846c56,3.43,1.95,-4.27,.12,1.72,.11);p('box',0x846c56,3.43,1.95,-4.27,2.45,.12,.11);
  for(const x of [2.03,4.81])p('box',0x6c8e94,x,1.95,-4.24,.36,2.06,.21);
  p('box',0x8f694b,-4.5,.52,.53,1.41,.16,.93);for(const x of [-5,-4])p('box',0x68554b,x,.24,.53,.13,.49,.71);p('cyl',0x91a9a2,-4.5,.79,.53,.4,.36,.4);crystal(p,-4.5,.53,.47,0x9be5c8,.95);
  return [{id:'sofa',x:-3.42,z:-2.15,r:1.35},{id:'hearth',x:.1,z:-3.42,r:1.35},{id:'window',x:3.43,z:-4.16,r:1.2},{id:'bed',x:3.3,z:1.7,r:1.05}];
}
export function overworldCollides(x:number,z:number){return [[-3.6,2.4,1.0,.86],[-5.3,-1,1.05,.89],[3.8,2.2,1.1,.93],[4.6,-2,1.62,1.37],[4.6,.20,.38,.32]].some(([cx,cz,rx,rz])=>Math.abs(x-cx)<rx&&Math.abs(z-cz)<rz)}
export function overworld(p:Put):Marker[]{
  const nodes:Marker[]=[{id:'home',x:-3.6,z:2.4,r:1.28},{id:'market',x:-5.3,z:-1,r:1.36},{id:'merchant',x:3.8,z:2.2,r:1.2},{id:'townhall',x:4.6,z:.20,r:1.35},{id:'dungeon',x:0,z:-4.8,r:1.28}];
  island(p,0,0,13,-3.15,0x8fac85,false);p('box',0xbdb191,0,.085,-.35,1.7,.08,11);p('box',0xbdb191,0,.095,.72,13.8,.08,1.5);
  nodes.slice(0,3).forEach(({x,z},i)=>{roof(p,x,z,1+i*.07,[0xa75e63,0x6d778d,0x849b72][i],.11);lamp(p,x+1.16,z+.60,.1,.8)});
  const hx=4.6,hz=-2.0;roof(p,hx,hz,1.7,0x635c83,.12);p('box',0xc5b38f,hx,.18,hz+.91,2.85,.26,.75);p('box',0xb7a590,hx,.09,hz+1.40,2.85,.14,.26);for(const x of [hx-1.26,hx+1.26]){pillar(p,x,hz+.85,1.90,0xa3a0a9,.12);lamp(p,x,hz+1.44,.08,.68)};
  const nx=4.6,nz=.20;p('taper',0x3d5673,nx,.72,nz,.58,1.21,.51,0,0,Math.PI);p('round',0xd2b18b,nx,1.48,nz,.39,.44,.39);p('round',0xb2bec7,nx,1.68,nz,.43,.24,.41);p('box',0xb3a274,nx,1.11,nz+.24,.32,.10,.055);for(const dx of [-.22,.22])p('cyl',0x48546c,nx+dx,.97,nz,.16,.72,.18,0,0,dx*1.3);p('gem',0xffdd90,nx,2.14,nz,.27,.43,.23,0,0,0,true);p('ring',0xe2b873,nx,.06,nz,1.08,1,1.08,0,0,0,true);
  pillar(p,-1.0,-4.93,2.70);pillar(p,1,-4.93,2.70);p('box',0x8e899e,0,3.05,-4.93,2.78,.35,.74);p('box',0x41364f,0,1.32,-4.99,1.66,2.6,.16);p('ring',ink.aqua,0,1.49,-4.82,1.57,1,2.34,0,0,Math.PI/2,true);
  Object.values(elementColor).slice(0,5).forEach((c,i)=>{const a=(i/5)*TAU+.20,x=Math.sin(a)*8.6,z=Math.cos(a)*7.0;p('cyl',0x736a84,x,.16,z,2,.40,1.8);p('ring',c,x,1.03,z,1.29,1,1.96,0,0,Math.PI/2,true);crystal(p,x-.75,z,.83,c,.16);nodes.push({id:'p'+(i+1),x,z,r:1.1})});
  for(let i=0;i<34;i++){const a=i*2.39,x=Math.sin(a)*(9.4+seed(i)*2),z=Math.cos(a)*(7.9+seed(i+32)*1.3);tree(p,x,z,.64+seed(i+4)*.75,.12)}
  for(let j=0;j<6;j++){const x=Math.sin(j*2.39)*(16+j),z=Math.cos(j*2.39)*(17+j);island(p,x,z,1.3+j*.25,-1.9+j*.53,0x779282,true)}return nodes;
}
const palette:Record<string,number[]>={forest:[0x526c62,0x799a7a,0x9de6a2],crypt:[0x655668,0x8a7780,0xf4ae7f],crystal:[0x535e7e,0x76779b,0xb0a4ff],storm:[0x4c667a,0x7d98a9,0x90e2ff],abyss:[0x514860,0x73637c,0xdd8ace]};
export function cavern(p:Put,theme:string,wave:number){
  const [floor,wall,accent]=palette[theme]??palette.crystal;
  p('box',floor,0,-.38,0,18,.74,19);
  for(let i=0;i<12;i++)for(let j=0;j<6;j++){const x=-8.4+i*1.52,z=-6.7+j*2.65;if(seed(i*12+j+44)<.74)p('box',wall,x,.015,z,.61+seed(i*10+j)*.61,.033,.49+seed(j*7+i)*.6,i+.12*j)}
  for(let i=0;i<20;i++){const x=-12+i*1.3,z=-5.2-seed(i+10)*1.4,h=2.3+seed(i+33)*3.8;
    p('rock',wall,x,h*.24,z,1.9,h,2.0,i*.48);if(i%2===1)crystal(p,x,z+.56,.75+seed(i+61),accent,.08);
    if(theme==='forest')tree(p,x,z-.55,.83+seed(i+47)*.76)}
  const bx=wave>=3?1.3:3.4;for(const x of [bx-1.5,bx+1.5])pillar(p,x,-5.04,3.25,wall);p('box',wall,bx,3.49,-5.04,3.8,.42,.95);p('box',0x292a3e,bx,1.60,-5.19,2.65,3.20,.20);p('ring',accent,bx,1.74,-5.02,2.22,1,2.72,0,0,Math.PI/2,true);
  for(const x of [-7.4,7.4]){crystal(p,x,2.8,1.48,accent);crystal(p,x,1.97,.74,accent)}
  if(wave>=3){for(let i=0;i<9;i++){const a=i*TAU/9;p('gem',accent,2.8+Math.sin(a)*1.43,.05,Math.cos(a)*1.26,.18,.09,.15,i,0,0,true)}}
}
export function background(scene:SceneName,theme?:string):[string,string,number]{
  if(scene==='home')return ['#665971','#deb393',0xb5978c];
  if(scene==='aftermath')return ['#312c45','#ce7a6a',0x996c74];
  if(scene==='below'||scene==='dungeon'||scene==='battle')return ['#191e39','#605775',theme==='forest'?0x707f74:0x685e7c];
  if(scene==='ritual'||scene==='temple'||scene==='summoners')return ['#2a3359','#cfb2a8',0x9d94a9];
  return ['#5067a9','#f3d2b2',0xc2c1c6];
}

export function deepShaft(p:Put){
  for(let level=0;level<10;level++){const yy=1.8-level*1.75,r=5.0+.2*Math.sin(level*1.3);
    for(let j=0;j<19;j++){const a=j*Math.PI*2/19,x=Math.cos(a)*r,z=Math.sin(a)*r;
      p('box',j%3===0?0x575a77:0x66677f,x,yy-.7,z,1.83,1.64,.68,Math.PI/2-a);
      if(j%3===0){p('gem',level%2?0x8bccd2:0xb097de,x*.91,yy-.29,z*.91,.18,.44,.17,j,0,0,true)}
      p('box',j%2?0x97868b:0x817a87,x*.78,yy-(j/19)*1.75,z*.78,1.37,.20,1.1,Math.PI/2-a);
    }
  }
  p('cyl',0x29263b,0,-16.5,0,13,.3,13);
}
