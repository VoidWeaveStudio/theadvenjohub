import {teamColor} from './arena-geometry.js'
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
export const periods={1:3_600_000,6:21_600_000,24:86_400_000}
export function chartWindow(series,start,end,hours=24,team=null){
 const since=Math.max(start,end-(periods[hours]??periods[24]))
 return [0,1,2,3].filter(n=>team===null||team===n).map(team=>{
  const points=(Array.isArray(series)?series:[]).filter(p=>p.team===team&&Number.isFinite(p.at)&&p.at>=since&&p.at<=end&&Number.isFinite(p.net))
   .sort((a,b)=>a.at-b.at).filter((p,i,a)=>i===0||p.at!==a[i-1].at)
  return {team,points}
 })
}
export function pnlChart(series,start,end,hours,team,fmt,t,lang){
 const lines=chartWindow(series,start,end,hours,team),all=lines.flatMap(x=>x.points)
 if(!lines.some(x=>x.points.length>=2))return '<p class="terminal-empty" data-plot-state="empty">'+esc(t('plotWaiting'))+'</p>'
 const min=Math.min(0,...all.map(x=>x.net)),max=Math.max(0,...all.map(x=>x.net)),pad=Math.max(10_000,(max-min)*.085),lo=min-pad,hi=max+pad
 const first=Math.min(...all.map(p=>p.at)),last=Math.max(...all.map(p=>p.at))
 const x=at=>(12+568*(at-first)/Math.max(1,last-first)).toFixed(2)
 const y=n=>(168-156*(n-lo)/(hi-lo)).toFixed(2)
 const marks=Array.from({length:5},(_,i)=>hi-(hi-lo)*i/4)
 const time=new Intl.DateTimeFormat(lang,{hour:'2-digit',minute:'2-digit'})
 const paths=lines.filter(s=>s.points.length>1).map(({points,team})=>{
  const steps=points.slice(1).map((p,i)=>p.at-points[i].at).sort((a,b)=>a-b)
  const gap=Math.max(60_000,(steps[Math.floor(steps.length/2)]||60_000)*3)
  let path=''
  const color=teamColor(team)
  points.forEach((p,i)=>{path+=(i===0||p.at-points[i-1].at>gap?'M':'L')+x(p.at)+' '+y(p.net)+' '})
  const p=points.at(-1)
  return '<path fill="none" stroke="'+color+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" d="'+path+'"/><circle cx="'+x(p.at)+'" cy="'+y(p.net)+'" r="3.7" fill="'+color+'"/>'
 }).join('')
 return '<div class="terminal-plot" data-plot-state="recorded"><div class="terminal-axes" aria-hidden="true">'+marks.map(n=>'<span>'+esc(fmt.cash(n))+'</span>').join('')+'</div>'+
 '<svg viewBox="0 0 592 180" preserveAspectRatio="none" role="img" aria-label="'+esc(t('realized'))+'">'+
 marks.map(n=>'<line x1="0" x2="592" y1="'+y(n)+'" y2="'+y(n)+'" class="plot-grid"/>').join('')+
 [12,154,296,438,580].map(n=>'<line x1="'+n+'" x2="'+n+'" y1="12" y2="168" class="plot-grid"/>').join('')+
 '<line x1="0" x2="592" y1="'+y(0)+'" y2="'+y(0)+'" class="plot-zero"/>'+paths+'</svg></div>'+
 '<div class="terminal-time" aria-hidden="true">'+[first,(first+last)/2,last].map(at=>'<span>'+esc(time.format(at))+'</span>').join('')+'</div>'
}
export function closingBars(tape,t,fmt,lang,focus=null,roster=[]){
 const rows=(Array.isArray(tape)?tape:[]).filter(x=>Number.isFinite(x.size)&&x.size>0&&Number.isFinite(x.closed)&&
  (focus===null||roster[x.player-1]?.team===focus)).slice(0,12).reverse()
 if(!rows.length)return '<p class="terminal-empty compact">'+esc(t('noTrades'))+'</p>'
 const peak=Math.max(...rows.map(p=>p.size))
 const stamp=new Intl.DateTimeFormat(lang,{hour:'2-digit',minute:'2-digit',second:'2-digit'})
 return '<div class="terminal-bars" aria-label="'+esc(t('paperVolume'))+'">'+rows.map(p=>{
  const tip=stamp.format(p.closed)+' · '+fmt.cash(p.size)
  return '<i class="'+(p.net>=0?'gain':'loss')+'" style="--bar:'+Math.max(2,p.size/peak*100).toFixed(2)+'%" title="'+esc(tip)+'"></i>'
 }).join('')+'</div><div class="terminal-volume-note"><span>'+esc(t('paperVolume'))+' · '+esc(fmt.count(rows.length))+'</span><strong>'+esc(fmt.cash(rows.reduce((n,p)=>n+p.size,0)))+'</strong></div>'
}
