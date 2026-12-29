"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Search, GitBranch, ExternalLink, ShieldCheck, ShieldAlert, Ban, ImageOff, ChevronRight, X, AlertTriangle, SlidersHorizontal, Star, GitFork, CircleDot, Eye, CodeXml, ChevronLeft } from "lucide-react";
import { useLanguage } from "@/core/i18n/LanguageContext";
import type { Language } from "@/core/i18n/types";
import { libraryCopy, type LibraryCopy } from "./i18n";
import { repoCopy, coverageCopy, scanDateCopy, projectCopy, repoLabel, type Tag } from "./repository-copy";
import { pinnedRepositoryUrl, type LocalizedAudit, type RepositoryEntry, type RepositoryMeta } from "./repository-schema";
import { REVIEW_STATUSES, type ReviewStatus } from "./schema";
import CompactFilter from "./CompactFilter";
import { universalCopy, moreUniversalCopy, programmingCopy } from "./universal-copy";
import { kinds, repoLanguages, codeLanguages, repoMatchesQuery } from "./universal-resources";
import { RatingBadge, ItemFeedback, useRatingPage } from "./LibraryFeedback";

type Filters={query:string;category:string;technology:string;codeLanguage:string;tags:string[];status:ReviewStatus|"all";sort:"relevance"|"name"|"newest"};
const blank: Filters={query:"",category:"all",technology:"all",codeLanguage:"all",tags:[],status:"all",sort:"relevance"};
const fmt=(n:number,l:Language)=>new Intl.NumberFormat(l==="zh-tw"?"zh-TW":l).format(n);
const time=(s:string|null,l:Language,fallback:string)=>s?new Intl.DateTimeFormat(l==="zh-tw"?"zh-TW":l,{year:"numeric",month:"short",day:"numeric",timeZone:"UTC"}).format(new Date(s)):fallback;
function statsValue(m:RepositoryMeta,key:"stars"|"forks"|"openIssues"|"watchers",language:Language){return m[key]!==null?fmt(m[key]!,language):m.statsDisplay[key]?"≈"+m.statsDisplay[key]:null}
function statusText(s:ReviewStatus,t:LibraryCopy){return s==="static-reviewed"?t.reviewed:s==="review-required"?t.reviewRequired:t.blocked}
function Badge({status,t}:{status:ReviewStatus;t:LibraryCopy}){const Icon=status==="static-reviewed"?ShieldCheck:status==="review-required"?ShieldAlert:Ban;return <span className="dl-badge" data-review={status}><Icon size={13}/>{statusText(status,t)}</span>}
function AuditText({copy,language}:{copy:LocalizedAudit|null;language:Language}){
  if(!copy)return null;
  return <>{!copy[language]&&<small className="dl-muted">{repoCopy[language].originalAudit}: </small>}<span lang={copy[language]?language:"en"}>{copy[language]??copy.en}</span></>
}
function Thumbnail({meta,t,language}:{meta:RepositoryMeta;t:LibraryCopy;language:Language}){
  const [failed,setFailed]=useState(false);
  return meta.previewUrl&&!failed?<div className="dl-repo-preview"><img src={meta.previewUrl} alt={t.preview} loading="lazy" decoding="async" referrerPolicy="no-referrer" crossOrigin="anonymous" onError={()=>setFailed(true)}/></div>:<div className="dl-repo-preview dl-repo-no-preview"><ImageOff size={17}/><span>{failed?t.previewUnavailable:coverageCopy[language].noPreview}</span></div>
}
export function RepositoryCard({item,language,t,onOpen}:{item:RepositoryEntry;language:Language;t:LibraryCopy;onOpen:()=>void}){
  const {definition:d,meta:m}=item,c=projectCopy(d,language),u=repoCopy[language];
  return <article className="dl-card dl-compact-card dl-repository-card" data-repository-item={d.slug} data-review={m.status}>
    <Thumbnail key={m.previewUrl??d.slug} meta={m} t={t} language={language}/>
    <div className="dl-card-content">
      <div className="dl-card-kicker"><span className="dl-renderer-label">{repoLabel(d.category,language)}</span><Badge status={m.status} t={t}/></div>
      <h3>{d.name}</h3>
      {m.riskSeverity&&m.riskSeverity!=="requires-review"&&<p data-risk={m.riskSeverity} className={m.riskSeverity.startsWith("critical-")?"dl-risk-note dl-risk-critical":"dl-risk-note"}><ShieldAlert size={14}/>{repoLabel(m.riskSeverity,language)}</p>}
      {m.lifecycle&&m.lifecycle!=="candidate"&&<p className="dl-muted dl-lifecycle" data-lifecycle={m.lifecycle}>{repoLabel(m.lifecycle,language)}</p>}
      <p className="dl-resource-origin">{kinds[d.slug]==="course"?moreUniversalCopy[language][0]:universalCopy[language][kinds[d.slug] as "example"|"library"|"tool"|"project"]} · {m.repo.split("/")[0]}</p><p className="dl-description dl-compact-description">{c.description}</p>
      <p className="dl-compact-usecase"><b>{t.useCases}: </b>{c.useCase}</p>
      <p className="dl-muted dl-repository-tech">{d.technologies.join(" · ")}</p>
      {statsValue(m,"stars",language)!==null&&<span className="dl-muted dl-repository-stars"><Star size={13}/>GitHub · {t.stars}: {statsValue(m,"stars",language)}</span>}
      <RatingBadge itemId={"repo:"+d.slug} status={m.status}/><span className="dl-card-open-label" aria-hidden="true">{t.openCard}<ChevronRight size={15}/></span>
    </div>
    <button type="button" className="dl-card-open" aria-label={t.openCard+": "+d.name} aria-haspopup="dialog" onClick={onOpen}/>
  </article>
}
export function RepositoryDialog({item,language,t,selected,onTag,onClose}:{item:RepositoryEntry;language:Language;t:LibraryCopy;selected:string[];onTag:(tag:string)=>void;onClose:()=>void}){
  const {definition:d,meta:m}=item,c=projectCopy(d,language),u=repoCopy[language],ref=useRef<HTMLDialogElement>(null),closeRef=useRef<HTMLButtonElement>(null);
  useEffect(()=>{const dialog=ref.current;if(!dialog)return;const trigger=document.activeElement instanceof HTMLElement?document.activeElement:null;if(!dialog.open)dialog.showModal();closeRef.current?.focus({preventScroll:true});return()=>{if(dialog.open)dialog.close();if(trigger?.isConnected)trigger.focus({preventScroll:true})}},[]);
  const close=()=>{ref.current?.close();onClose()};
  const source=pinnedRepositoryUrl(m);
  return <dialog className="dl-detail-dialog" ref={ref} aria-labelledby="dl-repo-dialog-title" data-repository-dialog onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}>
    <div className="dl-dialog-inner">
      <header className="dl-dialog-header"><div><span className="dl-renderer-label">{repoLabel(d.category,language)}</span><h2 id="dl-repo-dialog-title">{d.name}</h2></div><button type="button" ref={closeRef} className="dl-dialog-close" onClick={close} aria-label={t.closeCard}><X size={22}/></button></header>
      <div className="dl-detail-body"><Thumbnail key={m.previewUrl??d.slug} meta={m} t={t} language={language}/>
        <div className="dl-card-content">
          <div className="dl-card-kicker"><Badge status={m.status} t={t}/><span className="dl-muted">{m.repo}</span></div>
          <p className="dl-description">{c.description}</p><div className="dl-usecase"><b>{t.useCases}</b><ul><li>{c.useCase}</li></ul></div>
          <p className="dl-muted">{u.technology}: {d.technologies.join(" · ")}</p>
          <div className="dl-card-tags">{d.tags.map(tag=><button type="button" key={tag} aria-pressed={selected.includes(tag)} onClick={()=>{close();onTag(tag)}}>#{repoLabel(tag,language)}</button>)}</div>
          <dl className="dl-repo-meta"><div><dt>{t.license}</dt><dd>{m.license??t.unknownDate}</dd></div><div><dt>{t.latestRelease}</dt><dd>{m.releaseTag??t.unknownDate}{m.releaseDate?" · "+time(m.releaseDate,language,t.unknownDate):""}</dd></div><div><dt>{u.commitDate}</dt><dd>{time(m.commitDate,language,t.unknownDate)}</dd></div><div><dt>{t.revision}</dt><dd>{m.commit?<code>{m.commit.slice(0,12)}</code>:t.unknownDate}</dd></div></dl>
          {m.licenseNote&&<p className="dl-muted">{typeof m.licenseNote==="string"?<>{language!=="en"&&<small className="dl-muted">{u.originalAudit}: </small>}<span lang="en">{m.licenseNote}</span></>:<AuditText copy={m.licenseNote} language={language}/>}</p>}
          {m.licenseNoteOriginal&&language!=="en"&&<details className="dl-muted"><summary>{u.originalAudit}</summary><p lang="en">{m.licenseNoteOriginal}</p></details>}
          {(["stars","forks","openIssues","watchers"] as const).some(key=>statsValue(m,key,language)!==null)&&<><div className="dl-metrics">{[{label:t.stars,value:statsValue(m,"stars",language),Icon:Star},{label:t.forks,value:statsValue(m,"forks",language),Icon:GitFork},{label:t.openPRs,value:statsValue(m,"openIssues",language),Icon:CircleDot},{label:t.watchers,value:statsValue(m,"watchers",language),Icon:Eye}].filter(x=>x.value!==null).map(({label,value,Icon})=><div key={label}><Icon size={17}/><strong>{value}</strong><span>{label}</span></div>)}</div><p className="dl-muted">{t.observedAt}: {time(m.observedAt,language,t.unknownDate)}</p></>}
          {source&&m.status!=="blocked"&&m.riskSeverity!=="critical-hold-supply-chain"?<a className="dl-source-button" href={source} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"><GitBranch size={17}/>{t.source}<ExternalLink size={13}/></a>:<p className="dl-restricted"><ShieldAlert size={16}/>{m.status==="blocked"?t.blocked:m.riskSeverity==="critical-hold-supply-chain"?repoLabel("withheld-source",language):u.noRevision}</p>}
          <details className="dl-audit" open><summary><ShieldCheck size={16}/>{t.details}</summary>
            {m.status!=="static-reviewed"&&<p className="dl-restricted"><ShieldAlert size={15}/>{u.pendingAudit}</p>}
            {m.riskSeverity&&m.riskSeverity!=="requires-review"&&<p data-risk={m.riskSeverity} className={m.riskSeverity.startsWith("critical-")?"dl-risk-note dl-risk-critical":"dl-risk-note"}><ShieldAlert size={15}/>{repoLabel(m.riskSeverity,language)}</p>}
            {m.lifecycle&&m.lifecycle!=="candidate"&&<p className="dl-muted" data-lifecycle={m.lifecycle}>{repoLabel(m.lifecycle,language)}</p>}
            {m.advisoryUrl&&<p><a href={m.advisoryUrl} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className="dl-source-button"><ExternalLink size={13}/>{repoLabel("advisory-link",language)}</a></p>}
            {m.summary&&<p><AuditText copy={m.summary} language={language}/></p>}
            <dl className="dl-repo-meta"><div><dt>{coverageCopy[language].auditDate}</dt><dd>{time(m.checkedAt,language,t.unknownDate)}</dd></div></dl>
            {m.coverage&&<><h3>{t.coverage}</h3><dl className="dl-coverage"><div><dt>{coverageCopy[language].archiveFiles}</dt><dd>{fmt(m.coverage.regularFiles,language)}</dd></div><div><dt>{coverageCopy[language].utf8Scanned}</dt><dd>{fmt(m.coverage.scannedUtf8,language)}</dd></div><div><dt>{scanDateCopy[language][0]}</dt><dd>{fmt(m.coverage.regularFiles-m.coverage.scannedUtf8,language)}</dd></div></dl>{m.coverage.scannerDate&&<p>{scanDateCopy[language][1]}: {time(m.coverage.scannerDate,language,t.unknownDate)}</p>}{m.coverage.archiveSha256&&<p>{coverageCopy[language].archiveSha}: <code>{m.coverage.archiveSha256}</code></p>}<p className="dl-muted">{coverageCopy[language].scanNotice}</p></>}
            {m.checkedFiles.length>0&&<><h3>{t.screenedFiles}</h3><ul>{m.checkedFiles.map(f=><li key={f}><code>{f}</code></li>)}</ul></>}
            {m.checkedScope&&<><h3>{t.scope}</h3><p><AuditText copy={m.checkedScope} language={language}/></p></>}
            {!!m.findings.length&&<div className="dl-evidence"><b>{t.evidence}</b>{m.findings.map((f,i)=>{return <div key={i}><code>{f.path}</code><small>{f.summaryTranslation&&language!=="en"&&<span className="dl-muted">{repoLabel("summary-translation",language)}: </span>}<AuditText copy={f.detail} language={language}/></small>{f.summaryTranslation&&f.detailOriginal&&language!=="en"&&<details className="dl-original-evidence"><summary>{u.originalAudit}</summary><span lang="en">{f.detailOriginal}</span></details>}</div>})}</div>}
            {m.limitations&&<><h3>{t.limitations}</h3><p><AuditText copy={m.limitations} language={language}/></p></>}
            <p>{t.noGuarantee}</p>
          </details>
          <ItemFeedback itemId={"repo:"+d.slug} status={m.status}/>
        </div>
      </div>
    </div>
  </dialog>;
}
export default function RepositoryCatalog({repositories}:{repositories:RepositoryEntry[]}){
 const {language}=useLanguage(),t=libraryCopy[language],u=repoCopy[language];
 const [f,setF]=useState<Filters>(blank),[active,setActive]=useState<RepositoryEntry|null>(null),[page,setPage]=useState(1);
 const categories=useMemo(()=>[...new Set(repositories.map(x=>x.definition.category))], [repositories]);
 const technologies=useMemo(()=>[...new Set(repositories.flatMap(x=>[...x.definition.technologies]))].filter(v=>!(codeLanguages as readonly string[]).includes(v)).sort(), [repositories]);
 const tags=useMemo(()=>[...new Set(repositories.flatMap(x=>[...x.definition.tags]))], [repositories]);
 const counts=useMemo(()=>Object.fromEntries(REVIEW_STATUSES.map(s=>[s,repositories.filter(x=>x.meta.status===s).length])),[repositories]);
 const change=(patch:Partial<Filters>)=>{setF(old=>({...old,...patch}));setPage(1)};
 const toggleTag=(tag:string)=>{setF(old=>({...old,tags:old.tags.includes(tag)?old.tags.filter(x=>x!==tag):[...old.tags,tag]}));setPage(1)};
 const reset=()=>{setF({...blank,tags:[]});setPage(1)};
 const matches=(item:RepositoryEntry)=>{const d=item.definition;return (f.category==="all"||d.category===f.category)&&(f.technology==="all"||d.technologies.includes(f.technology))&&(f.codeLanguage==="all"||repoLanguages(d).includes(f.codeLanguage))&&f.tags.every(tag=>d.tags.includes(tag))&&repoMatchesQuery(item,f.query,language)};
 const filtered=repositories.filter(matches);
 const items=filtered.filter(x=>f.status==="all"||x.meta.status===f.status).sort((a,b)=>f.sort==="name"?a.definition.name.localeCompare(b.definition.name):f.sort==="newest"?(Date.parse(b.meta.commitDate??"")||0)-(Date.parse(a.meta.commitDate??"")||0):0);
 const last=Math.max(1,Math.ceil(items.length/24)),current=Math.min(page,last),shown=items.slice((current-1)*24,current*24);
 useRatingPage(shown.filter(x=>x.meta.status==="static-reviewed").map(x=>"repo:"+x.definition.slug));
 return <div className="dl" data-developer-library data-repository-catalog>
  <header className="dl-hero dl-panel"><div><div className="dl-eyebrow"><BookOpen size={15}/> DEVELOPERS</div><h1>{u.tools}</h1><p>{u.intro}</p><div className="dl-hero-audit">{REVIEW_STATUSES.map(status=><span key={status}><Badge status={status} t={t}/><strong>{fmt(counts[status]??0,language)}</strong></span>)}</div></div><div className="dl-hero-total"><strong>{fmt(repositories.length,language)}</strong><span>{t.results}</span></div>
    <label className="dl-search"><Search size={22}/><span className="dl-sr-only">{t.search}</span><input type="search" maxLength={240} data-repository-search placeholder={u.search} value={f.query} onChange={e=>change({query:e.target.value})}/></label>
  </header>
  <p className="dl-inline-caveat"><AlertTriangle size={15}/>{t.noGuarantee}</p>
  <div className="dl-content"><aside className="dl-panel dl-filters" aria-label={t.category}>
    <div className="dl-filter-heading"><h2><SlidersHorizontal size={18}/>{t.category}</h2><button className="dl-text-button" type="button" onClick={reset}>{t.clear}</button></div>
    <CompactFilter name="repository-category" label={t.category} value={f.category} options={[{value:"all",label:t.all,count:fmt(repositories.length,language)},...categories.map(v=>({value:v,label:repoLabel(v,language),group:u.tools,count:fmt(repositories.filter(x=>x.definition.category===v).length,language)}))]} onChange={value=>change({category:value})} searchLabel={t.search} emptyLabel={t.noResults}/>
    <CompactFilter name="repository-language" label={programmingCopy[language]} value={f.codeLanguage} options={["all",...codeLanguages].map(code=>({value:code,label:code==="all"?t.all:code,count:fmt(repositories.filter(x=>code==="all"||repoLanguages(x.definition).includes(code)).length,language)}))} onChange={value=>change({codeLanguage:value})} searchLabel={t.search} emptyLabel={t.noResults}/>
    <label className="dl-field"><span>{u.technology}</span><select data-repository-technology value={f.technology} onChange={e=>change({technology:e.target.value})}><option value="all">{t.all}</option>{technologies.map(v=><option key={v} value={v}>{v}</option>)}</select></label>
    <label className="dl-field"><span>{t.status}</span><select data-repository-status value={f.status} onChange={e=>change({status:e.target.value as Filters["status"]})}><option value="all">{t.all} ({fmt(repositories.length,language)})</option>{REVIEW_STATUSES.map(v=><option key={v} value={v}>{statusText(v,t)} ({fmt(counts[v]??0,language)})</option>)}</select></label>
    <CompactFilter name="repository-tags" label={t.tags} value="" triggerLabel={t.tags+(f.tags.length?" ("+fmt(f.tags.length,language)+")":"")} selectedValues={f.tags} options={tags.map(tag=>({value:tag,label:"#"+repoLabel(tag,language),count:fmt(repositories.filter(x=>(x.definition.tags as readonly string[]).includes(tag)).length,language)}))} onChange={toggleTag} searchLabel={t.search} emptyLabel={t.noResults}/>
  </aside>
  <section className="dl-results"><div className="dl-results-head"><div aria-live="polite"><h2>{fmt(items.length,language)} {t.results}</h2><div className="dl-result-statuses">{REVIEW_STATUSES.map(s=><span key={s}><Badge status={s} t={t}/><small>{fmt(items.filter(x=>x.meta.status===s).length,language)}</small></span>)}</div></div><label><span>{t.sort}</span><select value={f.sort} onChange={e=>change({sort:e.target.value as Filters["sort"]})}><option value="relevance">{t.relevance}</option><option value="name">{t.name}</option><option value="newest">{t.newest}</option></select></label></div>
    {f.tags.length>0&&<div className="dl-selected-tags">{f.tags.map(tag=><button type="button" key={tag} aria-label={t.clear+" #"+tag} onClick={()=>toggleTag(tag)}>#{repoLabel(tag as Tag,language)} ×</button>)}</div>}

    {items.length?<div className="dl-grid dl-repository-grid">{shown.map(item=><RepositoryCard key={item.definition.slug} item={item} language={language} t={t} onOpen={()=>setActive(item)}/>)}</div>:<div className="dl-panel dl-empty"><Search size={37}/><p>{t.noResults}</p><button type="button" className="dl-source-button" onClick={reset}>{t.clear}</button></div>}
    {last>1&&<nav className="dl-pagination" aria-label={t.page} data-repo-pagination><button type="button" disabled={current===1} onClick={()=>{setPage(current-1);document.querySelector("[data-repository-catalog] .dl-results")?.scrollIntoView({block:"start"})}}><ChevronLeft size={18}/>{t.previous}</button><span>{t.page} {current} / {last}</span><button type="button" disabled={current===last} onClick={()=>{setPage(current+1);document.querySelector("[data-repository-catalog] .dl-results")?.scrollIntoView({block:"start"})}}>{t.next}<ChevronRight size={18}/></button></nav>}
  </section></div>
  {active&&<RepositoryDialog item={active} language={language} t={t} selected={f.tags} onTag={toggleTag} onClose={()=>setActive(null)}/>}
 </div>
}
