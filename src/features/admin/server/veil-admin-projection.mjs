const iso = x => x && Number.isFinite(Number(x)) ? new Date(Number(x)).toISOString() : null;
const n=(x)=>Number.isFinite(Number(x))?Math.max(0,Number(x)):0;
const text=(x,max=300)=>typeof x==='string'?x.slice(0,max):'';
const playerIdOk=id=>typeof id==='string'&&(/^(?:player_[a-f0-9]{64}|[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/i).test(id);
const titles = {granite:'Granite','forest-hare':'Lior','sand-lizard':'Saar','river-spirit':'Naya','mushroom-guardian':'Mirro','coal-salamander':'Kald','ice-owl':'Veira','sky-ray':'Errin',aurelia:'Aurelia','crystal-fox':'Luma','thunder-ram':'Torven','iron-scarab':'Karb','moss-turtle':'Tavi','ice-serpent':'Siver','dream-moth':'Somna','thunder-kirin':'Kairen','grove-guardian':'Elvar','sea-leviathan':'Morvein','time-weaver':'Telis','solar-lion':'Soren',demoness:'Velaria',angel:'Elira','shadow-assassin':'Noxar','astral-golem':'Arcten','abyss-lord':'Varen'};
export function projectReport(report,params={}) {
 if(report?.schemaVersion!==1 || !Array.isArray(report.games)) throw Error('invalid_report');
 const game=report.games.find(x=>x.id==='beyond-the-veil');
 if(!game || !Array.isArray(game.users) || !game.totals) throw Error('unavailable');
 const checked=iso(report.checkedAt); if(!checked)throw Error('invalid_report_time');
 const players=game.users.filter(u=>playerIdOk(u.playerId));
 const row=u=>({playerId:u.playerId,online:!!u.online,visits:n(u.visits),activeSeconds:n(u.activePlaySeconds),completedMissions:n(u.completedMissions),companions:n(u.collectionSize),lastSeen:iso(u.lastSeen),suspended:!!u.banned,revision:n(u.revision),identityKind:u.identityKind==="wallet"?"Verified wallet":"Guest",walletVerified:!!u.walletVerified});
 if(params.playerId){
  if(!playerIdOk(params.playerId))throw Error('invalid_player');
  const u=players.find(x=>x.playerId===params.playerId);if(!u)throw Error('not_found');
  const col=Array.isArray(u.collection)?u.collection:[];
  const collection=col.map(c=>({species:text(c.species,64),name:titles[c.species]??text(c.species,64),bondBP:Math.min(10000,n(c.bondBP)),archived:!!c.archived,acquiredAt:iso(c.acquiredAt),source:c.revoked?"revoked":c.audit?.adjustmentCount?"administrator adjusted":c.audit?.fixtureSeed?'fixture/test':'game ledger',review:c.reviewHold||c.revoked?"held":c.audit?.eligibleForManualReview?'eligible for manual review':c.reviewStatus?'held / check proof':'not eligible'}));
  const evidence=col.flatMap(c=>(Array.isArray(c.audit?.history)?c.audit.history:[]).map(e=>({type:text(e.kind,80),at:iso(e.at),details:[text(c.species,64),text(e.mission,64),text(e.storyId,64),Number.isFinite(e.toBondBP)?'Bond '+(e.toBondBP/100).toFixed(2)+'%':''].filter(Boolean).join(' · '),source:e.mock?'mock/test':'game ledger'}))).sort((a,b)=>String(b.at).localeCompare(String(a.at))).slice(0,100);
  const issues=[...(Array.isArray(u.accountIssues)?u.accountIssues:[]),...col.flatMap(c=>Array.isArray(c.audit?.issues)?c.audit.issues:[])].map(x=>text(x,250)).filter(Boolean).slice(0,100);
  return {player:row(u),energy:n(u.energy),points:n(u.summonPoints),collection,evidence,audit:[],freeSummons:n(u.freeSummons),dailyRewards:n(u.dailyRewards),summons:n(u.summons),review:u.reviewHold||issues.length?'held':col.some(c=>c.audit?.eligibleForManualReview)?'eligible for manual review':'not eligible',reviewNotes:u.reviewHold?["Review held by administrator",...issues]:issues.length?issues:['Only authoritative ledger can establish genuine story completion; no NFT mint action.']};
 }
 const q=typeof params.q==='string'?params.q.toLowerCase().slice(0,80):'';
 const online=params.online??'all'; if(!['all','online','offline'].includes(online))throw Error('invalid_filter');
 const limit=Math.min(100,Math.max(1,Number(params.limit)||20)),offset=Math.max(0,Math.min(1000000,Number(params.offset)||0));
 const filtered=players.filter(u=>(!q||u.playerId.includes(q))&&(online==='all'||!!u.online===(online==='online'))).sort((a,b)=>Number(b.lastSeen||0)-Number(a.lastSeen||0));
 const t=game.totals;
 return {generatedAt:checked,fixture:false,summary:{players:n(t.players),online:n(t.online),visits:n(t.visits),activeSeconds:n(t.activePlaySeconds),completedMissions:n(t.completedMissions),companions:n(t.companions),completedStories:n(t.archived),heldReviews:Math.max(0,n(t.pendingManualReviews)-n(t.eligibleManualReviews)),dailyRewards:n(t.dailyRewards),summons:n(t.summons)},onlineWindowMs:n(report.onlineWindowMs),total:filtered.length,players:filtered.slice(offset,offset+limit).map(row),canManage:false};
}


