import {create2D} from './arena-2d.js'
import {teamColor,playerState} from './arena-geometry.js'
import {pnlChart,closingBars,periods} from './terminal-chart.js'
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const cssMoney=n=>n>0?'positive':n<0?'negative':''
const rank=(a,b)=>Number(b.closed>0)-Number(a.closed>0)||b.net-a.net||(b.winRate??-1)-(a.winRate??-1)||b.closed-a.closed||a.id-b.id
const stagePriority={selection:1,entry:2,exit:3}
const badge=p=>playerState(p)
export function mountArena(root,{playerRank,assetAvatar}){
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 root.innerHTML='<section class="sbs-terminal" data-sbs-terminal><div class="term-header"></div><div class="term-metrics"></div>'+
 '<section class="round-final" aria-live="polite" hidden></section><div class="term-teams"></div>'+
 '<div class="term-workbench"><section class="term-module pnl-module"><div class="term-plot-head"></div><div class="term-chart"></div><div class="term-plot-legend"></div><div class="term-volume"></div></section>'+
 '<section class="term-module game-module"><div class="term-game-head"></div><div class="term-radar" data-renderer="2D"><canvas class="term-canvas"></canvas>'+
 Array.from({length:4},(_,i)=>'<span class="radar-label" data-sector="'+i+'" aria-hidden="true"></span>').join('')+
 '</div><div class="term-agent"></div><div class="term-state-key"></div></section></div>'+
 '<div class="term-bottom"><section class="term-module term-standings"></section><section class="term-module term-tape"></section></div></section>'
 const get=s=>root.querySelector(s),radar=get('.term-radar'),canvas=get('.term-canvas')
 const renderer=create2D(canvas),ui={players:new Map(),selected:null,lead:null,focus:null,pulses:new Map()}
 let current,t,fmt,txt,mapRenderer=renderer,frameId=0,last=0,disconnected=false,stopped=false,period=24,need=false,lastSize=[1,1]
 const items=k=>'<div class="term-kpi"><small>'+esc(t(k[0]))+'</small><b class="'+(k[2]??'')+'">'+esc(k[1])+'</b></div>'
 const teamLabel=id=>txt.team(id)
 const button=(act,value,label,extra='')=>'<button type="button" class="term-btn" data-action="'+act+'" data-value="'+esc(value)+'" '+extra+'>'+esc(label)+'</button>'
 const state=p=>'<span class="term-agent-state '+badge(p)+'"><i></i>'+esc(t(badge(p)))+'</span>'

 function schedule(){need=true;if(!frameId&&!document.hidden)frameId=requestAnimationFrame(draw)}
 function draw(now){
  frameId=0;if(stopped||document.hidden)return;
  for(const [id,p] of ui.pulses)if(now-p.at>1110)ui.pulses.delete(id)
  if(need||(ui.pulses.size&&now-last>46)){
   need=false;last=now;mapRenderer.draw(ui,now)
   const views=mapRenderer.pins()
   for(let n=0;n<views.length;n++){
    const el=get('[data-sector="'+n+'"]');el.style.left=views[n][0]+'px';el.style.top=views[n][1]+'px'
   }
   radar.dataset.mapReady='true'
  }
  if(need||ui.pulses.size)frameId=requestAnimationFrame(draw)
 }
 function clearMotion(){if(motion.matches){ui.pulses.clear();schedule()}}
 function visible(){if(!document.hidden)schedule();else if(frameId){cancelAnimationFrame(frameId);frameId=0}}
 const resize=new ResizeObserver(()=>{
  const box=radar.getBoundingClientRect(),w=Math.max(1,Math.round(box.width)),h=Math.max(1,Math.round(box.height))
  if(w===lastSize[0]&&h===lastSize[1])return
  lastSize=[w,h];mapRenderer.resize(w,h);schedule()
 })
 resize.observe(radar)
 document.addEventListener('visibilitychange',visible)
 motion.addEventListener?.('change',clearMotion)
 function pointer(e){
  const b=radar.getBoundingClientRect(),id=mapRenderer.pick(e.clientX-b.left,e.clientY-b.top)
  if(id)select(id)
 }
 canvas.addEventListener('click',pointer)
 function select(id){if(ui.players.has(id)){ui.selected=id;renderGame();schedule()}}
 function click(e){
  const p=e.target.closest('[data-action]');if(!p||!root.contains(p))return
  const {action,value}=p.dataset
  if(action==='window'&&periods[Number(value)]){period=Number(value);renderChart();get('[data-action=window][data-value="'+period+'"]')?.focus({preventScroll:true})}
  if(action==='team'){ui.focus=value==='all'?null:Number(value);ui.selected=null;render();schedule();get('[data-action=team][data-value="'+value+'"]')?.focus({preventScroll:true})}
  if(action==='pick')select(Number(value))
  if(action==='clear'){ui.selected=null;renderGame();schedule()}
  if(action==='players')playerRank(ui.focus)
 }
 root.addEventListener('click',click)

 function renderHeader(){
  const a=current,market=a.market,stateName=a.final?'closedRound':disconnected?'offline':market.state
  get('.term-header').innerHTML='<div class="term-title"><span class="term-kicker"><i></i>SBS <span>/</span> SOLANA</span><h1>'+esc(t('terminalTitle'))+'</h1><p>'+esc(t('stageSub'))+'</p></div>'+
   '<div class="term-meta"><span class="term-feed '+esc(stateName)+'"><i></i>'+esc(t(stateName))+'</span>'+
   '<span class="term-round">#'+esc(fmt.count(a.round.id))+'</span><div class="term-expiration"><small>'+esc(t('clock'))+'</small><strong class="term-clock"></strong></div></div>'
  const total=k=>a.teams.reduce((n,row)=>n+(Number.isFinite(row[k])?row[k]:0),0), net=total('net')
  const cols=[['realized',fmt.cash(net),cssMoney(net)],['open',fmt.count(total('open'))],['closed',fmt.count(total('closed'))],
   ['positionsBudget',fmt.cash(total('allocated'))],['swapsSeen',fmt.count(market.swaps)],['subscriptions',market.subscriptions==null?'–':fmt.count(market.subscriptions)+'/2']]
  if(total('partialOpen'))cols.push(['partialOpen',fmt.count(total('partialOpen'))],['partialNet',fmt.cash(total('partialNet')),cssMoney(total('partialNet'))])
  get('.term-metrics').innerHTML=cols.map(items).join('')
  if(a.fixture)get('.term-meta').insertAdjacentHTML('beforeend','<span class="term-fixture">'+esc(t('fixtureMark'))+'</span>')
  tick()
 }
 function selectedGroups(){return current.teams.filter(team=>ui.focus===null||team.id===ui.focus)}
 function renderTeams(){
  const teams=current.teams
  get('.term-teams').innerHTML=button('team','all',t('all'),'aria-pressed="'+(ui.focus===null)+'"')+
   teams.map(team=>{
    const color=teamColor(team.id),count=current.roster.filter(p=>p.team===team.id&&p.status==='out').length
    return '<button type="button" class="team-chip" style="--team:'+color+'" data-action="team" data-value="'+team.id+'" aria-pressed="'+(ui.focus===team.id)+'">'+
     '<span class="team-chip-id">0'+(team.id+1)+'</span><span class="team-chip-mid"><strong>'+esc(teamLabel(team.id))+'</strong><small>'+esc(t('outShort'))+' '+esc(fmt.count(count))+'</small></span>'+
     '<b class="'+cssMoney(team.net)+'">'+esc(fmt.cash(team.net))+'</b></button>'
   }).join('')
 }
 function renderChart(){
  const nf=new Intl.NumberFormat(txt.lang,{style:'unit',unit:'hour',unitDisplay:'short'})
  get('.term-plot-head').innerHTML='<div><span class="term-caption">'+esc(t('observedPoints'))+'</span><h2>'+esc(t('realized'))+'</h2></div><div class="term-periods">'+
   [1,6,24].map(n=>button('window',n,nf.format(n),'aria-pressed="'+(n===period)+'"')).join('')+'</div>'
  get('.term-chart').innerHTML=pnlChart(current.chart,current.round.start,current.asOf,period,ui.focus,fmt,t,txt.lang)
  get('.term-plot-legend').innerHTML=selectedGroups().map(g=>'<span style="--team:'+teamColor(g.id)+'"><i></i>'+esc(teamLabel(g.id))+'</span>').join('')
  get('.term-volume').innerHTML=closingBars(current.tape,t,fmt,txt.lang,ui.focus,current.roster)
 }
 function renderGame(){
  get('.term-game-head').innerHTML='<div><span class="term-caption">'+esc(t('realOnly'))+'</span><h2>'+esc(t('squadMap'))+'</h2></div><span class="term-players">'+esc(fmt.count(current.roster.length))+'</span>'
  canvas.setAttribute('aria-label',t('mapAria'));canvas.setAttribute('role','img')
  for(const {id} of current.teams){const el=get('[data-sector="'+id+'"]');el.style.color=teamColor(id);el.textContent=teamLabel(id)}
  const preferred=ui.players.get(ui.selected),leading=ui.players.get(ui.lead)
  const p=preferred||(leading&&ui.focus===null?leading:current.roster.filter(x=>x.closed>0&&(ui.focus===null||x.team===ui.focus)).sort(rank)[0])
  const latest=p&&current.events?.slice().reverse().find(event=>event.id===p.id)
  const label=preferred?'selectedFighter':current.final&&current.final.status!=='ranked'?'player':'leadingFighter'
  get('.term-agent').innerHTML=p?'<div class="term-agent-id">'+assetAvatar(p.id,teamColor(p.team))+'<div><small>'+esc(t(label))+'</small><strong>'+esc(p.tag)+
    '</strong></div>'+state(p)+(preferred?button('clear','', '×','aria-label="'+esc(t('closeDetail'))+'"'):'')+'</div>'+
   '<div class="term-agent-metrics">'+items(['realized',fmt.cash(p.net),cssMoney(p.net)])+items(['winRate',fmt.rate(p.winRate)]) +items(['open',fmt.count(p.open)])+(p.partialOpen?items(['partialOpen',fmt.count(p.partialOpen)])+items(['partialNet',fmt.cash(p.partialNet),cssMoney(p.partialNet)]):'')+
    '</div>'+(latest?'<div class="term-agent-event"><span>'+esc(t('event_'+latest.kind))+'</span><time>'+esc(new Intl.DateTimeFormat(txt.lang,{hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(latest.at))+'</time></div>':'')
   :'<p class="terminal-empty compact">'+esc(t('noLeader'))+'</p>'
  get('.term-state-key').innerHTML=['active','out','fundsLocked','unknownMark'].map(k=>'<span class="term-agent-state '+k+'"><i></i>'+esc(t(k))+'</span>').join('')
 }
 function renderTables(){
  const rows=current.roster.filter(p=>ui.focus===null||p.team===ui.focus).sort(rank).slice(0,8)
  get('.term-standings').innerHTML='<header class="term-module-heading"><h2>'+esc(t('playerBoard'))+'</h2>'+button('players','',t('allPlayers'))+
   '</header><div class="rank-scroll"><table class="battle-rank"><thead><tr><th scope="col">#</th>'+['player','realized','winRate','closed','open'].map(k=>'<th scope="col">'+esc(t(k))+'</th>').join('')+
   '</tr></thead><tbody>'+rows.map((p,i)=>'<tr><th scope="row">'+(p.closed?esc(fmt.count(i+1)):'–')+'</th><td><button type="button" class="player-pick" data-action="pick" data-value="'+p.id+'">'+
   assetAvatar(p.id,teamColor(p.team))+esc(p.tag)+'</button></td><td class="'+cssMoney(p.net)+'">'+esc(fmt.cash(p.net))+'</td><td>'+esc(fmt.rate(p.winRate))+
   '</td><td>'+esc(fmt.count(p.closed))+'</td><td>'+esc(fmt.count(p.open))+'</td></tr>').join('')+'</tbody></table></div>'
  const stamp=new Intl.DateTimeFormat(txt.lang,{hour:'2-digit',minute:'2-digit',second:'2-digit'})
  const tape=current.tape.filter(d=>ui.focus===null||ui.players.get(d.player)?.team===ui.focus).slice(0,7)
  get('.term-tape').innerHTML='<header class="term-module-heading"><h2>'+esc(t('recent'))+'</h2><span class="term-caption">'+esc(t('closed'))+'</span></header>'+
   (tape.length?'<div class="rank-scroll"><table class="battle-rank"><thead><tr>'+['stamp','player','size','realized'].map(k=>'<th scope="col">'+esc(t(k))+'</th>').join('')+
    '</tr></thead><tbody>'+tape.map(d=>'<tr><th scope="row">'+esc(stamp.format(d.closed))+'</th><td><b>'+esc(ui.players.get(d.player)?.tag)+'</b><small>'+esc(d.venue)+'</small></td><td>'+esc(fmt.cash(d.size))+
    '</td><td class="'+cssMoney(d.net)+'">'+esc(fmt.cash(d.net))+'<small>'+esc(t('fees'))+' '+esc(fmt.cash(d.fees))+'</small></td></tr>').join('')+
    '</tbody></table></div>':'<p class="terminal-empty compact">'+esc(t('noTrades'))+'</p>')
 }
 function renderFinal(){
  const node=get('.round-final'),f=current.final
  node.hidden=!f
  if(!f){node.replaceChildren();return}
  node.dataset.result=f.status
  const label=f.status==='ranked'?'finalOfficial':f.status==='no_trades'?'finalNoTrades':'finalProvisional'
  node.innerHTML='<header><div><span>'+esc(t(label))+'</span><h2>'+esc(t('finalTop'))+'</h2></div><strong>#'+esc(fmt.count(current.round.id))+'</strong></header>'+
   '<p>'+esc(t('finalOpen'))+': <b>'+esc(fmt.count(f.open))+'</b>. '+esc(t('finalUnsold'))+'</p>'+
   (f.top.length?'<div class="rank-scroll"><table class="battle-rank"><thead><tr><th scope="col">#</th>'+['player','realized','winRate','closed','open'].map(k=>'<th scope="col">'+esc(t(k))+'</th>').join('')+
    '</tr></thead><tbody>'+f.top.map((r,i)=>{const p=ui.players.get(r.id);return '<tr class="'+(i===0&&f.status==='ranked'?'rank-leader':'')+'"><th scope="row">'+esc(fmt.count(i+1))+'</th><td><span class="player-pick">'+assetAvatar(r.id,teamColor(p?.team))+esc(p?.tag)+'</span></td><td class="'+cssMoney(r.net)+'">'+esc(fmt.cash(r.net))+'</td><td>'+esc(fmt.rate(r.winRate))+'</td><td>'+esc(fmt.count(r.closed))+'</td><td>'+esc(fmt.count(r.open))+'</td></tr>'}).join('')+'</tbody></table></div><p>'+esc(t('finalTie'))+'</p>':'')
 }
 function render(){renderHeader();renderTeams();renderChart();renderGame();renderTables();renderFinal()}
 function tick(){
  const el=get('.term-clock');if(!el||!current)return
  const seconds=Math.max(0,Math.ceil((current.round.endsAt-Date.now())/1000))
  el.textContent=current.final?t('closedRound'):seconds===0&&!current.fixture?t('finalAwaiting'):
   [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>fmt.digits(n)).join(':')
 }
 function update(next,ctx){
  const prev=current
  const focus=root.getRootNode().activeElement
  const active=focus&&root.contains(focus)&&focus.dataset.action?[focus.dataset.action,focus.dataset.value]:null
  current=next;t=ctx.t;fmt=ctx.fmt;txt=ctx.txt;disconnected=ctx.offline
  ui.players=new Map(next.roster.map(p=>[p.id,p]))
  ui.lead=next.final?(next.final.status==='ranked'?next.final.top[0]?.id??null:null):next.roster.filter(x=>x.closed>0).sort(rank)[0]?.id??null
  if(motion.matches||next.final||prev?.round.id!==next.round.id)ui.pulses.clear()
  else if(prev&&next.asOf>prev.asOf&&!disconnected){
   const now=performance.now()
   for(const event of next.events??[]){
    if(event.at<=prev.asOf||event.at>next.asOf||!stagePriority[event.kind]||!ui.players.has(event.id))continue
    const old=ui.pulses.get(event.id)
    if(!old||old.at!==now||stagePriority[event.kind]>=stagePriority[old.kind])ui.pulses.set(event.id,{at:now,kind:event.kind})
   }
  }
  render();schedule()
  if(active)[...root.querySelectorAll('[data-action]')].find(el=>el.dataset.action===active[0]&&el.dataset.value===active[1])?.focus({preventScroll:true})
 }
 function dispose(){
  stopped=true;resize.disconnect();document.removeEventListener('visibilitychange',visible);motion.removeEventListener?.('change',clearMotion)
  root.removeEventListener('click',click);canvas.removeEventListener('click',pointer);if(frameId)cancelAnimationFrame(frameId)
  mapRenderer.dispose();root.replaceChildren()
 }
 return {update,tick,dispose}
}
