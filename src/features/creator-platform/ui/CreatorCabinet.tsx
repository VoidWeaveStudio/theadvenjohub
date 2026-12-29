"use client";
import {useState,useEffect,useRef,type FormEvent} from "react";
import Link from "next/link";
import {useAuth} from "@/core/auth/AuthProvider";
import {useLanguage} from "@/core/i18n/LanguageContext";
import {creatorCopy} from "./copy";
import {creatorPath,creatorRequest,ownerScope,validSlug,priceLabel,localizedDescription,formatDate,type CabinetData,type CreatorProfile} from "./client";
import {CreatorPage,Panel,Status,Field,Fees,Empty,Loading,ErrorNotice,TestNotice} from "./components";
import {useCreatorQuery} from "./useCreatorQuery";
import {Gamepad2,Layers3,Plus,UserRound,ShieldCheck,WalletCards,ChartNoAxesCombined,Receipt} from "lucide-react";
const input="input-field w-full",button="btn-primary px-4 py-2.5 text-sm font-medium";
function Application({changed}:{changed:()=>void}){
 const {language}=useLanguage(),c=creatorCopy(language),[name,setName]=useState(""),[slug,setSlug]=useState(""),[github,setGithub]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState<unknown>(null);
 const live=useRef(true);useEffect(()=>{live.current=true;return()=>{live.current=false}},[]);
 const submit=async(e:FormEvent)=>{e.preventDefault();setError(null);const handle=github.trim().replace(/^https:\/\/github\.com\//i,"").replace(/\/$/,"");if(!name.trim()||!validSlug(slug)||!/^[-A-Za-z0-9]{1,39}$/.test(handle)){setError(new Error("invalid"));return}setBusy(true);try{await creatorRequest(creatorPath.me,{method:"POST",body:{slug,displayName:name.trim(),githubHandle:handle}});if(live.current)changed()}catch(e){if(live.current)setError(e)}finally{if(live.current)setBusy(false)}};
 return <Panel title={c("apply")}><p className="text-sm text-text-secondary mb-5">{c("applyHint")}</p><form onSubmit={submit} data-creator-application-form className="space-y-4"><div className="grid sm:grid-cols-2 gap-3"><Field label={c("displayName")}><input className={input} required maxLength={80} value={name} onChange={e=>setName(e.target.value)} data-creator-publisher-name/></Field><Field label={c("slug")} hint="a-z, 0-9, -"><input className={input} required maxLength={64} value={slug} onChange={e=>setSlug(e.target.value.toLowerCase())} data-creator-publisher-slug/></Field></div><Field label={c("github")} hint="https://github.com/username"><input className={input} required maxLength={100} value={github} onChange={e=>setGithub(e.target.value)} data-creator-github/></Field>{!!error&&<ErrorNotice error={error}/>}<button className={button} disabled={busy}>{busy?c("loading"):c("apply")}</button></form></Panel>
}
function PublisherStatus({profile}:{profile:CreatorProfile}){
 const {language}=useLanguage(),c=creatorCopy(language),approved=profile.status==="verified"||profile.status==="approved";
 return <Panel title={c("publisher")} aside={<Status status={profile.status}/>}>
  <div className="flex gap-4 items-start"><div className="rounded-xl bg-primary/10 text-primary p-3 flex-shrink-0"><UserRound size={26}/></div><div className="min-w-0"><h3 className="font-bold text-lg break-words">{profile.displayName}</h3><p className="text-text-secondary text-sm break-all">@{profile.githubHandle}</p><p className="mt-1 text-xs text-text-muted">{profile.slug}</p></div></div>
  <div className="mt-4 space-y-3 text-sm"><div className="flex justify-between gap-2"><span>{c("ownership")}</span><Status status={approved?"verified":profile.status}/></div><div className="flex justify-between gap-2"><span>{c("payoutWallet")}</span><Status status={profile.payoutStatus}/></div>{profile.reason&&<div className="border-t border-border pt-2"><strong>{c("reason")}</strong><p className="text-text-secondary whitespace-pre-wrap break-words">{profile.reason}</p></div>}</div>
  {!approved&&<p className="text-sm text-text-secondary mt-4">{c("pendingPublisher")}</p>}
 </Panel>
}
type AmountRow={symbol?:string;currency?:string;grossAtomic?:string;creatorAtomic?:string;feeAtomic?:string;amountAtomic?:string;count?:number;kind?:string;id?:string;status?:string;projectTitle?:string;createdAt?:string};
type SummaryResponse={rows?:AmountRow[];orders?:AmountRow[];sales?:AmountRow[];totals?:AmountRow[];fixture?:boolean;unavailable?:boolean};
function MoneyPanel({path,title}:{path:string;title:string}){
 const {language}=useLanguage(),c=creatorCopy(language),q=useCreatorQuery<SummaryResponse>(path),rows=q.data?.totals??q.data?.rows??q.data?.sales??q.data?.orders??[];
 return <Panel title={title}><TestNotice fixture={q.data?.fixture}/>{q.loading?<Loading/>:q.error||q.data?.unavailable?<p className="text-text-secondary text-sm">{c("paymentNotReady")}</p>:rows.length?<div className="space-y-2">{rows.map((v,i)=><article key={v.id??i} className="border border-border rounded-lg p-3 text-sm"><strong>{v.projectTitle??v.symbol??v.currency??"—"}</strong><div className="text-text-secondary mt-1 break-all">{v.grossAtomic??v.amountAtomic??"—"} {v.symbol??v.currency??""} atomic</div>{v.creatorAtomic&&<p>{c("publisher")}: {v.creatorAtomic}</p>}{v.feeAtomic&&<p>{c("platformFee")}: {v.feeAtomic}</p>}{v.status&&<Status status={v.status}/>}</article>)}</div>:<Empty/>}</Panel>
}
function CabinetSession(){
 const {language}=useLanguage(),c=creatorCopy(language),q=useCreatorQuery<CabinetData>(creatorPath.me),profile=q.data?.profile;
 const approved=profile?.status==="verified"||profile?.status==="approved";
 const [tab,setTab]=useState<"projects"|"sales"|"analytics"|"donate">("projects");
 return <CreatorPage title={c("cabinet")} subtitle={c("subtitle")}><TestNotice fixture={q.data?.fixture}/><div className="grid lg:grid-cols-[280px_1fr] gap-4 items-start">
  <aside className="space-y-4"><Fees/>{profile&&<PublisherStatus profile={profile}/>}<Link href="/profile" className="text-primary text-sm inline-block">{c("back")}</Link></aside>
  <div className="space-y-4">{q.loading?<Panel><Loading/></Panel>:q.error?<Panel><ErrorNotice error={q.error} refresh={q.refresh}/></Panel>:!profile?<Application changed={q.refresh}/>:<>
   <div role="tablist" className="flex flex-wrap gap-2 border border-border p-2 rounded-xl bg-surface">{(["projects","sales","analytics","donate"] as const).map(t=><button type="button" role="tab" aria-selected={tab===t} key={t} onClick={()=>setTab(t)} className={"rounded-lg px-3 py-2 text-sm "+(t===tab?"bg-primary/10 text-primary font-semibold":"text-text-secondary hover:bg-surface-elevated")}>{c(t)}</button>)}</div>
   {tab==="projects"&&<Panel title={c("projects")} aside={approved?<Link href="/creator/projects/new" className={button+" inline-flex items-center gap-2"}><Plus size={16}/>{c("create")}</Link>:undefined}>{q.data?.projects?.length?<div className="grid sm:grid-cols-2 gap-3">{q.data.projects.map(p=><article key={p.id} className="rounded-xl border border-border bg-surface-elevated p-4 space-y-3 min-w-0" data-creator-project={p.slug}><div className="flex items-center justify-between gap-2"><div className="bg-primary/10 p-2 rounded text-primary">{p.type==="game"?<Gamepad2 size={20}/>:<Layers3 size={20}/>}</div><Status status={p.status}/></div><h3 className="font-semibold break-words">{p.title}</h3><p className="text-sm text-text-secondary line-clamp-2">{localizedDescription(p.description,language)}</p><p className="text-xs text-text-muted break-all">{p.repo}</p><div className="flex justify-between items-center gap-2"><span className="text-sm">{p.accessKind==="free"?c("free"):priceLabel(p)??c("notAvailable")}</span><Link className="btn-secondary text-xs px-3 py-2" href={"/creator/projects/"+p.id}>{c("edit")}</Link></div></article>)}</div>:<Empty message={approved?c("noProjects"):c("pendingPublisher")}/>}</Panel>}
   {tab==="sales"&&<MoneyPanel path={creatorPath.sales} title={c("sales")}/>}
   {tab==="analytics"&&<MoneyPanel path={creatorPath.analytics} title={c("analytics")}/>}
   {tab==="donate"&&<MoneyPanel path={creatorPath.donations} title={c("donate")}/>}
  </>}</div></div></CreatorPage>
}
export default function CreatorCabinet(){
 const {language}=useLanguage(),c=creatorCopy(language),auth=useAuth(),scope=ownerScope(auth);
 if(auth.isLoading)return <CreatorPage title={c("cabinet")}><Loading/></CreatorPage>;
 if(!scope)return <CreatorPage title={c("connect")} subtitle={auth.walletMismatch?c("walletMismatch"):c("connectHint")}><Panel><Link href="/" className="btn-secondary px-4 py-2">{c("back")}</Link></Panel></CreatorPage>;
 return <CabinetSession key={scope}/>;
}
