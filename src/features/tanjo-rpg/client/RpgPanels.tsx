'use client';
import {useState} from 'react';
import {ELEMENTS,TIERS,SPECIES,GATES,FLOORS,xpThresholds,speciesById} from '../shared/catalog.mjs';
import {bossName} from '../shared/content-names.mjs';
import {petName} from '../../tanjo-pets/client/i18n.js';
import {evolutionImage} from '../../tanjo-pets/client/evolution-assets.js';
import {skillName} from '../shared/content-names.mjs';
import {StarterJournal,QuestStatus,QuestVisibilityControls,type StarterData,type QuestVisibility,type QuestEntry} from './StarterQuests';
import {questEntries,filterQuests} from '../shared/quest-journal.mjs';

type Action={type:string;[key:string]:unknown};
type Companion={id:string;petId:number;name:string|null;nameMode?:string;level:number;xp:number;evolution:number;power:number;element:string;role:string;rarity:string;creditEarned:boolean};
type Mail={id:string;kind:string;read:boolean;createdAt:number;claimed:boolean;payload:{shards?:number;core?:{element:string;tier:number;qty:number};item?:string;qty?:number;stage?:number;companion?:string;source?:string}};
type Portal={id:string;status:string;power:number;end:number;next:number;cycle:number;element:string;difficulty:number};
type Listing={id:string;item:string;qty:number;price:number;mine:boolean;createdAt:number};
type Data={
 starter:StarterData|null;questVisibility?:Record<string,QuestVisibility>;greatDungeonUnlocked?:boolean;intro:string;companions:Companion[];team:string[];teamPower:number;inventory:{shards:number;xpCores:number;cores:Record<string,number[]>};
 freeSummons:number;run:unknown;highestFloor:number;portals:Portal[];calendar:{next:number;ready:boolean};
 daily:{clears:number;portals:number;care:string[];claimed:string[]};storyClaimed:string[];
 mail:Mail[];market:Listing[];stats:Record<string,number>;summoner:{level:number;xp:number;power:number};achievements:string[];
};
type Props={panel:string;data:Data;locale:string;tr:(key:string)=>string;busy:boolean;dispatch:(action:Action)=>Promise<boolean>;now:number;
 startMode:'manual'|'auto';setStartMode:(mode:'manual'|'auto')=>void;selectedComp:string;setSelectedComp:(id:string)=>void;
 onNewRitual:()=>void;refresh:()=>void|Promise<void>;onNavigate?:(panel:'collection'|'inventory'|'quests'|'market'|'profile'|'merchant'|'map'|'mail'|'floors')=>void};

