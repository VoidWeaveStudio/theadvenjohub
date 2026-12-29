"use client";

import {useEffect,useState} from "react";
import {Alert,Badge,Empty,Panel,SearchInput,Stat,formatDate,formatNumber} from "./AdminKit";

type Activity={id:string|null;kind:string|null;startedAt:string|null;endsAt:string|null;hours:number|null;boosted:boolean;pendingSettlement:boolean};
type Pet={id:string|null;species:string|null;world:string|null;acquiredAt:string|null;syncBP:number;archived:boolean;activity:Activity|null;shards:number;completed:number;reviewStatus:string|null};
type Account={id:string;kind:"guest"|"wallet";wallet:string|null;siteUserId:string|null;banned:boolean|null;linkedAt:string|null;createdAt:string|null;updatedAt:string|null;version:number;revision:number;activePetId:string|null;energy:number;summonPoints:number;freeAttempts:number;collection:Pet[];issues:string[]};
type Rejection={status:number;error:string;count:number};
type EventRow={id:string;petId:string|null;kind:string|null;at:string|null;details:Record<string,string|number|boolean>};
type Receipt={signature:string;amountAtomic:string;status:string;blockTime:string|null;verifiedAt:string|null};
type Payment={id:string;petId:string;activityId:string;action:string;payer:string;mint:string;recipient:string;amountAtomic:string;usdCents:number;decimals:number;priceUsd:string|null;issuedAt:string|null;expiresAt:string|null;state:string;receipt:Receipt|null;signing:{state:string;signature:string|null;submittedAt:string|null;expiresAt:string|null}|null};
type LinkCounts={pending:number;rejected:number};
type SigningCounts={signing:number;submitted:number;lateSubmitted:number};
type List={generatedAt:string;summary:Record<string,number>;linkRequests:LinkCounts|null;signings:SigningCounts|null;rejectionReasons:Rejection[];total:number;offset:number;limit:number;accounts:Account[]};
type Detail={generatedAt:string;account:Account;counts:{events:number;payments:number;rejected:number};linkRequests:LinkCounts|null;signings:SigningCounts|null;eventOffset:number;paymentOffset:number;events:EventRow[];recentOperations:{id:string;status:number;error:string|null;at:string|null}[];rejectionReasons:Rejection[];payments:Payment[]};
const endpoint="/api/admin/beyond-the-veil",size=25;
const dash=(x:string|number|null|undefined)=>x??"—";
const bp=(n:number)=>(n/100).toFixed(2)+"%";
const money=(n:number)=>"$"+(n/100).toFixed(2);
async function read<T>(params:URLSearchParams,signal:AbortSignal):Promise<T>{
 const r=await fetch(endpoint+"?"+params.toString(),{credentials:"include",cache:"no-store",signal});
 if(!r.ok)throw Error(r.status===401||r.status===403?"Administrator sign-in required.":r.status===404?"Account not found.":r.status===400?"Enter an exact account UUID or wallet address.":"Beyond the Veil statistics unavailable.");
 return r.json();
}
const scroll=(content:React.ReactNode)=><div className="ga-scroll">{content}</div>;
function Rejections({rows}:{rows:Rejection[]}){
 return rows.length?scroll(<table className="a-table ga-table"><thead><tr><th>HTTP status</th><th>Server rejection</th><th>Count</th></tr></thead><tbody>{rows.map(x=><tr key={x.status+":"+x.error}><td>{x.status}</td><td>{x.error}</td><td>{formatNumber(x.count)}</td></tr>)}</tbody></table>):<Empty>No recorded rejected operations.</Empty>;
}
function ActivityView({a}:{a:Activity|null}){
 if(!a)return <>—</>;
 return <><b>{dash(a.kind)}</b>{a.boosted&&<Badge tone="info">Boosted</Badge>}<div>Ends: {formatDate(a.endsAt)}</div>{a.pendingSettlement&&<Badge tone="warn">Awaiting settlement</Badge>}</>;
}
export function AdminBtvPanel({refreshKey}:{refreshKey:number}){
 const [query,setQuery]=useState(""),[search,setSearch]=useState(""),[page,setPage]=useState(0),[revision,setRevision]=useState(0),[list,setList]=useState<List|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const [selected,setSelected]=useState<string|null>(null),[eventOffset,setEventOffset]=useState(0),[paymentOffset,setPaymentOffset]=useState(0),[detail,setDetail]=useState<Detail|null>(null),[detailError,setDetailError]=useState("");
 useEffect(()=>{const controller=new AbortController();setLoading(true);setError("");setList(null);read<List>(new URLSearchParams({q:search,limit:String(size),offset:String(page*size)}),controller.signal).then(v=>{if(!controller.signal.aborted)setList(v)}).catch(e=>{if(!controller.signal.aborted)setError(e.message)}).finally(()=>{if(!controller.signal.aborted)setLoading(false)});return ()=>controller.abort()},[search,page,refreshKey,revision]);
 useEffect(()=>{setDetail(null);setDetailError("");if(!selected)return;const controller=new AbortController();read<Detail>(new URLSearchParams({id:selected,eventOffset:String(eventOffset),paymentOffset:String(paymentOffset)}),controller.signal).then(v=>{if(!controller.signal.aborted)setDetail(v)}).catch(e=>{if(!controller.signal.aborted)setDetailError(e.message)});return ()=>controller.abort()},[selected,eventOffset,paymentOffset,refreshKey,revision]);
 const pick=(id:string)=>{setSelected(id);setEventOffset(0);setPaymentOffset(0)};
 const s=list?.summary;
 return <>
  <Panel title="Beyond the Veil · live beta" actions={<Badge tone="info">Read only</Badge>}>
   <p className="a-dim">Server database and transaction ledger. No player editing, deletion, wallet connection or payment action is available here.</p>
   <p className="a-dim">A recent save is not proof of current online status. A rejected action or integrity indicator is a review signal, not proof of cheating.</p>
   {s&&<><div className="a-grid a-grid-4">
    <Stat label="Accounts" value={formatNumber(s.accounts)}/><Stat label="Wallet linked" value={formatNumber(s.linked)}/><Stat label="New / 24h" value={formatNumber(s.new_24h)}/><Stat label="Saved / 24h" value={formatNumber(s.saved_24h)}/>
    <Stat label="Companions" value={formatNumber(s.companions)}/><Stat label="Completed missions" value={formatNumber(s.completed)}/><Stat label="Rejected operations" value={formatNumber(s.rejected)} tone="warn"/><Stat label="Open quotes" value={formatNumber(s.open_payments)}/>
    <Stat label="Applied paid boosts" value={formatNumber(s.paid_boosts)} tone="good"/><Stat label="Payments needing review" value={formatNumber(s.payment_reviews)} tone="warn"/>{list?.linkRequests&&<><Stat label="Pending wallet links" value={formatNumber(list.linkRequests.pending)}/><Stat label="Rejected wallet links" value={formatNumber(list.linkRequests.rejected)}/></>}
    {list?.signings&&<><Stat label="Wallet signing" value={formatNumber(list.signings.signing)}/><Stat label="Submitted, awaiting receipt" value={formatNumber(list.signings.submitted)} tone="warn"/><Stat label="Late submission, awaiting receipt" value={formatNumber(list.signings.lateSubmitted)} tone="warn"/></>}
   </div><p className="a-dim">Checked: {formatDate(list?.generatedAt)}</p></>}
  </Panel>
  {error&&<Alert>{error}</Alert>}
  <Panel title="Integrity indicators (all accounts)"><Rejections rows={list?.rejectionReasons??[]}/><p className="a-dim">Exact replay attempts are not separately logged in this ledger.</p></Panel>
  <Panel title="Player accounts" actions={<button type="button" className="a-btn" onClick={()=>setRevision(v=>v+1)}>Refresh</button>}>
   <form className="ga-search" onSubmit={e=>{e.preventDefault();setPage(0);setSearch(query.trim())}}>
    <SearchInput value={query} onChange={setQuery} placeholder="Exact account UUID or wallet"/><button className="a-btn">Search</button><button type="button" className="a-btn" onClick={()=>{setQuery("");setSearch("");setPage(0)}}>Clear</button>
   </form>
   {loading?<Empty>Loading accounts…</Empty>:list?.accounts.length?scroll(<table className="a-table ga-table"><thead><tr><th>Account UUID</th><th>Wallet</th><th>Companions / sync</th><th>Current activity</th><th>Last saved</th><th>Review</th><th/></tr></thead><tbody>{list.accounts.map(a=><tr key={a.id}>
    <td><code>{a.id}</code><div className="a-dim">{a.kind==="wallet"?"Wallet linked":"Guest"}</div></td><td>{a.wallet?<code>{a.wallet}</code>:"—"}{a.banned&&<Badge tone="bad">Site banned</Badge>}</td>
    <td>{a.collection.length?a.collection.map((p,i)=><div key={p.id??i}>{dash(p.species)} · {bp(p.syncBP)}{p.archived?" · archived":""}</div>):"No companions"}</td>
    <td>{a.collection.filter(p=>p.activity).map((p,i)=><div key={p.id??i}>{dash(p.species)}: <ActivityView a={p.activity}/></div>)}</td><td>{formatDate(a.updatedAt)}</td><td>{a.issues.length?<Badge tone="warn">{a.issues.length} indicator(s)</Badge>:<Badge tone="neutral">No local flags</Badge>}</td>
    <td><button type="button" className="a-btn" onClick={()=>pick(a.id)}>Details</button></td></tr>)}</tbody></table>):<Empty>No matching accounts.</Empty>}
   {list&&<div className="ga-pager"><button className="a-btn" disabled={page===0} onClick={()=>setPage(v=>v-1)}>Previous</button><span>{list.total?list.offset+1+"–"+Math.min(list.offset+list.limit,list.total):"0"} of {formatNumber(list.total)}</span><button className="a-btn" disabled={(page+1)*size>=list.total||(page+1)*size>10000} onClick={()=>setPage(v=>v+1)}>Next</button></div>}
  </Panel>
  {selected&&<Panel title="Account details" actions={<button className="a-btn" onClick={()=>setSelected(null)}>Close</button>}>
   {detailError&&<Alert>{detailError}</Alert>}
   {!detail&&!detailError&&<Empty>Loading account…</Empty>}
   {detail&&<>
    <p><code>{detail.account.id}</code></p><p>Wallet: <code>{dash(detail.account.wallet)}</code> · linked {formatDate(detail.account.linkedAt)}</p>
    <p>Created {formatDate(detail.account.createdAt)} · saved {formatDate(detail.account.updatedAt)} · revision {detail.account.revision}</p>
    {detail.linkRequests&&<p>Wallet-link requests: {detail.linkRequests.pending} pending · {detail.linkRequests.rejected} rejected. Codes are never shown.</p>}
    {detail.signings&&<p>Unresolved payments: {detail.signings.signing} signing · {detail.signings.submitted} submitted · {detail.signings.lateSubmitted} late submitted.</p>}
    <div className="a-grid a-grid-4"><Stat label="Energy" value={detail.account.energy}/><Stat label="Summon points" value={detail.account.summonPoints}/><Stat label="Free summons" value={detail.account.freeAttempts}/><Stat label="Rejected operations" value={detail.counts.rejected} tone="warn"/></div>
    {detail.account.issues.length>0&&<Alert tone="warn"><ul>{detail.account.issues.map(x=><li key={x}>{x}</li>)}</ul></Alert>}
    <h3>Companions and current activity</h3>{detail.account.collection.length?scroll(<table className="a-table ga-table"><thead><tr><th>Companion</th><th>World</th><th>Sync</th><th>Acquired</th><th>Activity</th><th>Manual review</th></tr></thead><tbody>{detail.account.collection.map((p,i)=><tr key={p.id??i}><td>{dash(p.species)}{p.id===detail.account.activePetId&&<Badge tone="good">Selected</Badge>}<div className="a-dim">{dash(p.id)}</div></td><td>{dash(p.world)}</td><td>{bp(p.syncBP)}{p.archived?" · archived":""}</td><td>{formatDate(p.acquiredAt)}</td><td><ActivityView a={p.activity}/></td><td>{dash(p.reviewStatus)}</td></tr>)}</tbody></table>):<Empty>No companions yet.</Empty>}
    <h3>Operation rejections</h3><Rejections rows={detail.rejectionReasons}/>
    <h3>Recent operation ledger</h3>{detail.recentOperations.length?scroll(<table className="a-table ga-table"><thead><tr><th>At</th><th>Operation UUID</th><th>Status</th><th>Rejection</th></tr></thead><tbody>{detail.recentOperations.map(o=><tr key={o.id}><td>{formatDate(o.at)}</td><td><code>{o.id}</code></td><td>{o.status}</td><td>{dash(o.error)}</td></tr>)}</tbody></table>):<Empty>No operations recorded.</Empty>}
    <h3>Game event history</h3>{detail.events.length?scroll(<table className="a-table ga-table"><thead><tr><th>At</th><th>Event</th><th>Companion UUID</th><th>Details</th></tr></thead><tbody>{detail.events.map(e=><tr key={e.id}><td>{formatDate(e.at)}</td><td>{dash(e.kind)}</td><td><code>{dash(e.petId)}</code></td><td>{Object.entries(e.details).map(([k,v])=><div key={k}>{k}: {String(v)}</div>)}</td></tr>)}</tbody></table>):<Empty>No events recorded.</Empty>}
    <div className="ga-pager"><button className="a-btn" disabled={!eventOffset} onClick={()=>setEventOffset(v=>Math.max(0,v-50))}>Previous events</button><span>{detail.counts.events} total</span><button className="a-btn" disabled={eventOffset+50>=detail.counts.events||eventOffset+50>10000} onClick={()=>setEventOffset(v=>v+50)}>Next events</button></div>
    <h3>Payment intents and receipts</h3>{detail.payments.length?scroll(<table className="a-table ga-table"><thead><tr><th>Intent / activity</th><th>Action</th><th>Quote</th><th>State</th><th>Receipt</th></tr></thead><tbody>{detail.payments.map(p=><tr key={p.id}><td><code>{p.id}</code><div className="a-dim">Activity {p.activityId}</div><div>Pet {p.petId}</div></td><td>{p.action}</td><td>{money(p.usdCents)} · {p.amountAtomic} atomic units / {p.decimals} decimals<div>Expires {formatDate(p.expiresAt)}</div></td><td><Badge tone={p.state==="review_required"?"warn":p.state==="applied"?"good":"neutral"}>{p.state}</Badge></td><td>{p.receipt?<><code>{p.receipt.signature}</code><div>{p.receipt.status} · {formatDate(p.receipt.verifiedAt)}</div></>:p.signing?<><Badge tone="warn">{p.signing.state} · not verified</Badge>{p.signing.signature&&<div><code>{p.signing.signature}</code></div>}<div>{formatDate(p.signing.submittedAt??p.signing.expiresAt)}</div></>:"No receipt"}</td></tr>)}</tbody></table>):<Empty>No payment intents recorded.</Empty>}
    <div className="ga-pager"><button className="a-btn" disabled={!paymentOffset} onClick={()=>setPaymentOffset(v=>Math.max(0,v-30))}>Previous payments</button><span>{detail.counts.payments} total</span><button className="a-btn" disabled={paymentOffset+30>=detail.counts.payments||paymentOffset+30>10000} onClick={()=>setPaymentOffset(v=>v+30)}>Next payments</button></div>
   </>}
  </Panel>}
 </>;
}
