import {teamColor,playerState} from './arena-geometry.js'
const modeColor={active:null,out:'#647386',fundsLocked:'#bfa2f5',unknownMark:'#f3bd6b'}
const eventColor={selection:'#91b9ff',entry:'#edc178',exit:'#7be1b8'}
export function create2D(canvas){
 const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('canvas unavailable')
 let width=1,height=1,dpr=1,hits=[],pins=[]
 const line=(ax,ay,bx,by,color)=>{ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke()}
 const rect=(x,y,w,h,r,fill,stroke)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}}
 function resize(w,h){
  if(w===width&&h===height)return
  width=w;height=h;dpr=Math.min(globalThis.devicePixelRatio||1,2)
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr)
 }
 function draw(view,now){
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#0d151b';ctx.fillRect(0,0,width,height);ctx.lineWidth=1
  hits=[];pins=[]
  const pad=9,gap=8,w=(width-2*pad-gap)/2,h=(height-2*pad-gap)/2
  if(w<40||h<40)return
  for(let team=0;team<4;team++){
   const x=pad+(team%2)*(w+gap),y=pad+Math.floor(team/2)*(h+gap),accent=teamColor(team),dim=view.focus!==null&&view.focus!==team
   const corner=5;colorSector(x,y,w,h,accent,dim,view.focus===team,corner)
   pins.push([x+9,y+7])
   const sx=(w-14)/5,sy=(h-29)/4, rad=Math.max(2,Math.min(7,sx*.32,sy*.40))
   for(let i=0;i<20;i++){
    const id=team*20+i+1,player=view.players.get(id),state=playerState(player),tag=modeColor[state]??accent
    const px=x+7+(i%5+.5)*sx,py=y+23+(Math.floor(i/5)+.5)*sy
    hits.push({id,x:px,y:py,r:Math.min(sx,sy)*.54})
    ctx.globalAlpha=dim?.32:1
    rect(px-rad,py-rad,rad*2,rad*1.76,rad*.42,tag+'23',tag+'bc')
    line(px-rad*.52,py-rad*.26,px+rad*.52,py-rad*.26,tag)
    line(px-rad*.4,py+rad*.09,px-rad*.28,py+rad*.09,'#e0eaf4')
    line(px+rad*.28,py+rad*.09,px+rad*.4,py+rad*.09,'#e0eaf4')
    if(state==='out')line(px-rad*.76,py-rad*.63,px+rad*.70,py+rad*.62,'#aebbc7')
    if(id===view.selected||id===view.lead){
     const ring=id===view.lead?'#efc878':'#e1f3f8'
     rect(px-rad-2,py-rad-2,rad*2+4,rad*1.76+4,rad*.6,null,ring)
    }
    const pulse=view.pulses.get(id)
    if(pulse){
     const f=(now-pulse.at)/1100
     if(f>=0&&f<1){ctx.globalAlpha=(1-f)*.85;ctx.strokeStyle=eventColor[pulse.kind]??'#c5dde7';ctx.beginPath();ctx.arc(px,py,rad*(1.2+f*1.45),0,Math.PI*2);ctx.stroke()}
    }
    ctx.globalAlpha=1
   }
  }
 }
 function colorSector(x,y,w,h,color,dim,focus,r){
  const grad=ctx.createLinearGradient(x,y,x+w,y+h);grad.addColorStop(0,dim?'#111a23':color+'23');grad.addColorStop(1,'#111922')
  rect(x,y,w,h,r,grad,focus?color:color+(dim?'38':'76'))
  line(x+1,y+20,x+w-1,y+20,dim?'#223141':color+'38')
  for(let n=1;n<5;n++)line(x+7+n*(w-14)/5,y+21,x+7+n*(w-14)/5,y+h-4,color+'16')
  for(let n=1;n<4;n++)line(x+5,y+23+n*(h-29)/4,x+w-5,y+23+n*(h-29)/4,color+'16')
 }
 function pick(x,y){let best=Infinity,id=null;for(const p of hits){const d=(x-p.x)**2+(y-p.y)**2;if(d<best&&d<p.r**2){best=d;id=p.id}}return id}
 return {resize,draw,pick,pins:()=>pins,dispose:()=>{}}
}