const extras:Record<string,string[]>={
 en:['Encyclopedia','Remove from team','Add to team','Wins','Defeats','Retreats','Rift breaches','Summons','Sales claimed','No active listings','No companions','Owned','Boss','Completed','Day','Total lot price','First victory','Deep descent','No rewards to claim'],
 ru:['Энциклопедия','Убрать из команды','Добавить в команду','Победы','Поражения','Отступления','Прорывы монстров','Призывы','Полученные выплаты','Нет открытых лотов','Нет спутников','В коллекции','Босс','Пройдено','День','Цена за весь лот','Первая победа','Покорение глубин','Нет наград для получения'],
 be:['Энцыклапедыя','Прыбраць з каманды','Дадаць у каманду','Перамогі','Паразы','Адступленні','Прарывы','Прызывы','Атрыманыя выплаты','Няма адкрытых лотаў','Няма спадарожнікаў','У калекцыі','Бос','Пройдзена','Дзень','Цана за ўвесь лот','Першая перамога','Заваяванне глыбінь','Няма ўзнагарод'],
 es:['Enciclopedia','Quitar del equipo','Añadir al equipo','Victorias','Derrotas','Retiradas','Brechas','Invocaciones','Ventas cobradas','No hay ofertas activas','Sin compañeros','En colección','Jefe','Completado','Día','Precio de todo el lote','Primera victoria','Conquista de las profundidades','Sin recompensas pendientes'],
 it:['Enciclopedia','Rimuovi dal gruppo','Aggiungi al gruppo','Vittorie','Sconfitte','Ritirate','Brecce','Evocazioni','Vendite riscosse','Nessuna offerta attiva','Nessun compagno','In collezione','Boss','Completato','Giorno','Prezzo intero lotto','Prima vittoria','Conquista delle profondità','Nessun premio da riscuotere'],
 zh:['图鉴','移出队伍','加入队伍','胜利','失败','撤退','裂隙突破','召唤次数','已领取销售款','没有在售物品','暂无伙伴','已拥有','首领','已完成','第几天','整批总价','首次胜利','征服深渊','没有待领取奖励'],
 'zh-tw':['圖鑑','移出隊伍','加入隊伍','勝利','失敗','撤退','裂隙突破','召喚次數','已領取銷售款','沒有在售物品','暫無夥伴','已擁有','首領','已完成','第幾天','整批總價','首次勝利','征服深淵','沒有待領取獎勵'],
 ja:['図鑑','チームから外す','チームに追加','勝利','敗北','撤退','裂け目の突破','召喚','受取済売上','出品なし','仲間がいません','所持済み','ボス','クリア','日','ロット全体の価格','初勝利','深部制覇','未受取報酬なし'],
 ko:['도감','팀에서 제외','팀에 추가','승리','패배','후퇴','균열 침공','소환','수령한 판매 대금','등록된 상품 없음','동료 없음','보유','보스','완료','일','묶음 전체 가격','첫 승리','심층 정복','받을 보상 없음'],
 vi:['Bách khoa','Rời đội','Thêm vào đội','Thắng','Thua','Rút lui','Khe nứt vỡ','Triệu hồi','Doanh số đã nhận','Không có lô đang bán','Chưa có bạn đồng hành','Đã sở hữu','Trùm','Hoàn thành','Ngày','Giá cả lô','Chiến thắng đầu tiên','Chinh phục vực sâu','Không có phần thưởng chờ nhận'],
 id:['Ensiklopedia','Hapus dari tim','Tambah ke tim','Menang','Kalah','Mundur','Terobosan celah','Pemanggilan','Penjualan dicairkan','Tidak ada penawaran aktif','Belum ada pendamping','Dimiliki','Bos','Selesai','Hari','Harga seluruh lot','Kemenangan pertama','Menaklukkan kedalaman','Tidak ada hadiah tertunda'],
 fil:['Ensiklopedya','Alisin sa pangkat','Idagdag sa pangkat','Tagumpay','Pagkatalo','Pag-atras','Paglusob','Pagtawag','Nakuhang bayad','Walang aktibong alok','Walang katuwang','Pag-aari','Boss','Tapos na','Araw','Presyo ng buong lote','Unang tagumpay','Pagsakop sa kailaliman','Walang gantimpalang kukunin'],
};
const statLabels:Record<string,number>={wins:3,losses:4,retreats:5,breaches:6,summons:7,marketSales:8};
const otherStatLabels:Record<string,string>={totalCompleted:'totalQuest',crafts:'crafted',care:'roomVisits',skills:'abilityUses',calendar:'gifts'};
const fixedInt=(s:string,min:number,max:number)=>/^\d+$/.test(s)&&Number.isSafeInteger(Number(s))&&Number(s)>=min&&Number(s)<=max?Number(s):null;
const itemTypes=['xp_core',...ELEMENTS.flatMap(e=>TIERS.map((_,i)=>'core:'+e+':'+i))];
function timer(ms:number){const s=Math.max(0,Math.ceil(ms/1000)),m=Math.floor(s/60);return String(m).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}

