
import {dictionaries,langs} from './i18n.js'
import {extra} from './extra-i18n.js'
import {arenaLocale,localizedNames,roundLocale,terminalLocale} from './arena-locales.js'
import {mountArena} from './arena-view.js'
import {teamColor,playerState} from './arena-geometry.js'
/** @param {Document|ShadowRoot} root @param {{language?:string,apiPath?:string,pollMs?:number,streamFactory?:(update:(value:any)=>void)=>{active:(yes:boolean)=>void,fresh:()=>boolean,dispose:()=>void}}} options */
export function startSbs(root, options={}){
const $=id=>root.getElementById(id), nav=$('nav'), panel=$('panel')
const standalone=root===document
const body=standalone?document.body:root.querySelector('.sbs-body')
const normalize=value=>{const code=String(value||'').toLowerCase();return langs.includes(code)?code:langs.includes(code.split('-')[0])?code.split('-')[0]:'en'}
const chosenLanguage=new URL(location.href).searchParams.get('lang')
let lang=normalize(options.language||chosenLanguage||navigator.language)
let tab='arena',chosen='all',chosenState='all',sort='net',query='',data=null,offline=false,busy=false,stage=null,disposed=false,pending=null
let names=localizedNames(lang)
const t=k=>dictionaries[lang][k]??extra[lang]?.[k]??terminalLocale[lang]?.[k]??roundLocale[lang]?.[k]??arenaLocale[lang]?.[k]??arenaLocale[lang].otherReason
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const nfCache=new Map()
function nf(k,opts){const key=lang+k;if(!nfCache.has(key))nfCache.set(key,new Intl.NumberFormat(lang,opts));return nfCache.get(key)}
const cash=(x,short=false)=>x==null?'—':nf(short?'cash0':'cash',{style:'currency',currency:'USD',maximumFractionDigits:short?0:2,minimumFractionDigits:short?0:2}).format(x/1000000)
const count=x=>x==null?'—':nf('num',{}).format(x)
const rate=x=>x==null?'—':nf('pct',{style:'percent',maximumFractionDigits:1}).format(x)
const digits=x=>nf('digits',{useGrouping:false,minimumIntegerDigits:2}).format(x)
const sample=(x)=>x==null?'—':nf('value',{maximumFractionDigits:4}).format(x)
const stamp=x=>x?new Intl.DateTimeFormat(lang,{dateStyle:'short',timeStyle:'medium'}).format(x):'—'
const style=x=>x<0?'negative':x>0?'positive':''
const heading=(key,sub)=>'<div class="titlebar"><div><div class="section-kicker">SBS / '+esc(t(tab))+'</div><h2>'+esc(t(key))+'</h2>'+(sub?'<p>'+esc(t(sub))+'</p>':'')+'</div></div>'
const metric=(key,value)=>'<div class="metric"><small>'+esc(t(key))+'</small><b>'+esc(value)+'</b></div>'
const empty=key=>'<div class="empty">'+esc(t(key))+'</div>'
const attrStatus=p=>playerState(p)
const mark=p=>'<span class="arena-state '+attrStatus(p)+'"><i></i>'+esc(t(attrStatus(p)))+'</span>'
const format={cash,count,rate,digits}
function avatar(id,accent){
 const n=Number(id)||0,team=Math.max(0,Math.floor((n-1)/20)),w=[0,1,3,2][team],horn=['M15 14l3-8h6l3 8','M14 14l2-8m12 8-2-8','M13 14l4-5h8l4 5','M21 13l7-6v8'][team]??'M18 13l3-6 3 6'
 return '<svg class="avatar" viewBox="0 0 42 42" aria-hidden="true"><path d="M7 0h28l7 7v28l-7 7H7l-7-7V7z" fill="#0e1626"/><path d="M7 3h28l4 4v28l-4 4H7l-4-4V7z" fill="#17243b" stroke="'+accent+'" stroke-opacity=".54"/><path d="M7 35l3-8 7-3h8l7 3 3 8z" fill="#324357" stroke="'+accent+'" stroke-opacity=".65"/><path d="'+horn+'" stroke="'+accent+'" fill="none" stroke-width="1.6"/><path d="M10 15l5-5h12l5 5 1 8-5 7H14l-5-7z" fill="#5b7291" stroke="'+accent+'"/><path d="M11 17l5-3h10l5 3-1 6-4 2H16l-4-2z" fill="#111a29"/><path d="M14 19h'+(5+w)+'m'+(3-w/2)+' 0h'+(5+w)+'" stroke="'+accent+'" stroke-linecap="round" stroke-width="1.6"/><path d="M19 28h4m-7 5h10" stroke="#d5ebff" stroke-opacity=".6"/><circle cx="6" cy="35" r="1" fill="'+accent+'"/><circle cx="36" cy="8" r="1" fill="'+accent+'"/></svg>'
}

function tape(){
 if(!data.tape.length)return empty('noTrades')
 return data.tape.slice(0,12).map(d=>'<div class="line-item"><span><b>'+esc(data.roster[d.player-1]?.tag??'')+'</b><small>'+esc(d.venue)+' · '+esc(stamp(d.closed))+'</small></span><span>'+esc(cash(d.size))+'<small>'+esc(names.reason(d.reason))+'</small></span><b class="'+style(d.net)+'">'+esc(cash(d.net))+'<small>'+esc(t('fees'))+' '+esc(cash(d.fees))+'</small></b></div>').join('')
}
function plot(){
 const list=data.chart,values=list.map(x=>x.net),hi=Math.max(500000,...values),lo=Math.min(-500000,...values)
 const first=list[0]?.at??data.round.start,end=Math.max(first+1000,list.at(-1)?.at??data.asOf)
 const X=x=>(14+572*(x-first)/(end-first)).toFixed(1),Y=y=>(142-124*(y-lo)/(hi-lo)).toFixed(1)
 return '<svg class="chart" role="img" aria-label="'+esc(t('realized'))+'" preserveAspectRatio="none" viewBox="0 0 600 160">'+[20,51,82,113,142].map(y=>'<path d="M14 '+y+'H586" stroke="#3a4154" opacity=".55"/>').join('')+
  '<path d="M14 '+Y(0)+'H586" stroke="#777a92" stroke-dasharray="4 5"/>'+data.teams.map(c=>{
    const v=list.filter(a=>a.team===c.id);return v.length>1?'<polyline fill="none" stroke="'+teamColor(c.id)+'" stroke-width="2" vector-effect="non-scaling-stroke" points="'+v.map(a=>X(a.at)+','+Y(a.net)).join(' ')+'"/>':''
  }).join('')+'</svg><div class="legend">'+data.teams.map(c=>'<span><i style="--c:'+teamColor(c.id)+'"></i>'+esc(names.team(c.id))+'</span>').join('')+'</div>'
}
function roster(){
 const ans=[...data.roster].filter(x=>chosen==='all'||x.team===Number(chosen)).filter(x=>chosenState==='all'||attrStatus(x)===chosenState).filter(x=>(x.tag+' '+names.strat(x.strategy)+' '+names.team(x.team)).toLocaleLowerCase(lang).includes(query))
 ans.sort((a,b)=>Number(b.closed>0)-Number(a.closed>0)||(b[sort]??-1)-(a[sort]??-1)||(b.net??0)-(a.net??0)||a.id-b.id)
 const rankings=new Map();let rank=0,prev=null,i=0
 for(const p of [...data.roster].filter(x=>x.closed>0).sort((a,b)=>b.net-a.net||a.id-b.id)){i++;if(p.net!==prev){rank=i;prev=p.net}rankings.set(p.id,rank)}
 const pick=nav.dataset.selected===''?null:Number(nav.dataset.selected)
 return heading('playerBoard')+'<div class="filter"><button data-team="all" class="'+(chosen==='all'?'active':'')+'" aria-pressed="'+(chosen==='all')+'">'+esc(t('all'))+'</button>'+
 data.teams.map(a=>'<button class="'+(String(a.id)===chosen?'active':'')+'" aria-pressed="'+(String(a.id)===chosen)+'" data-team="'+a.id+'">'+esc(names.team(a.id))+'</button>').join('')+
 '<label class="sr" for="state-filter">'+esc(t('status'))+'</label><select class="search" id="state-filter">'+['all','active','out','fundsLocked','unknownMark'].map(x=>'<option value="'+x+'" '+(x===chosenState?'selected':'')+'>'+esc(t(x==='all'?'status':x))+'</option>').join('')+'</select><label class="sr" for="find">'+esc(t('search'))+'</label><input class="search" id="find" placeholder="'+esc(t('search'))+'" value="'+esc(query)+'"><label class="sr" for="sort">'+esc(lang==='ru'?'Сортировать по':'Sort by')+'</label><select class="search" id="sort">'+
 [['net','realized'],['winRate','winRate'],['closed','closed'],['cash','cash']].map(([v,l])=>'<option value="'+v+'" '+(sort===v?'selected':'')+'>'+esc(t(l))+'</option>').join('')+'</select></div>'+
 '<div class="rank-scroll box ranked-player"><table class="battle-rank"><thead><tr><th scope="col">#</th>'+['player','team','strategy','status','range','realized','winRate','closed','open','fees','cash','equity','drawdown'].map(n=>'<th scope="col">'+esc(t(n))+'</th>').join('')+'</tr></thead><tbody>'+
 ans.map(p=>'<tr class="'+(rankings.get(p.id)===1?'rank-leader ':'')+(pick===p.id?'rank-select':'')+'"><th scope="row">'+esc(count(rankings.get(p.id)))+'</th><td><span class="player-pick">'+avatar(p.id,teamColor(p.team))+esc(p.tag)+'</span></td><td>'+esc(names.team(p.team))+'</td>'+
 '<td>'+esc(names.strat(p.strategy))+(data.round.id===4?'<small> · '+esc(armName(p.id))+'</small>':'')+'</td><td>'+mark(p)+'</td><td>'+esc(cash(p.stake*1000000,true))+'</td><td class="'+style(p.net)+'">'+esc(cash(p.net))+'</td><td>'+esc(rate(p.winRate))+'</td><td>'+esc(count(p.closed))+'</td><td>'+esc(count(p.open))+'</td><td>'+esc(cash(p.fees))+'</td><td>'+esc(cash(p.cash))+'</td><td>'+esc(cash(p.equity))+'</td><td>'+esc(cash(p.draw))+'</td></tr>').join('')+'</tbody></table></div>'
}
const moneyCell=n=>'<td class="'+style(n)+'">'+esc(cash(n))+'</td>'
function treatment(r){
 const report=r.performance??[], p=r.timing??{}, meter=r.regime??{}, m=p.metrics??{}, now=p.current??{}, scores=m.scores??{}
 const state=p.state==='validated'?t('currentModel'):p.state==='not_validated'?t('notValidated'):t('noModel')
 const scoring=(a,b)=>a==null?'—':sample(a)+' / '+sample(b)
 return '<div class="grid split timing-panels"><div class="box"><div class="box-title"><h3>'+esc(t('timing'))+'</h3><span class="pill">'+esc(state)+'</span></div><div class="pair">'+metric('candidates',count(now.n??0))+metric('measured',count(now.measured??0))+metric('confirm',count(now.confirmed??0))+metric('executable',count(now.filled??0))+
 '</div><div class="pair">'+metric('selectedSamples',count(m.test))+metric('baseline',cash(m.evNow))+metric('waitingPnL',cash(m.evWait))+'</div><div class="pair">'+metric('confirm','Brier '+scoring(scores.confirm?.brier,scores.confirm?.baseline))+metric('executable','Brier '+scoring(scores.execute?.brier,scores.execute?.baseline))+'</div></div>'+
 '<div class="box"><div class="box-title"><h3>'+esc(t('regime'))+'</h3><span class="pill">'+esc(meter.version??'—')+'</span></div><h3>'+esc(t(meter.mode??'observing'))+'</h3><div class="pair">'+metric('candidates',count(meter.metrics?.mints))+metric('market',rate(meter.metrics?.inflow))+metric('data',rate(meter.metrics?.volatility))+'</div></div></div>'+
 '<details id="stability" class="box stability"><summary>'+esc(t('stability'))+' · '+esc(t('today'))+' ('+esc(count(report.length))+')</summary><div class="table-scroll"><table><thead><tr>'+
 ['player','closed','observedWin','score','mean','median','tail','afterBest','trim','dropped','bestMint','largest'].map(x=>'<th scope="col">'+esc(t(x))+'</th>').join('')+
 '</tr></thead><tbody>'+report.map(x=>{const p0=data.roster.find(p=>p.id===x.player);return '<tr><th scope="row">'+esc(p0?.tag??x.player)+(x.fragile?' ⚠':'')+'</th><td>'+esc(count(x.n))+'</td><td>'+esc(count(x.coins))+'</td>'+moneyCell(x.n?x.net:null)+moneyCell(x.mean)+moneyCell(x.median)+moneyCell(x.p05)+moneyCell(x.withoutBest)+moneyCell(x.withoutTop5)+'<td>'+esc(count(x.top5Removed))+'</td>'+moneyCell(x.bestMint)+moneyCell(x.largestMint??x.bestMint)+'</tr>'}).join('')+'</tbody></table></div></details>'
}
function armName(id){
 const i=(id-1)%4
 return (lang==='ru'?['Контроль','Расход ≤ 2%','Расход ≤ 3%','Отбор ≤ 3%']:['Control','Cost ≤ 2%','Cost ≤ 3%','Selective ≤ 3%'])[i]
}
function experiments(){
 if(data.round.id!==4)return ''
 const ru=lang==='ru'
 const head=ru?['Правило','Входы','Закрыто','В плюс','Итог','На доллар','Комиссии','Остатки']:['Rule','Entries','Closed','Wins','Net','Per dollar','Fees','Residual']
 const caption=ru?'Раунд 4 · Сравнение правил входа':'Round 4 · Entry rules'
 const detail=ru?'В каждой четвёрке одинаковые сигналы и размер ставки. Расход включает покупку, невозвратный ATA и оценку продажи. Отбор может пропустить вход. Доходность на доллар рассчитана по проданной доле.':'Each group of four uses the same signals and stake. Costs include purchase, non-refundable ATA and estimated sale. Selective players may abstain. Returns use the sold cost basis.'
 const lines=[0,1,2,3].map(i=>{
  const rows=data.roster.filter(p=>(p.id-1)%4===i)
  const sum=k=>rows.reduce((a,p)=>a+p[k],0)
  const basis=rows.reduce((n,p)=>n+p.stake*1000000*p.opened-p.allocated,0)
  return '<tr><th scope="row">'+esc(armName(i+1))+'</th>'+[count(sum('opened')),count(sum('closed')),sum('closed')?rate(sum('wins')/sum('closed')):'—',cash(sum('net')),basis>0?rate(sum('net')/basis):'—',cash(sum('fees')),cash(sum('allocated'))].map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>'
 }).join('')
 const missing=data.roster.reduce((n,p)=>n+p.unknown,0)
 return '<section class="box"><div class="box-title"><h3>'+esc(caption)+'</h3><span class="pill">'+esc((ru?'Без цены · ':'Unpriced · ')+count(missing))+'</span></div><p>'+esc(detail)+'</p><div class="table-scroll"><table><thead><tr>'+head.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+lines+'</tbody></table></div></section>'
}
function lab(){
 const f=data.market,r=data.research,a=r.opportunity
 const info=(key,n,foot)=>'<article class="info"><p>'+esc(t(key))+'</p><strong>'+esc(n)+'</strong><p>'+esc(foot)+'</p></article>'
 return heading('lab')+experiments()+'<div class="box-title"><span>'+esc(lang==='ru'?'Возраст публикации':'Snapshot age')+'</span><b data-sbs-age>'+esc(data.final?stamp(data.asOf):count(Math.max(0,Math.floor((Date.now()-data.asOf)/1000)))+' s')+'</b></div>'+'<div class="grid info-grid">'+info('market',t(f.state),t('supportedVenue'))+info('subscriptions',count(f.subscriptions)+'/2',t('dexHint'))+info('freshness',f.reserveAge==null?'—':count(f.reserveAge)+' ms','Pump.fun '+count(f.pumpAge)+' ms · PumpSwap '+count(f.swapAge)+' ms')+info('model',r.model.version?t('currentModel'):t('noModel'),'Orbit: '+(r.orbit.version||'—'))+
 info('candidates',count(a.count),t('strong')+': '+count(a.strong))+info('shadow',count(r.states.reduce((s,x)=>s+x.count,0)),t('trials'))+info('closed',count(r.participation.closed),count(r.participation.uniqueMints)+' '+t('coins'))+info('data',count(f.swaps),'RPC '+count(f.limits)+' · '+count(f.quotes)+' '+(lang==='ru'?'котировок':'quotes'))+'</div>'+
 '<div class="grid split"><div class="box"><div class="box-title"><h3>'+esc(t('reasons'))+'</h3></div>'+(r.rejects.length?r.rejects.map(x=>'<div class="line-item"><span>'+esc(names.reason(x.code))+'</span><small>'+esc(names.reason(x.code.split(':')[0]))+'</small><b>'+esc(count(x.n))+'</b></div>').join(''):empty('waiting'))+
 '</div><div class="box"><div class="box-title"><h3>'+esc(t('outcomes'))+'</h3></div>'+(r.states.length?r.states.map(x=>'<div class="line-item"><span>'+esc(names.reason(x.state))+'</span><b>'+esc(count(x.count))+'</b><small>'+esc(count(x.coins))+' '+esc(t('coins'))+'</small></div>').join(''):empty('waiting'))+'</div></div>'+treatment(r)
}
function history(){
 return heading('rounds')+'<section class="box">'+(data.recent.length?data.recent.map(a=>'<div class="line-item"><strong>#'+esc(count(a.id))+' · '+esc(stamp(a.start))+'</strong><small>'+esc(stamp(a.end))+'</small><b>'+esc(a.status==='invalid'?t('roundInvalid'):a.outcome?.teams?.length?a.outcome.teams.map(i=>names.team(i)).join(' / '):t('noRound'))+'</b></div>').join(''):empty('noRound'))+'</section>'+
 '<div class="grid split"><section class="box"><div class="box-title"><h3>'+esc(t('realized'))+'</h3></div>'+plot()+'</section><section class="box"><div class="box-title"><h3>'+esc(t('recent'))+'</h3></div>'+tape()+'</section></div>'
}
function activate(next,focus){
 if(focus!=null&&next==='roster')chosen=String(focus)
 tab=next;nav.querySelectorAll('button').forEach(n=>{const active=n.dataset.tab===tab;n.classList.toggle('active',active);n.setAttribute('aria-pressed',String(active))});draw()
}
function draw(){
 body.dataset.page=tab
 if(stage&&tab!=='arena'){stage.dispose();stage=null}
 if(disposed)return
 if(!data){panel.innerHTML=empty(offline?'error':'loading');return}
 const state=data.final?'closedRound':offline?'offline':data.market.state
 $('status').className='flow '+state;$('status').querySelector('span').textContent=t(state)
 $('roundNo').textContent='#'+count(data.round.id);$('budget').textContent=cash(data.round.budget,true)
 $('stamp').textContent=t('updated')+': '+stamp(data.asOf)+(data.fixture?' · '+t('fixtureMark'):'')
 if(tab==='arena'){
  if(!stage)stage=mountArena(panel,{playerRank:focus=>{chosen=focus==null?'all':String(focus);chosenState='all';activate('roster')},assetAvatar:avatar})
  stage.update(data,{t,fmt:format,txt:names,offline})
 }else if(tab==='roster'){
  const search=root.activeElement?.id==='find',pos=search?root.activeElement.selectionStart:null
  panel.innerHTML=roster();if(search){$('find').focus();$('find').setSelectionRange(pos,pos)}
 }else if(tab==='lab'){
  const open=$('stability')?.open===true;panel.innerHTML=lab();if(open)$('stability').open=true
 }else panel.innerHTML=history()
 countdown()
}
function localize(){
 names=localizedNames(lang);body.lang=lang
 if(standalone){document.documentElement.lang=lang;document.title='Step By Step · '+t('arena')}
 nav.setAttribute('aria-label',t('arena'))
 root.querySelectorAll('[data-t]').forEach(n=>n.textContent=t(n.dataset.t))
 draw()
}
function countdown(){
 if(!data)return
 const ageNode=root.querySelector('[data-sbs-age]')
 if(ageNode)ageNode.textContent=data.final?stamp(data.asOf):count(Math.max(0,Math.floor((Date.now()-data.asOf)/1000)))+' s'
 if(!data.final&&Date.now()-data.asOf>=maxView){data=null;offline=true;draw();return}
 if(!data.final&&!offline&&Date.now()-data.asOf>=(stream?45_000:300_000)){offline=true;data={...data,market:{...data.market,state:'offline',subscriptions:null,pumpAge:null,swapAge:null,reserveAge:null}};draw();return}
 stage?.tick()
 const at=Math.max(0,Math.ceil((data.round.endsAt-Date.now())/1000)),s=[Math.floor(at/3600),Math.floor(at/60)%60,at%60].map(digits).join(':')
 $('clock').textContent=data.final?t('closedRound'):at===0&&!data.fixture?t('finalAwaiting'):data.round.phase==='draining'?t('draining'):s
}
nav.addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b)activate(b.dataset.tab)})
panel.addEventListener('click',e=>{const b=e.target.closest('[data-team]');if(b){chosen=b.dataset.team;draw()}})
panel.addEventListener('input',e=>{if(e.target.id==='find'){query=e.target.value.toLocaleLowerCase(lang).slice(0,40);draw()}})
panel.addEventListener('change',e=>{if(e.target.id==='sort'){sort=e.target.value;draw()}if(e.target.id==='state-filter'){chosenState=e.target.value;draw()}})
const basePoll=options.pollMs??120_000,maxView=7*86_400_000
let nextAt=0,failures=0,timer,clock
const stream=options.streamFactory?.(next=>{
 if(disposed||document.hidden||(data&&next.asOf<data.asOf))return
 data=next;offline=!next.final&&(next.market.state==='offline'||Date.now()-next.asOf>=45_000);failures=0
 nextAt=Date.now()+basePoll;plan()
 if(root.activeElement?.id!=='find')draw()
})
function plan(){
 clearTimeout(timer)
 if(!disposed&&!document.hidden)timer=setTimeout(poll,Math.min(86_400_000,Math.max(0,nextAt-Date.now())))
}
function retryDelay(header){
 if(!header||header.length>64)return 0
 if(/^\d{1,10}$/.test(header))return Number(header)*1000
 const at=Date.parse(header);return Number.isFinite(at)?Math.max(0,at-Date.now()):0
}
async function poll(){
 if(disposed||busy||document.hidden)return
 if(Date.now()<nextAt){plan();return}
 if(stream?.fresh()){nextAt=Date.now()+basePoll;plan();return}
 const current=new AbortController()
 pending=current;busy=true
 let retry=0
 try{
  const r=await fetch(options.apiPath||'/api/arena',{signal:AbortSignal.any([current.signal,AbortSignal.timeout(11_000)]),cache:'default',credentials:'omit'})
  if(!r.ok){retry=retryDelay(r.headers.get('retry-after'));throw Error()}
  const next=await r.json()
  if(next.schema!=='sbs-web/v1'||next.paper!==true||next.fixture!==false||next.roster.length!==80||!Number.isSafeInteger(next.asOf))throw Error()
  if(data&&next.asOf<data.asOf)return
  data=next;offline=!next.final&&next.market.state==='offline';failures=0
 }catch{
  if(!current.signal.aborted&&!stream?.fresh()){offline=true;failures=Math.min(4,failures+1)}
 }finally{
  busy=false;pending=null
  if(!current.signal.aborted){
   const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname)
   const cadence=local&&!data&&failures===1&&!retry?4000:basePoll*2**failures
   nextAt=Date.now()+Math.max(retry,cadence)+Math.floor(Math.random()*2500)
   if(!failures&&!data?.final&&data?.round.endsAt>Date.now())nextAt=Math.min(nextAt,data.round.endsAt+500)
  }
  if(data&&!data.final&&Date.now()-data.asOf>=maxView){data=null;offline=true}
  if(!disposed&&!document.hidden&&root.activeElement?.id!=='find')draw()
  plan()
 }
}
nav.querySelectorAll('button').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.tab===tab)))
localize()
const visibility=()=>{
 clearInterval(clock);clearTimeout(timer)
 stream?.active(!document.hidden)
 if(document.hidden){pending?.abort();return}
 countdown();clock=setInterval(countdown,1000);plan()
}
visibility()
document.addEventListener('visibilitychange',visibility)
return {
 setLanguage(value){const next=normalize(value);if(!disposed&&next!==lang){lang=next;localize()}},
 dispose(){disposed=true;pending?.abort();clearTimeout(timer);clearInterval(clock);document.removeEventListener('visibilitychange',visibility);stream?.dispose();stage?.dispose()}
}
}


if(typeof document!=='undefined'&&document.body?.dataset.sbsStandalone==='true')startSbs(document)
