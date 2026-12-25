export const MAX_PUBLIC = 128 * 1024, OFFLINE_AFTER = 300_000, MAX_ARCHIVE_VIEW = 7 * 86_400_000;
const time = v => Number.isSafeInteger(v) && v >= 1_577_836_800_000 && v < 4_102_444_800_000;
const int = (min, max) => v => Number.isSafeInteger(v) && v >= min && v <= max;
const fin = (min, max) => v => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
const one = s => { const values = new Set(s.split(' ')); return v => values.has(v); };
const nullable = fn => v => v === null || fn(v);
const optional = rule => typeof rule === "function" ? Object.assign(v=>rule(v),{optional:true}) : {...rule,optional:true};
const number = int(0, 1_000_000_000_000), cash = int(-1_000_000_000_000_000, 1_000_000_000_000_000);
const amount = int(0, 1_000_000_000_000_000), fraction = fin(0, 1), team = int(0,3), positive = int(1, 1_000_000);
const bool = v => typeof v === 'boolean', player = int(1,80);
const tags = ['SP','WA','PR','PU'];
const ranges=[[5,50],[30,80],[50,150],[100,250]],unit=1_000_000,startCash=1_000_000_000;
const isum=(rows,key)=>rows.reduce((n,r)=>n+BigInt(r[key]),0n);
const winRate=(wins,closed)=>closed?wins/closed:null;
const coherentPlayer=p=>{
 const [low,high]=ranges[p.team],a=BigInt(p.allocated),cash=BigInt(p.cash),net=BigInt(p.net);
 const status=p.cash<low*unit?p.open?'funds_locked':'out':'active';
 const partial=p.partialOpen??0,partialNet=p.partialNet??0;
 return p.low===low&&p.high===high&&p.stake>=low&&p.stake<=high&&p.closed+p.open===p.opened&&p.wins<=p.closed&&p.unknown<=p.open&&p.coins<=p.opened&&
  p.winRate===winRate(p.wins,p.closed)&&p.status===status&&cash+a===BigInt(startCash)+net&&
  partial<=p.open&&(partial>0)===Object.hasOwn(p,'partialOpen')&&(partial>0)===Object.hasOwn(p,'partialNet')&&Number.isSafeInteger(partialNet)&&
  a>=BigInt((p.open-partial)*low*unit+partial)&&a<=BigInt(p.open*high*unit)&&
  (p.unknown>0?p.marked===null&&p.equity===null:p.marked!==null&&p.equity!==null&&BigInt(p.equity)===cash+BigInt(p.marked)&& (p.open!==0||p.marked===0));
};
function coherentTeam(t,rows,teams){
 const [low,high]=ranges[t.id];const keys=['cash','net','opened','closed','wins','fees','open','unknown','allocated'];
 const rank=t.closed?1+teams.filter(x=>x.closed&&x.net>t.net).length:null;
 const partial=rows.reduce((n,r)=>n+(r.partialOpen??0),0),partialNet=rows.reduce((n,r)=>n+BigInt(r.partialNet??0),0n);
 return t.low===low&&t.high===high&&rows.length===20&&keys.every(k=>BigInt(t[k])===isum(rows,k))&&
  (t.partialOpen??0)===partial&&(partial>0)===Object.hasOwn(t,'partialOpen')&&(partial>0)===Object.hasOwn(t,'partialNet')&&BigInt(t.partialNet??0)===partialNet&&
  t.winRate===winRate(t.wins,t.closed)&&t.active===rows.filter(p=>p.status!=='out').length&&t.rank===rank&&
  (rows.some(p=>p.equity===null)?t.equity===null:t.equity!==null&&BigInt(t.equity)===isum(rows,'equity'));
}
const strategyNames = 'control early confirmed rebound flow buyers volume reversal follow patient defense depth balanced momentum distributed breakout stable adaptive swing hold'.split(' ');
const stageName = one('regime signal entry expiry transport route shadow ablation');
const allReasons = one('freshBuy minSlots devSale buyCount minFlow buyers share concentration slotCrowding growth depth confirmation catRisk empty funds positionCap alreadyOpen cooldown route size costOrLiquidity no_reserve no_fill_price no_entry_price no_exit_price storage_low_space missed_under1 positionOrFunds risk_protection unverified_reserves limited_context fixed_baseline missing stale unknown_token_fee cost range unverified_pool unknown_launch_slot missing_network_fx unsupported_pair exit_only unknown_swap_fee disconnect migration restart round pending sold capacity creator stop target trail demand drawdown research_horizon admitted evaluated curve_closed invalid_quote position size_mismatch time_limit unverified_fx fx_missing_or_stale fx_pair fx_disagreement fx_jump fx_warming fx_replayed internal_error route_unresolved route_mismatch other');
const reason = v => allReasons(v);
const code = v => {
 if (v === 'other') return true;
 if (typeof v !== 'string' || v.length > 49) return false;
 const p = v.split(':');
 return (p.length === 2 && stageName(p[0]) && allReasons(p[1])) ||
    (p.length === 3 && p[0] === 'ablation' && p[1] === 'admitted' && allReasons(p[2]));
};
const modelVersion = v => typeof v === 'string' && /^cb-v[123]-[0-9]{1,13}-[0-9]{1,12}$/.test(v);
const orbitVersion = v => typeof v === 'string' && /^orbit-v1-[0-9]{1,13}$/.test(v);
const dict = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const fields = value => ({object:value});
const list = (max, item, min = 0) => ({max, min, item});
const def = fields({
 schema:one('sbs-web/v1'), paper:v=>v===true, fixture:v=>v===false, asOf:time,
 round:fields({id:positive,start:time,endsAt:time,phase:one('running draining closed'),budget:v=>v===80_000_000_000}),
 market:fields({state:one('live sync limited offline'),swaps:number,quotes:number,subscriptions:nullable(int(0,2)),
  pumpAge:nullable(number),swapAge:nullable(number),reserveAge:nullable(number),limits:number}),
 final:optional(fields({status:one('ranked provisional no_trades'),at:time,open:int(0,240),coverage:one('confirmed limited'),
  top:list(10,fields({id:player,net:cash,winRate:fraction,closed:positive,open:int(0,3)}))})),
 events:optional(list(70,fields({id:player,kind:one('selection entry exit'),at:time}))),
 roster:list(80, fields({id:player,tag:v=>typeof v==='string'&&/^(SP|WA|PR|PU)-(0[1-9]|1[0-9]|20)$/.test(v),team,strategy:one(strategyNames.join(' ')),
  low:int(5,250),high:int(5,250),stake:int(5,250),cash:amount,opened:number,closed:number,wins:number,winRate:nullable(fraction),
  net:cash,fees:amount,coins:number,open:int(0,3),allocated:amount,marked:nullable(amount),equity:nullable(amount),draw:amount,
  status:one('active out funds_locked'),unknown:int(0,3),partialOpen:optional(int(1,3)),partialNet:optional(cash)}),80),
 teams:list(4, fields({id:team,low:int(5,250),high:int(5,250),players:v=>v===20,cash:amount,net:cash,open:int(0,60),closed:number,opened:number,
  wins:number,winRate:nullable(fraction),fees:amount,unknown:int(0,60),allocated:amount,equity:nullable(amount),active:int(0,20),rank:nullable(int(1,4)),partialOpen:optional(int(1,60)),partialNet:optional(cash)}),4),
 chart:list(240, fields({at:time,team,net:cash})),
 tape:list(12, fields({player,venue:one('Pump.fun PumpSwap'),size:amount,closed:time,net:cash,fees:amount,reason})),
 recent:list(20,fields({id:positive,start:time,end:time,outcome:fields({teams:list(4,team)}),status:optional(one('invalid ranked provisional no_trades'))})),
 research:fields({
   states:list(60,fields({state:reason,count:number,coins:number})),rejects:list(30,fields({code,n:number})),
   opportunity:fields({count:number,strong:number}),participation:fields({closed:number,uniqueMints:number}),
   model:fields({state:one('validated insufficient'),version:nullable(modelVersion)}),
   orbit:fields({state:one('snapshot unavailable'),version:nullable(orbitVersion)}),
   timing:fields({state:one('validated not_validated insufficient'),
     current:fields({n:number,measured:nullable(number),confirmed:nullable(number),filled:nullable(number)}),
     metrics:fields({test:optional(number),evNow:optional(nullable(fin(-1e15,1e15))),evWait:optional(nullable(fin(-1e15,1e15))),
       scores:fields({confirm:fields({brier:optional(fraction),baseline:optional(fraction)}),execute:fields({brier:optional(fraction),baseline:optional(fraction)})})})}),
   regime:fields({version:one('regime-web-1'),mode:one('observing balanced expansion impaired stressed'),
     metrics:fields({mints:optional(number),inflow:optional(nullable(fin(-1,1))),volatility:optional(nullable(fraction))})}),
   performance:list(80,fields({player,n:number,coins:number,net:cash,mean:nullable(fin(-1e15,1e15)),median:nullable(fin(-1e15,1e15)),
     p05:nullable(fin(-1e15,1e15)),withoutBest:nullable(cash),withoutTop5:nullable(cash),top5Removed:number,bestMint:nullable(cash),largestMint:nullable(cash),fragile:bool}))
 })
});
function clean(node, value, strict, path = 'snapshot') {
 if (typeof node === 'function') {
  if (!node(value)) throw Error('invalid_snapshot:'+path);
  return value;
 }
 if ('item' in node) {
  if (!Array.isArray(value) || value.length < node.min || (strict && value.length > node.max)) throw Error('invalid_snapshot');
  return value.slice(0,node.max).map((v,i) => clean(node.item,v,strict,path+'.'+i));
 }
 if (!dict(value) || (strict && Object.keys(value).some(k=>!Object.hasOwn(node.object,k)))) throw Error('invalid_snapshot');
 const out = {};
 for (const [k,rule] of Object.entries(node.object)) {
  if (!Object.hasOwn(value,k) && rule.optional) continue;
  out[k] = clean(rule, Object.hasOwn(value,k)?value[k]:undefined, strict,path+'.'+k);
 }
 return out;
}
function verified(value, strict) {
 const s = clean(def,value,strict);
 if (s.round.start > s.asOf || s.round.endsAt <= s.round.start ||
     s.roster.some((p,i) => p.id!==i+1 || p.team!==Math.floor(i/20) ||
       p.tag!==tags[p.team]+'-'+String(i%20+1).padStart(2,'0') ||
       !coherentPlayer(p)) ||
     s.teams.some((p,i) => p.id!==i || !coherentTeam(p,s.roster.slice(i*20,(i+1)*20),s.teams)) ||
     isum(s.roster,'cash')+isum(s.roster,'allocated')!==BigInt(s.round.budget)+isum(s.roster,'net') ||
     s.roster.some(p=>{const tape=s.tape.filter(x=>x.player===p.id);return tape.length>p.closed||isum(tape,'fees')>BigInt(p.fees)||tape.some(x=>x.size<p.low*unit||x.size>p.high*unit)}) ||
     s.chart.some(p=>p.at>s.asOf || p.at<s.round.start) ||
     s.tape.some(p=>p.closed>s.asOf || p.closed<s.round.start) ||
     s.recent.some(p=>p.start>p.end || p.end>s.round.start)) throw Error('invalid_snapshot');
 if((s.round.phase==='closed')!==Boolean(s.final)||
    (!s.final&&s.asOf>=s.round.endsAt)||
    (s.final&&(s.final.at!==s.round.endsAt||s.asOf!==s.final.at||
     s.final.open!==s.teams.reduce((n,t)=>n+t.open,0)||
     (s.final.status==='ranked'&&(s.final.open||s.final.coverage!=='confirmed'||!s.final.top.length))||
     (s.final.status==='no_trades'&&(s.final.open||s.final.coverage!=='confirmed'||s.final.top.length))||
     s.final.top.some((t,i)=>{
      const p=s.roster.filter(r=>r.closed>0).sort((a,b)=>b.net-a.net||b.winRate-a.winRate||b.closed-a.closed||a.id-b.id)[i];
      return !p||p.id!==t.id||p.net!==t.net||p.winRate!==t.winRate||p.closed!==t.closed||p.open!==t.open;
     })||s.final.top.length!==Math.min(10,s.roster.filter(p=>p.closed>0).length)))||
    s.events?.some(e=>e.at>s.asOf||e.at<s.round.start))throw Error('invalid_snapshot:final');
 return s;
}
export function strictPublicArena(value) { return verified(value,true); }
export function projectPublicArena(value) {
 if (!dict(value)) throw Error('invalid_snapshot');
 const src = value.research;
 const tagsOnly = a => Array.isArray(a) ? a : [];
 const rj = tagsOnly(src?.rejects).map(row => ({...row,code:code(row.code)?row.code:'other'}));
 const shadow = tagsOnly(src?.states).map(row => ({...row,state:reason(row.state)?row.state:'other'}));
 const timing = src?.timing ?? {};
 const metrics = timing.metrics ?? {};
 const scores = metrics.scores ?? {};
 const thinChart = (() => {
   if (!Array.isArray(value.chart) || value.chart.length <= 240) return value.chart;
   return [0,1,2,3].flatMap(t => {
     const rows=value.chart.filter(x=>x.team===t);
     return rows.length<=60?rows:Array.from({length:60},(_,i)=>rows[Math.floor(i*(rows.length-1)/59)]);
   }).sort((a,b)=>a.at-b.at||a.team-b.team);
 })();
 return verified({...value,chart:thinChart,
  tape:tagsOnly(value.tape).slice(0,12).map(row=>({...row,reason:reason(row.reason)?row.reason:'other'})),
  research:{...src,states:shadow,rejects:rj,
   model:{state:src?.model?.state,version:modelVersion(src?.model?.version)?src.model.version:null},
   orbit:{state:src?.orbit?.state,version:orbitVersion(src?.orbit?.version)?src.orbit.version:null},
   timing:{...timing,metrics:{...metrics,scores:{confirm:scores.confirm??{},execute:scores.execute??{}}}},
   regime:{...src?.regime,metrics:src?.regime?.metrics??{}}
 }},false);
}
export function staleArena(s) {
 if(s.final)return s;
 return {...s,market:{...s.market,state:'offline',subscriptions:null,pumpAge:null,swapAge:null,reserveAge:null}};
}
export async function boundedJson(message, limit) {
 const len = message.headers.get('content-length');
 if (!message.body || (len !== null && (!/^\d{1,8}$/.test(len) || Number(len) > limit))) throw Error('body_too_large');
 const reader=message.body.getReader(), decoder=new TextDecoder('utf-8',{fatal:true});
 let bytes=0, text='';
 try {
  for (;;) {
   const {value,done}=await reader.read();
   if (done) break;
   bytes+=value.byteLength;
   if (bytes>limit) throw Error('body_too_large');
   text+=decoder.decode(value,{stream:true});
  }
  text+=decoder.decode();
 } finally { void reader.cancel().catch(()=>{}); }
 return text;
}