export function RpgPanels({panel,data,locale,tr,busy,dispatch,now,startMode,setStartMode,selectedComp,setSelectedComp,onNewRitual,refresh,onNavigate}:Props){
 const [item,setItem]=useState('xp_core'),[qty,setQty]=useState('1'),[price,setPrice]=useState('32'),[xpQty,setXpQty]=useState('1'),[dismantleQty,setDismantleQty]=useState('1'),[encyclopedia,setEncyclopedia]=useState(false),[selectedMailId,setSelectedMailId]=useState(''),[questFilter,setQuestFilter]=useState<'all'|'tracked'|'completed'|'incomplete'|'hidden'>('all');
 const add=(i:number)=>(extras[locale]??extras.en)[i];
 const inv=data.inventory;
 const target=data.companions.find(c=>c.id===selectedComp)??data.companions.find(c=>c.id===data.team[0])??data.companions[0];
 const n=(v:number)=>new Intl.NumberFormat(locale==='fil'?'fil-PH':locale).format(v);
 const itemLabel=(v:string)=>{if(v==='xp_core')return tr('xpCore');const [,e,i]=v.split(':');return tr(e)+ ' · '+tr(TIERS[Number(i)]??'common')+' · '+tr('core');};
 const count=(v:string)=>{if(v==='xp_core')return inv.xpCores;const [,e,i]=v.split(':');return inv.cores[e]?.[Number(i)]??0;};
 const cname=(p:Companion)=>{const sp=speciesById(p.petId);return p.name&&p.nameMode!=='canonical'?p.name:sp?petName(sp,locale):p.name??'–';};
 const blocked=busy||data.intro!=='home'||!!data.run;
 const button=(label:string,action:Action,off=false)=><button type="button" disabled={blocked||off} onClick={()=>void dispatch(action)}>{label}</button>;
 const nav=(id:'collection'|'inventory'|'quests'|'market'|'profile'|'merchant')=>onNavigate?<button key={id} type="button" className="rpg-secondary" onClick={()=>onNavigate(id)}>{tr(id)}</button>:null;
 const mode=<div className="rpg-mode">{(['manual','auto'] as const).map(m=><button key={m} aria-pressed={startMode===m} type="button" disabled={busy} onClick={()=>setStartMode(m)}>{tr(m)}</button>)}</div>;
 const info=(k:string,v:React.ReactNode)=><span className="rpg-chip">{k}: {v}</span>;
 const compPicker=<label>{tr('choose')} <select value={target?.id??''} onChange={e=>setSelectedComp(e.target.value)} disabled={busy}>{data.companions.map(c=><option key={c.id} value={c.id}>{cname(c)} · {tr('level')} {c.level}</option>)}</select></label>;
 const cardHead=(title:React.ReactNode,children:React.ReactNode)=><div><h3>{title}</h3><div className="rpg-buttons">{children}</div></div>;
 const rewardLine=(xp:number,shards:number)=><span>{n(xp)} XP · {n(shards)} {tr('shards')}</span>;

 if(panel==='floors')return <>{info(tr('teamPower'),n(data.teamPower))}{mode}<div className="rpg-grid">{FLOORS.map(f=>{
  const locked=data.greatDungeonUnlocked===false||f.id>data.highestFloor+1,weak=data.teamPower<f.power,clear=f.id<=data.highestFloor;
  return <article key={f.id} className="rpg-card" data-element={f.element} data-state={clear?"done":locked||weak?"locked":"ready"}>
   {cardHead(tr('floor')+' '+f.id,info(add(12),bossName(f.id,false,locale)))}
   <small>{tr(f.element)} · {tr('level')} {f.recommended}</small><p>{info(tr('gate'),n(f.power))} {clear&&info(add(13),'✓')}</p>
   <p>{rewardLine(f.xp,f.shards)}</p>{button(locked?tr('locked'):weak?tr('lockedError'):tr('enter'),{type:'enter',kind:'floor',id:f.id,mode:startMode},weak||locked)}
  </article>;
 })}</div></>;
 if(panel==='portals')return <>{info(tr('teamPower'),n(data.teamPower))}{mode}{!data.portals.length&&<p>{tr('noActive')}</p>}<div className="rpg-grid">{data.portals.map((p)=>{
  const breach=p.status==='breach'&&now<p.next,open=p.status==='open'&&now<p.end,ended=now>=p.next;
  const requirement=breach?Math.floor(p.power*.8):p.power;
  const can=(open||breach)&&!ended&&data.teamPower>=requirement;
  return <article className="rpg-card" key={p.id} data-element={p.element} data-state={can?"ready":open||breach?"locked":"closed"}>
   <h3>{bossName(p.id,true,locale)}</h3><p>{info(tr(p.element),tr(breach?'breach':p.status))}</p>
   <p>{info(tr('gate'),n(requirement))}</p><p>{info(tr('remaining'),timer((open?p.end:p.next)-now))}</p>
   {button(tr('enter'),{type:'enter',kind:breach?'breach':'portal',id:p.id,cycle:p.cycle,mode:startMode},!can)}
  </article>;
 })}</div><button type="button" disabled={busy} onClick={()=>void refresh()}>{tr('refresh')}</button></>;
 if(panel==='collection')return <><div className="rpg-buttons">{nav('profile')}{nav('inventory')}{info(tr('selectTeam'),data.team.length+'/3')}{info(tr('freeSummons'),data.freeSummons)}
  <button type="button" onClick={onNewRitual} disabled={blocked||!data.freeSummons}>{tr('summon')}</button>
  <button type="button" aria-pressed={encyclopedia} onClick={()=>setEncyclopedia(v=>!v)}>{add(0)} · {new Set(data.companions.map(c=>c.petId)).size}/{SPECIES.length}</button>
 </div><div className="rpg-grid">{encyclopedia?SPECIES.map(sp=><article key={sp.id} className="rpg-card rpg-comp" data-element={sp.element} data-rarity={sp.rarity}><img src={sp.image} loading="lazy" alt=""/><h3>{petName(sp,locale)}</h3><p>{tr(sp.element)} · {tr(sp.role)} · {tr(sp.rarity)}</p><span>{data.companions.some(c=>c.petId===sp.id)?add(11):'—'}</span></article>):data.companions.map(c=>{
  const sp=speciesById(c.petId),inTeam=data.team.includes(c.id),stage=c.evolution;
  return <article className="rpg-card rpg-comp" key={c.id} data-element={c.element} data-rarity={c.rarity} data-team={inTeam}>
   <img alt="" src={sp?evolutionImage(sp,stage).path:undefined} loading="lazy"/><h3>{cname(c)}</h3>
   <small>{tr(c.element)} · {tr(c.role)} · {tr(c.rarity)}</small>
   <p>{info(tr('level'),c.level)} {info(tr('evolution'),stage+'/4')} {info(tr('power'),n(c.power))}</p>
   <p>{n(c.xp)} XP {stage<4?' / '+n(xpThresholds[GATES[stage]-1]):' / '+n(xpThresholds[99])}</p><p>{['attack','strike','heal','ward','ultimate'].map(k=><span key={k} className="rpg-chip">{skillName(c.petId,k,locale)}</span>)}</p>
   <div className="rpg-buttons">
    {button(inTeam?add(1):add(2),{type:'team',ids:inTeam?data.team.filter(id=>id!==c.id):[...data.team,c.id]},!c.name||(inTeam?data.team.length<=1:data.team.length>=3))}
    {stage<4&&button(tr('evolve'),{type:'evolve',companionId:c.id},c.level<GATES[stage]||(inv.cores[c.element]?.[stage]??0)<1)}
    <button type="button" aria-pressed={target?.id===c.id} onClick={()=>setSelectedComp(c.id)}>{tr('choose')}</button>
   </div>
  </article>;
 })}{!encyclopedia&&!data.companions.length&&<p>{add(10)}</p>}</div></>;
 if(panel==='inventory'){
  const q=fixedInt(dismantleQty,1,100),expq=fixedInt(xpQty,1,Math.min(100,inv.xpCores));
  const stage=target?.evolution??0,xpcap=target?xpThresholds[Math.min(70,GATES[stage]??100)-1]:0;
  return <><div className="rpg-buttons">{nav('collection')}{nav('market')}{nav('merchant')}</div><div className="rpg-form">{info(tr('shards'),n(inv.shards))}{info(tr('xpCore'),n(inv.xpCores))}{compPicker}<label>{tr('qty')}<input type="number" min={1} max={Math.min(100,Math.max(1,inv.xpCores))} inputMode="numeric" step={1} value={xpQty} onChange={e=>setXpQty(e.target.value)}/></label>{button(tr('useXP'),{type:'useXP',companionId:target?.id,qty:expq??1},expq===null||!target||target.xp>=xpcap)}<label>{tr('dismantle')} · {tr('qty')}<input type="number" min={1} max={100} step={1} inputMode="numeric" value={dismantleQty} onChange={e=>setDismantleQty(e.target.value)}/></label></div>
  <div className="rpg-core-grid">{ELEMENTS.flatMap(e=>TIERS.map((tier,i)=>{
   const available=inv.cores[e]?.[i]??0,convert=q!==null&&available>=q;
   return <article key={e+i} className="rpg-card" data-element={e} data-rarity={tier}>
    <h3 className="rpg-core-title"><span className="rpg-core-gem" aria-hidden/>{tr(e)} · {tr(tier)}</h3><p className="rpg-core-quantity">{n(available)} <small>{tr('core')}</small></p>
    {i<3&&button(tr('forge')+' 3 → 1',{type:'fuse',element:e,tier:i},available<3)}
    {button(tr('dismantle')+(q===null?'':' → '+n(q*[1,3,9,27][i])+' '+tr('xpCore')),{type:'dismantle',element:e,tier:i,qty:q??1},!convert)}
   </article>;
  }))}</div></>;
 }
 if(panel==='quests'){
  const entries=questEntries(data) as QuestEntry[],shown=filterQuests(entries,questFilter) as QuestEntry[],visibility=(id:string,value:QuestVisibility)=>{void dispatch({type:'questVisibility',id,visibility:value})};
  const filters=['all','tracked','completed','incomplete','hidden'] as const;
  return <div className="rpg-quest-journal"><nav className="rpg-quest-filters" aria-label={tr('openJournal')}>{filters.map(f=><button type="button" key={f} data-quest-filter={f} aria-pressed={questFilter===f} onClick={()=>setQuestFilter(f)}>{tr('quest'+f[0].toUpperCase()+f.slice(1))} <b>{filterQuests(entries,f).length}</b></button>)}</nav>
  {!shown.length&&<p className="rpg-quest-empty" data-quest-empty>{tr('questEmpty')}</p>}
  {shown.find(q=>q.kind==='starter')&&<StarterJournal starter={data.starter} entry={shown.find(q=>q.kind==='starter')!} tr={tr} level={data.companions.find(c=>c.id===data.starter?.companionId)?.level} busy={blocked} onVisibility={visibility} onNavigate={onNavigate}/>}
  <div className="rpg-grid">{shown.filter(q=>q.kind!=='starter').map(q=><article className="rpg-card" data-quest-id={q.id} key={q.id} data-state={q.claimed?'done':q.complete?'ready':'locked'}><h3>{tr(q.title)}</h3><QuestStatus entry={q} tr={tr}/><p>{q.progress} / {q.target}</p><progress max={q.target} value={q.progress}/><p>{rewardLine(q.xp??0,q.shards??0)} · {tr('core')} ×1</p>{button(tr(q.claimed?'claimed':'claim'),{type:'quest',id:q.id},q.claimed||!q.complete)}<QuestVisibilityControls entry={q} tr={tr} busy={blocked} onVisibility={visibility}/></article>)}</div>
  </div>;
 }
 if(panel==='mail'){
  const chosen=data.mail.find(m=>m.id===selectedMailId),hasRewards=(m:Mail)=>Number(m.payload.shards??0)>0||Number(m.payload.core?.qty??0)>0;
  const stamp=(m:Mail)=>Number.isFinite(m.createdAt)?new Intl.DateTimeFormat(locale,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(m.createdAt):'';
  const openMail=(m:Mail)=>{setSelectedMailId(m.id);if(!m.read&&!busy)void dispatch({type:'readMail',id:m.id});};
  return <div className="rpg-mail-shell" data-letter-open={!!chosen}>
   <aside className="rpg-mail-list" aria-label={tr('mailInbox')}>
    <div className="rpg-mail-list-head"><h3>{tr('mailInbox')}</h3><span className="rpg-chip">{data.mail.filter(m=>!m.read).length} {tr('mailUnread')}</span></div>
    {!data.mail.length&&<p>{tr('mailEmpty')}</p>}
    {data.mail.map(m=><button type="button" className="rpg-mail-entry" key={m.id} data-read={!!m.read} data-attachment={hasRewards(m)&&!m.claimed} aria-pressed={chosen?.id===m.id}
      aria-label={tr('mail_'+m.kind)+' · '+tr(m.read?'mailRead':'mailUnread')} onClick={()=>openMail(m)} disabled={busy&&!m.read}>
      <span className="rpg-mail-indicator">{m.read?'✉':'✦'}</span><span><strong>{tr('mail_'+m.kind)}</strong><small>{stamp(m)}</small></span>
      {hasRewards(m)&&!m.claimed&&<span className="rpg-mail-attachment" aria-label={tr('mailAttachments')}>◇</span>}
    </button>)}
    <button type="button" className="rpg-secondary" disabled={busy} onClick={()=>void refresh()}>{tr('refresh')}</button>
   </aside>
   <section className="rpg-mail-detail" aria-label={chosen?tr('mail_'+chosen.kind):tr('selectMail')}>
    {chosen?<><button type="button" className="rpg-secondary rpg-mail-back" onClick={()=>setSelectedMailId('')}>{tr('back')}</button>
     <header><h2>{tr('mail_'+chosen.kind)}</h2><small>{stamp(chosen)} · {tr(chosen.read?'mailRead':'mailUnread')}</small></header>
     <p>{tr('mailBody_'+chosen.kind)}</p>
     {chosen.payload.item&&<p className="rpg-mail-summary">{itemLabel(chosen.payload.item)} × {n(chosen.payload.qty??1)}</p>}
     {chosen.payload.stage!==undefined&&info(tr('evolution'),chosen.payload.stage)}
     {chosen.payload.companion&&data.companions.some(c=>c.id===chosen.payload.companion)&&<p>{cname(data.companions.find(c=>c.id===chosen.payload.companion)!)}</p>}
     <div className="rpg-mail-rewards"><h3>{tr('mailAttachments')}</h3>
      {hasRewards(chosen)?<>
       {Number(chosen.payload.shards??0)>0&&<p className="rpg-mail-reward"><span className="rpg-core-gem" aria-hidden/><strong>+{n(chosen.payload.shards!)}</strong>{tr('shards')}</p>}
       {chosen.payload.core&&chosen.payload.core.qty>0&&<p className="rpg-mail-reward"><span className="rpg-core-gem" aria-hidden/>{itemLabel('core:'+chosen.payload.core.element+':'+chosen.payload.core.tier)} <strong>× {n(chosen.payload.core.qty)}</strong></p>}
       {button(tr(chosen.claimed?'claimed':'claim'),{type:'claimMail',id:chosen.id},chosen.claimed)}
      </>:<p>{tr('mailNoAttachments')}</p>}
     </div></>:<div className="rpg-mail-empty"><span aria-hidden>✉</span><h3>{tr('selectMail')}</h3></div>}
   </section>
  </div>;
 }

 if(panel==='market'){
  const validQty=fixedInt(qty,1,Math.min(100,count(item))),validPrice=fixedInt(price,1,1000000),open=data.market??[];
  return <><div className="rpg-buttons">{info(tr('shards'),n(inv.shards))}{info(tr('own'),open.filter(l=>l.mine).length+'/20')}<button type="button" disabled={busy} onClick={()=>void refresh()}>{tr('refresh')}</button></div>
   <p>{tr('marketNote')}</p>
   <form className="rpg-form" onSubmit={e=>{e.preventDefault();if(!blocked&&validQty!==null&&validPrice!==null)void dispatch({type:'list',item,qty:validQty,price:validPrice});}}>
    <label>{tr('item')}<select value={item} onChange={e=>{setItem(e.target.value);setQty('1')}} disabled={busy}>{itemTypes.map(id=><option key={id} value={id}>{itemLabel(id)} ({n(count(id))})</option>)}</select></label>
    <label>{tr('qty')}<input value={qty} onChange={e=>setQty(e.target.value)} inputMode="numeric" type="number" min={1} max={Math.max(1,Math.min(100,count(item)))} step={1}/></label>
    <label>{add(15)}<input value={price} onChange={e=>setPrice(e.target.value)} inputMode="numeric" type="number" min={1} max={1000000} step={1}/></label>
    <button type="submit" disabled={blocked||validQty===null||validPrice===null||open.filter(l=>l.mine).length>=20}>{tr('list')}</button>
   </form>{!open.length&&<p>{add(9)}</p>}
   <div className="rpg-grid">{open.map(l=><article className="rpg-card" key={l.id}><h3>{itemLabel(l.item)}</h3><p>{info(tr('qty'),l.qty)} {info(add(15),n(l.price)+' '+tr('shards'))}</p>
    {l.mine?button(tr('cancel'),{type:'cancel',listingId:l.id},count(l.item)+l.qty>1000000):button(tr('buy'),{type:'buy',listingId:l.id},inv.shards<l.price||count(l.item)+l.qty>1000000)}
   </article>)}</div></>;
 }
 if(panel==='calendar'){
  const next=data.calendar.next,can=data.calendar.ready,last=next===1?7:next-1;
  return <><div className="rpg-calendar">{[0,0,1,0,1,0,2].map((tier,i)=><article key={i} className="rpg-card" aria-current={next===i+1?'step':undefined}><h3>{add(14)} {i+1}</h3><p>{tr(data.companions.find(c=>c.id===data.team[0])?.element??'core')} · {tr(TIERS[tier])}</p><p>{10+i*2} {tr('shards')}</p><small>{!can&&last===i+1?tr('claimed'):next===i+1?tr(can?'ready':'locked'):'—'}</small></article>)}</div>{button(tr(can?'claim':'claimed'),{type:'calendar'},!can||!data.team.length)}</>;
 }
 if(panel==='merchant')return <>{info(tr('shards'),n(inv.shards))}<div className="rpg-core-grid">{ELEMENTS.map(el=><article className="rpg-card" key={el} data-element={el}><h3 className="rpg-core-title"><span className="rpg-core-gem" aria-hidden/>{tr(el)} · {tr('common')}</h3><p>32 {tr('shards')}</p>{button(tr('buy'),{type:'merchant',element:el},inv.shards<32||(inv.cores[el]?.[0]??0)>=1000000)}</article>)}</div></>;
 if(panel==='profile')return <><div className="rpg-buttons">{nav('collection')}{nav('quests')}{nav('inventory')}</div>
  <div className="rpg-card"><h3>{tr('summoner')}</h3>{info(tr('level'),data.summoner.level)} {info(tr('power'),n(data.summoner.power))} {info(tr('xp'),n(data.summoner.xp))}
   <p>{info(tr('teamPower'),n(data.teamPower))} {info(tr('collection'),data.companions.length)} {info(tr('shards'),n(inv.shards))}</p>
  </div>
  <h3>{tr('statistics')}</h3><div className="rpg-grid">{Object.entries(data.stats).map(([key,v])=><article className="rpg-card" key={key}><small>{key in statLabels?add(statLabels[key]):tr(otherStatLabels[key]??'statistics')}</small><h3>{n(v)}</h3></article>)}</div>
  <h3>{tr('achievements')}</h3><div className="rpg-buttons">{data.achievements.map(a=><span className="rpg-chip" key={a}>◆ {a==='firstVictory'?add(16):['floor5','floor10','floor15'].includes(a)?tr('floor')+' '+a.slice(5):tr(a)===a?tr('legacyAchievement'):tr(a)}</span>)}</div>
 </>;
 return null;
}
