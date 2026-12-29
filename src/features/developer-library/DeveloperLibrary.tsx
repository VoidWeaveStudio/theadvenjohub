"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState, useRef, useEffect, type ReactNode } from "react";
import { BookOpen, Search, GitCommitHorizontal, GitBranch, ExternalLink, ShieldCheck, ShieldAlert, Ban, ImageOff, SlidersHorizontal, Star, GitFork, Eye, CircleDot, ChevronLeft, ChevronRight, History, CodeXml, AlertTriangle, X } from "lucide-react";
import { useLanguage } from "@/core/i18n/LanguageContext";
import { libraryCopy, type LibraryCopy } from "./i18n";
import { localizedExample, tagLabel } from "./localized-content";
import { auditCopy } from "./localized-audit-copy";
import { blankFilters, createIndex, findExamples, countValues, labelCategory, type Filters } from "./search";
import { pinnedCommitUrl, pinnedTreeUrl, REVIEW_STATUSES, type Catalog, type CatalogItem, type ReleaseLedger, type ReleaseStatus, type ReviewStatus, type Source } from "./schema";
import type { Language } from "@/core/i18n/types";
import RepositoryCatalog, { RepositoryCard, RepositoryDialog } from "./RepositoryCatalog";
import { repoCopy, repoLabel } from "./repository-copy";
import { universalCopy, programmingCopy, universalSearchCopy, moreUniversalCopy, compactCopy } from "./universal-copy";
import CompactFilter from "./CompactFilter";
import { makeUniversal, codeLanguages, threeLanguages, blankUniversal, resourceMatches, resourceTitle, resourceCategory, resourceTag, type UniversalResource, type UniversalFilters } from "./universal-resources";
import { FeedbackProvider, RatingBadge, ItemFeedback, useFeedback, useRatingPage, ratingValue } from "./LibraryFeedback";
import type { RepositoryEntry } from "./repository-schema";
import "./developer-library.css";

const PAGE_SIZE = 24;
const intlLocale = (language: Language) => language === "zh-tw" ? "zh-TW" : language;
const formatDate = (date: string | null, locale: Language, fallback: string) => date ? new Intl.DateTimeFormat(intlLocale(locale), { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(date)) : fallback;
const formatTime = (date: string | null, locale: Language, fallback: string) => date ? new Intl.DateTimeFormat(intlLocale(locale), { year:"numeric",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit",timeZone:"UTC",timeZoneName:"short" }).format(new Date(date)) : fallback;
const formatCount = (n: number, l: Language) => new Intl.NumberFormat(intlLocale(l)).format(n);
function reviewText(status: ReviewStatus, t: LibraryCopy) { return status === "static-reviewed" ? t.reviewed : status === "review-required" ? t.reviewRequired : t.blocked; }
function releaseText(status: ReleaseStatus, t: LibraryCopy) { return status === "verified" ? t.verified : status === "pending" ? t.pending : status === "quarantined" ? t.quarantined : t.rejected; }
function ReviewBadge({status,t}:{status:ReviewStatus;t:LibraryCopy}) {
  const Icon = status === "static-reviewed" ? ShieldCheck : status === "review-required" ? ShieldAlert : Ban;
  return <span className="dl-badge" data-review={status}><Icon size={13}/>{reviewText(status,t)}</span>;
}
function GithubLink({href,children,className="dl-link"}:{href:string;children:ReactNode;className?:string}) {
  return <a className={className} href={href} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">{children}<ExternalLink size={13} aria-hidden="true"/></a>;
}
function Preview({item,t,title,interactive=true}:{item:CatalogItem;t:LibraryCopy;title:string;interactive?:boolean}) {
  const [failed,setFailed]=useState(false);
  if(!item.previewImageUrl || !item.previewUrl || failed) return <div className="dl-preview dl-preview-unavailable"><ImageOff size={31} aria-hidden="true"/><span>{failed?t.previewUnavailable:t.noPreview}</span></div>;
  const still=<img src={item.previewImageUrl} alt={title} width={item.previewDimensions?.[0]??400} height={item.previewDimensions?.[1]??250} loading="lazy" decoding="async" referrerPolicy="no-referrer" crossOrigin="anonymous" onError={()=>setFailed(true)}/>;
  if(!interactive)return <div className="dl-preview">{still}</div>;
  return <a className="dl-preview" href={item.previewUrl} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" aria-label={t.preview+": "+title}>{still}<span className="dl-preview-label">{t.preview}<ExternalLink size={12} aria-hidden="true"/></span></a>;
}
function ExampleCard({item,language,t,onOpen}:{item:CatalogItem;language:Language;t:LibraryCopy;onOpen:()=>void}) {
  const loc=localizedExample(item,language);
  return <article className="dl-card dl-compact-card" data-library-item={item.id} data-review={item.audit.status}>
    <Preview key={item.previewImageUrl ?? item.id} item={item} t={t} title={loc.title} interactive={false}/>
    <div className="dl-card-content">
      <div className="dl-card-kicker"><span className="dl-renderer-label">{item.renderer.map(r=>r==="Other"?labelCategory("other",language):r).join(" · ")}</span><ReviewBadge status={item.audit.status} t={t}/></div>
      <h3 id={"dl-title-"+item.id}>{loc.title}</h3><p className="dl-resource-origin">{universalCopy[language].example} · {item.author==="Three.js contributors"?t.contributors:item.author}</p>
      <p className="dl-description dl-compact-description">{loc.description}</p>
      {!!loc.useCases.length&&<p className="dl-compact-usecase"><b>{t.useCases}: </b>{loc.useCases[0]}</p>}
      <RatingBadge itemId={"three:"+item.id} status={item.audit.status}/><span className="dl-card-open-label" aria-hidden="true">{t.openCard}<ChevronRight size={15}/></span>
    </div>
    <button type="button" className="dl-card-open" aria-label={t.openCard+": "+loc.title} aria-haspopup="dialog" onClick={onOpen}/>
  </article>;
}
function ExampleDetails({item,language,t,selected,onTag,source}:{item:CatalogItem;language:Language;t:LibraryCopy;selected:string[];onTag:(tag:string)=>void;source:Source}) {
  const loc=localizedExample(item,language),audit= auditCopy[language];
  return <div className="dl-detail-body">
    <Preview key={item.previewImageUrl ?? item.id} item={item} t={t} title={loc.title}/>
    <div className="dl-card-content">
      <div className="dl-card-kicker"><span className="dl-renderer-label">{item.renderer.map(r=>r==="Other"?labelCategory("other",language):r).join(" · ")}</span><ReviewBadge status={item.audit.status} t={t}/></div>
      <div className="dl-card-category">{loc.category} · <code title={t.technicalTags}>{item.id}</code></div>
      <p className="dl-description">{loc.description}</p>
      {!!item.descriptionFacts.decoder?.assets.length&&<p className="dl-asset-evidence"><ShieldCheck size={14}/>{t.confirmedCompression}: {item.descriptionFacts.decoder.assets.map(a=>a.primitiveCount).join(" + ")} · {t.compressedPrimitives}</p>}
      {item.descriptionFacts.decoder?.configured&&!item.descriptionFacts.decoder.assets.length&&item.descriptionFacts.semanticMethod!=="standalone-draco"&&item.descriptionFacts.semanticMethod!=="draco-only-mesh"&&<p className="dl-muted">{t.decoderUnverified}</p>}{item.audit.status!=="static-reviewed"&&<p className="dl-restricted"><ShieldAlert size={15} aria-hidden="true"/>{loc.reasonLabels.length?loc.reasonLabels.slice(0,2).map(r=>r.label).join(" · "):loc.summary}</p>}
      {!!loc.useCases.length&&<div className="dl-usecase"><b>{t.useCases}</b><ul>{loc.useCases.map(v=><li key={v}>{v}</li>)}</ul></div>}
      <div className="dl-card-tags">{item.tags.map(tag=><button type="button" key={tag} onClick={()=>onTag(tag)} aria-pressed={selected.includes(tag)} title={"#"+tag}>#{tagLabel(tag,language)}</button>)}</div>
      <dl className="dl-item-meta"><div><dt>{t.author}</dt><dd>{item.author==="Three.js contributors"?t.contributors:item.author}</dd></div><div><dt>{t.license}</dt><dd title={t.licenseNote}>{item.license.startsWith("MIT")?"MIT":item.license}</dd></div><div><dt>{t.updated}</dt><dd title={audit.dateNote}>{formatDate(item.updatedAt,language,t.unknownDate)}</dd></div></dl>
      {item.audit.status==="blocked"?<p className="dl-restricted"><Ban size={16}/>{t.blocked}</p>:<GithubLink href={item.sourceUrl} className="dl-source-button"><GitBranch size={17} aria-hidden="true"/>{t.source}</GithubLink>}
      {(loc.symbols.length>0||loc.technique||loc.related)&&<details className="dl-audit dl-technical"><summary>{t.sourceImplementation}</summary>{loc.technique&&<p>{loc.technique}</p>}{loc.related&&<p>{loc.related}</p>}{loc.symbols.length>0&&<div className="dl-api-symbols">{loc.symbols.map(v=><code key={v}>{v}</code>)}</div>}</details>}
      <details className="dl-audit" open><summary><ShieldCheck size={16}/>{t.details}</summary>
        <p>{loc.summary}</p><dl className="dl-repo-meta"><div><dt>{t.verifiedAt}</dt><dd>{formatTime(source.scannedAt,language,t.unknownDate)}</dd></div><div><dt>{t.revision}</dt><dd><GithubLink href={pinnedCommitUrl(source.commit)}><code>{source.commit.slice(0,12)}</code></GithubLink></dd></div></dl><p>{t.noGuarantee}</p>{!!loc.reasonLabels.length&&<ul>{loc.reasonLabels.map(v=><li key={v.code}>{v.label}</li>)}</ul>}
        {!!loc.evidence.length&&<div className="dl-evidence"><b>{t.evidence}</b>{loc.evidence.map((e,i)=><div key={i}><span>{e.category} · {e.label}</span><code>{e.path}{e.line?":"+e.line:""}</code>{e.detail&&(language==="en"?<small>{e.detail}</small>:e.technicalDetails.length>0?<code>{e.technicalDetails.join(" · ")}</code>:null)}</div>)}</div>}
        {language==="en"&&!loc.evidence.length&&!!item.audit.findings.length&&<ul>{item.audit.findings.map((v,i)=><li key={i}>{v}</li>)}</ul>}
        {item.attribution&&<p><b>{t.attribution}: </b><span lang="en">{item.attribution}</span></p>}
        {!!item.descriptionFacts.decoder?.assets.length&&<div className="dl-evidence"><b>{t.modelEvidence}</b>{item.descriptionFacts.decoder.assets.map(a=><div key={a.path}><code>{a.path}</code><span>{formatCount(a.primitiveCount,language)} · {t.compressedPrimitives}</span><code>KHR_draco_mesh_compression · {a.blob.slice(0,12)} · {item.sourcePath}:{a.sourceLine}</code></div>)}</div>}
        <p>{t.licenseNote}</p>
      </details>
      <ItemFeedback itemId={"three:"+item.id} status={item.audit.status}/>
    </div>
  </div>;
}
function ExampleDialog({item,source,language,t,selected,onTag,onClose}:{item:CatalogItem;source:Source;language:Language;t:LibraryCopy;selected:string[];onTag:(tag:string)=>void;onClose:()=>void}) {
  const dialogRef=useRef<HTMLDialogElement>(null);
  const closeRef=useRef<HTMLButtonElement>(null);
  const loc=localizedExample(item,language);
  useEffect(()=>{
    const dialog=dialogRef.current;
    if(!dialog)return;
    const trigger=document.activeElement instanceof HTMLElement?document.activeElement:null;
    if(!dialog.open)dialog.showModal();
    closeRef.current?.focus({preventScroll:true});
    return ()=>{if(dialog.open)dialog.close();if(trigger?.isConnected)trigger.focus({preventScroll:true});};
  },[]);
  const close=()=>{dialogRef.current?.close();onClose();};
  return <dialog className="dl-detail-dialog" ref={dialogRef} aria-labelledby="dl-dialog-title" onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===e.currentTarget)close();}}>
    <div className="dl-dialog-inner">
      <header className="dl-dialog-header"><div><span className="dl-renderer-label">{loc.category}</span><h2 id="dl-dialog-title">{loc.title}</h2></div><button type="button" ref={closeRef} className="dl-dialog-close" onClick={close} aria-label={t.closeCard}><X size={22}/></button></header>
      <ExampleDetails key={item.id} item={item} source={source} language={language} t={t} selected={selected} onTag={tag=>{close();onTag(tag);}}/>
    </div>
  </dialog>;
}
function RepoStats({source,language,t}:{source:Source;language:Language;t:LibraryCopy}){
  const s=source.statistics,coverage=source.coverage;
  return <section className="dl-panel dl-repo-panel">
    <div className="dl-repo-title"><span className="dl-brand-symbol"><GitBranch size={24} aria-hidden="true"/></span><div><h2>mrdoob / three.js</h2><p>{t.official} · {t.repoActivity}{s?" · "+formatTime(s.observedAt,language,t.unknownDate):""}</p></div><GithubLink href={pinnedTreeUrl(source.commit)}>{t.source}</GithubLink></div>
    {s&&<><div className="dl-metrics">{([{label:t.stars,value:s.stars,Icon:Star},{label:t.forks,value:s.forks,Icon:GitFork},{label:t.openPRs,value:s.openIssuesAndPRs,Icon:CircleDot},{label:t.watchers,value:s.subscribers,Icon:Eye}]).filter(x=>x.value!==null).map(({label,value,Icon})=><div key={label}><Icon size={18} aria-hidden="true"/><strong>{formatCount(value!,language)}</strong><span>{label}</span></div>)}</div></>}
    <dl className="dl-repo-meta"><div><dt>{t.license}</dt><dd>{source.license}</dd></div><div><dt>{t.latestRelease}</dt><dd>{source.latestRelease?.tag??t.unknownDate}{source.latestRelease?.date? " · "+formatDate(source.latestRelease.date,language,t.unknownDate):""}</dd></div><div><dt>{t.activeVersion}</dt><dd><GithubLink href={pinnedCommitUrl(source.commit)}><GitCommitHorizontal size={15}/>{source.revision} · <code>{source.commit.slice(0,12)}</code></GithubLink></dd></div><div><dt>{t.upstreamDate}</dt><dd title={auditCopy[language].dateNote}>{formatDate(source.upstreamDate,language,t.unknownDate)}</dd></div><div><dt>{t.verifiedAt}</dt><dd>{formatTime(source.scannedAt,language,t.unknownDate)}</dd></div></dl>
    <details className="dl-audit dl-scope-details"><summary>{t.repoAnalysis}</summary>{s&&<dl className="dl-repo-meta"><div><dt>{t.observedAt}</dt><dd>{formatTime(s.observedAt,language,t.unknownDate)}</dd></div><div><dt>{t.lastPush}</dt><dd>{formatTime(s.pushedAt,language,t.unknownDate)}</dd></div><div><dt>{t.updated}</dt><dd>{formatTime(s.updatedAt,language,t.unknownDate)}</dd></div></dl>}<p className="dl-muted">{t.licenseNote}</p><p>{language==="en"?source.analysis:auditCopy[language].repoAnalysis}</p><h3>{t.scope}</h3><p>{language==="en"?source.auditScope:auditCopy[language].auditScope}</p><h3>{t.coverage}</h3>
      <dl className="dl-coverage">
        {[ [t.trackedPaths,coverage.trackedPaths],[t.screenedFiles,coverage.sourceTextFilesScreened],[t.resolvedModules,coverage.resolvedExampleLocalModules],[t.verifiedPreviews,coverage.verifiedOfficialJpegs],[t.binaryChecks,coverage.binaryMetadataInspected],[t.manifestOnly,coverage.manifestOnlyPaths],[t.npmVersions,coverage.queriedVersions],[t.externalVersions,coverage.externalVersions],[t.inspectorExamples,coverage.optionalInspectorCount] ].map(([label,n])=><div key={String(label)}><dt>{label}</dt><dd>{formatCount(Number(n),language)}</dd></div>)}
      </dl><h3>{t.advisories}</h3><p>{auditCopy[language].dependencySummary??auditCopy[language].repoAnalysis}</p>{coverage.advisories.map(a=><div className="dl-advisories" key={a.name}><code>{a.name}@{a.version}</code><span>{a.advisoryIds.join(" · ")}</span></div>)}
      <h3>{t.limitations}</h3><p>{auditCopy[language].limitations}</p><p>{auditCopy[language].dateNote}</p></details>
  </section>;
}
function ReleaseHistory({ledger,language,t}:{ledger:ReleaseLedger;language:Language;t:LibraryCopy}){
  const ordered=[...ledger.releases].sort((a,b)=>(Date.parse(b.upstreamDate??b.reviewedAt??"")||0)-(Date.parse(a.upstreamDate??a.reviewedAt??"")||0));
  return <section className="dl-panel dl-history" id="release-history"><h2><History size={22}/>{t.releaseHistory}</h2><p>{t.pendingNote}</p>
    {ordered.map(release=><details className="dl-release" key={release.commit} open={release.commit===ledger.activeCommit||undefined}>
      <summary><span className="dl-release-heading"><GitCommitHorizontal size={18}/><strong>{release.revision}</strong><code>{release.commit.slice(0,12)}</code></span><span className="dl-badge" data-release={release.status}>{releaseText(release.status,t)}</span>{release.commit===ledger.activeCommit&&<span className="dl-current">{t.activeVersion}</span>}</summary>
      <div className="dl-release-body"><GithubLink href={pinnedCommitUrl(release.commit)}>{release.commit}</GithubLink><dl className="dl-repo-meta"><div><dt>{t.upstreamDate}</dt><dd>{formatDate(release.upstreamDate,language,t.unknownDate)}</dd></div><div><dt>{t.verifiedAt}</dt><dd>{formatTime(release.reviewedAt,language,t.unknownDate)}</dd></div></dl><p>{language==="en"?release.summary:release.baseline?auditCopy[language].baselineSummary:release.summaryLocalized?.[language]}</p>
      {release.baseline&&<p className="dl-baseline"><b>{t.initialBaseline}</b> · {t.noChanges}</p>}
      {!release.baseline&&release.changes.length>0&&<div className="dl-change-list">{release.changes.map((change,i)=><div key={change.path+"-"+i}><span className="dl-change-kind" data-kind={change.kind}>{t[change.kind]}</span><code>{change.previousPath?change.previousPath+" → ":""}{change.path}</code><p>{language==="en"?change.description:change.descriptionLocalized?.[language]}</p></div>)}</div>}
      </div>
    </details>)}
  </section>;
}
function ThreeLibrary({catalog,ledger}:{catalog:Catalog;ledger:ReleaseLedger}){
  const {language}=useLanguage(),t=libraryCopy[language],listRef=useRef<HTMLElement|null>(null);
  const [activeItem,setActiveItem]=useState<CatalogItem|null>(null);
  const [filters,setFilters]=useState<Filters>({...blankFilters,status:"all"}),[page,setPage]=useState(1),[codeLanguage,setCodeLanguage]=useState("all");
  const index=useMemo(()=>createIndex(catalog.items,language),[catalog.items,language]);
  const results=useMemo(()=>findExamples(index,filters).filter(x=>codeLanguage==="all"||threeLanguages(x).includes(codeLanguage)),[index,filters,codeLanguage]);
  const renderers=useMemo(()=>countValues(catalog.items,"renderer"),[catalog.items]);
  const categories=useMemo(()=>countValues(catalog.items,"category"),[catalog.items]);
  const tags=useMemo(()=>countValues(catalog.items,"tags"),[catalog.items]);
  const statuses=useMemo(()=>Object.fromEntries(REVIEW_STATUSES.map(status=>[status,catalog.items.filter(item=>item.audit.status===status).length])),[catalog.items]);
  const resultStatuses=useMemo(()=>Object.fromEntries(REVIEW_STATUSES.map(status=>[status,results.filter(item=>item.audit.status===status).length])),[results]);
  const lastPage=Math.max(1, Math.ceil(results.length/PAGE_SIZE)),current=Math.min(page,lastPage);
  useRatingPage(results.slice((current-1)*PAGE_SIZE,current*PAGE_SIZE).filter(x=>x.audit.status==="static-reviewed").map(x=>"three:"+x.id));
  const change=(patch:Partial<Filters>)=>{setFilters(old=>({...old,...patch}));setPage(1)};
  const toggleTag=(tag:string)=>{setFilters(old=>({...old,tags:old.tags.includes(tag)?old.tags.filter(v=>v!==tag):[...old.tags,tag]}));setPage(1)};
  const changePage=(value:number)=>{setPage(value);listRef.current?.scrollIntoView({block:"start",behavior:"instant"});listRef.current?.focus({preventScroll:true})};
  return <div className="dl" data-developer-library>
    <header className="dl-hero dl-panel">
      <div><div className="dl-eyebrow"><BookOpen size={15}/> TANJO GAME STORE</div><h1>{repoCopy[language].three}</h1><p>{t.intro}</p><div className="dl-hero-badges"><div className="dl-hero-audit" aria-label={t.status}>{REVIEW_STATUSES.map(status=><span key={status}><ReviewBadge status={status} t={t}/><strong>{formatCount(statuses[status]??0,language)}</strong></span>)}</div></div></div>
      <div className="dl-hero-total"><strong>{formatCount(catalog.items.length,language)}</strong><span>{t.results}</span><a href="#developer-library-results"><Search size={14}/>{formatCount(results.length,language)} {t.results} ↓</a><a href="#release-history"><History size={16}/>{t.releaseHistory}</a></div>
      <label className="dl-search"><Search size={24} aria-hidden="true"/><span className="dl-sr-only">{t.search}</span><input type="search" autoComplete="off" maxLength={240} placeholder={t.searchHint} value={filters.query} onChange={e=>change({query:e.target.value})} onKeyDown={e=>{if(e.key==="Enter"){listRef.current?.scrollIntoView({block:"start",behavior:"instant"});listRef.current?.focus({preventScroll:true})}}} data-library-search/></label>
    </header>
    <RepoStats source={catalog.source} language={language} t={t}/>
    <p className="dl-inline-caveat"><AlertTriangle size={15}/>{t.noGuarantee}</p>
    <div className="dl-content">
      <aside className="dl-panel dl-filters" aria-label={t.category}>
        <div className="dl-filter-heading"><h2><SlidersHorizontal size={18}/>{t.category}</h2><button className="dl-text-button" type="button" onClick={()=>{setFilters({...blankFilters,status:"all",tags:[]});setCodeLanguage("all");setPage(1)}}>{t.clear}</button></div>
        <label className="dl-field"><span>{t.renderer}</span><select value={filters.renderer} onChange={e=>change({renderer:e.target.value as Filters["renderer"]})} data-renderer-filter><option value="all">{t.all}</option>{renderers.map(([id,n])=><option value={id} key={id}>{id==="Other"?labelCategory("other",language):id} ({formatCount(n,language)})</option>)}</select></label>
        <CompactFilter name="three-category" label={t.category} value={filters.category} options={[{value:"all",label:t.all,count:formatCount(catalog.items.length,language)},...categories.map(([id,n])=>({value:id,label:labelCategory(id,language),count:formatCount(n,language),group:repoCopy[language].three}))]} onChange={value=>change({category:value})} searchLabel={t.search} emptyLabel={t.noResults}/>
        <CompactFilter name="three-language" label={programmingCopy[language]} value={codeLanguage} options={[{value:"all",label:t.all,count:formatCount(catalog.items.length,language)},...["JavaScript","GLSL"].map(code=>({value:code,label:code,count:formatCount(catalog.items.filter(x=>threeLanguages(x).includes(code)).length,language)}))]} onChange={value=>{setCodeLanguage(value);setPage(1)}} searchLabel={t.search} emptyLabel={t.noResults}/>
        <label className="dl-field"><span>{t.status}</span><select value={filters.status} onChange={e=>change({status:e.target.value as Filters["status"]})} data-review-filter><option value="all">{t.all}</option>{REVIEW_STATUSES.map(status=><option key={status} value={status}>{reviewText(status,t)} ({formatCount(statuses[status]??0,language)})</option>)}</select></label>
        <CompactFilter name="three-tags" label={t.tags} value="" triggerLabel={t.tags+(filters.tags.length?" ("+formatCount(filters.tags.length,language)+")":"")} selectedValues={filters.tags} options={tags.map(([tag,n])=>({value:tag,label:"#"+tagLabel(tag,language),count:formatCount(n,language)}))} onChange={toggleTag} searchLabel={t.search} emptyLabel={t.noResults}/>
      </aside>
      <section className="dl-results" id="developer-library-results" tabIndex={-1} ref={listRef}>
        <div className="dl-results-head"><div aria-live="polite"><h2>{formatCount(results.length,language)} {t.results}</h2><div className="dl-result-statuses">{REVIEW_STATUSES.map(status=><span key={status}><ReviewBadge status={status} t={t}/><small>{formatCount(resultStatuses[status]??0,language)}</small></span>)}</div></div><label><span>{t.sort}</span><select value={filters.sort} onChange={e=>change({sort:e.target.value as Filters["sort"]})}><option value="relevance">{t.relevance}</option><option value="newest">{t.newest}</option><option value="name">{t.name}</option></select></label></div>
        {filters.tags.length>0&&<div className="dl-selected-tags">{filters.tags.map(tag=><button type="button" key={tag} aria-label={t.clear+" #"+tag} onClick={()=>toggleTag(tag)}>#{tagLabel(tag,language)} ×</button>)}</div>}
        {!results.length?<div className="dl-empty dl-panel"><Search size={37}/><p>{t.noResults}</p><button type="button" className="dl-source-button" onClick={()=>{setFilters({...blankFilters,status:"all",tags:[]});setCodeLanguage("all");setPage(1)}}>{t.clear}</button></div>:<div className="dl-grid">{results.slice((current-1)*PAGE_SIZE,current*PAGE_SIZE).map(item=><ExampleCard key={item.id} item={item} language={language} t={t} onOpen={()=>setActiveItem(item)}/>)}</div>}
        {lastPage>1&&<nav className="dl-pagination" aria-label={t.page}><button type="button" disabled={current===1} onClick={()=>changePage(current-1)}><ChevronLeft size={18}/>{t.previous}</button><span>{t.page} {current} / {lastPage}</span><button type="button" disabled={current===lastPage} onClick={()=>changePage(current+1)}>{t.next}<ChevronRight size={18}/></button></nav>}
      </section>
    </div>
    {activeItem&&<ExampleDialog item={activeItem} source={catalog.source} language={language} t={t} selected={filters.tags} onTag={toggleTag} onClose={()=>setActiveItem(null)}/>}
    <ReleaseHistory ledger={ledger} language={language} t={t}/>
    <section className="dl-panel dl-contact"><div><h2><CodeXml size={21}/>{t.contact}</h2><p>{t.contactNote}</p></div><Link className="dl-source-button" href="/support">{t.contact}</Link></section>
  </div>
}


function UniversalLibrary({catalog,repositories,requestedResource,onClearRequested}:{catalog:Catalog;repositories:RepositoryEntry[];requestedResource?:string|null;onClearRequested?:()=>void}){
  const {language}=useLanguage(),t=libraryCopy[language],u=repoCopy[language],c=universalCopy[language],ctx=useFeedback();
  const [mobileFilters,setMobileFilters]=useState(false);
  const [f,setF]=useState<UniversalFilters>(blankUniversal),[active,setActive]=useState<UniversalResource|null>(null),[page,setPage]=useState(1),[ratingSweep,setRatingSweep]=useState<"idle"|"loading"|"done">("idle");
  const index=useMemo(()=>createIndex(catalog.items,language),[catalog.items,language]);
  const resources=useMemo(()=>makeUniversal(catalog.items,repositories),[catalog.items,repositories]);
  const byId=useMemo(()=>new Map(resources.map(r=>[r.id,r])),[resources]);
  useEffect(()=>{if(requestedResource&&/^(?:three|repo):[a-z0-9_-]{1,115}$/.test(requestedResource)){const item=byId.get(requestedResource);if(item)setActive(item)}},[requestedResource,byId]);
  const closeActive=()=>{setActive(null);if(requestedResource)onClearRequested?.()};
  const counts=useMemo(()=>Object.fromEntries(REVIEW_STATUSES.map(s=>[s,resources.filter(r=>r.status===s).length])),[resources]);
  const match=(r:UniversalResource)=>f.topic==="all"||f.topic===r.source||r.category==="repo:"+f.topic;
  const topicResources=resources.filter(r=>match(r)&&(f.category==="all"||r.category===f.category));
  const categories=[...new Set(resources.map(r=>r.category))];
  const tech=[...new Set([...topicResources.flatMap(r=>r.technologies),...(f.technology!=="all"?[f.technology]:[])])].filter(v=>!(codeLanguages as readonly string[]).includes(v)).sort();
  const tagOwner=new Map<string,UniversalResource>(),tagCounts=new Map<string,number>();for(const r of topicResources)for(const tag of r.tags){if(!tagOwner.has(tag))tagOwner.set(tag,r);tagCounts.set(tag,(tagCounts.get(tag)??0)+1);}
  const tagEntries=[...tagOwner.entries()].map(([tag,r])=>({tag,r,n:tagCounts.get(tag)??0})).sort((a,b)=>b.n-a.n||a.tag.localeCompare(b.tag));
  const matched=useMemo(()=>resourceMatches(resources,index,f,language),[resources,index,f,language]);
  const ratingIds=f.sort==="rating"&&(f.status==="all"||f.status==="static-reviewed")?matched.filter(r=>r.status==="static-reviewed").map(r=>r.id).join(","):"";
  useEffect(()=>{if(!ratingIds){setRatingSweep("idle");return;}let cancelled=false;setRatingSweep("loading");void ctx.loadIds(ratingIds.split(",")).then(()=>{if(!cancelled)setRatingSweep("done")});return()=>{cancelled=true}},[ratingIds,ctx.loadIds]);
  const sorted=f.sort==="rating"?matched.filter(r=>r.status==="static-reviewed"&&(ctx.summaries[r.id]?.ratingCount??0)>0).sort((a,b)=>(ctx.summaries[b.id]?.averageRating??0)-(ctx.summaries[a.id]?.averageRating??0)||(ctx.summaries[b.id]?.ratingCount??0)-(ctx.summaries[a.id]?.ratingCount??0)||a.id.localeCompare(b.id)):matched;
  const last=Math.max(1,Math.ceil(sorted.length/PAGE_SIZE)),current=Math.min(page,last);
  const shown=sorted.slice((current-1)*PAGE_SIZE,current*PAGE_SIZE);
  useRatingPage(shown.filter(r=>r.status==="static-reviewed").map(r=>r.id));
  const change=(patch:Partial<UniversalFilters>)=>{setF(old=>({...old,...patch}));setPage(1)};
  const reset=()=>{setF({...blankUniversal,tags:[]});setPage(1)};
  const toggleTag=(tag:string)=>{setF(old=>({...old,tags:old.tags.includes(tag)?old.tags.filter(v=>v!==tag):[...old.tags,tag]}));setPage(1)};
  const chooseCategory=(value:string)=>{if(value.startsWith("topic:"))change({topic:value.slice(6),category:"all"});else if(value.startsWith("category:"))change({topic:"all",category:value.slice(9)});else change({topic:"all",category:"all"})};
  const listRef=useRef<HTMLElement|null>(null);
  const top=ctx.ranking.map(s=>({summary:s,resource:byId.get(s.itemId)})).filter(x=>x.resource?.status==="static-reviewed").slice(0,6);
  const categoryValue=f.category!=="all"?"category:"+f.category:f.topic!=="all"?"topic:"+f.topic:"all";
  const categoryOptions=[{value:"all",label:c.allTopics,count:formatCount(resources.length,language)},
    {value:"topic:three",label:u.three,group:u.three,count:formatCount(resources.filter(r=>r.source==="three").length,language)},
    ...categories.filter(cat=>cat.startsWith("three:")).map(cat=>({value:"category:"+cat,label:resourceCategory(cat,language),group:u.three,count:formatCount(resources.filter(r=>r.category===cat).length,language)})).sort((a,b)=>a.label.localeCompare(b.label,language==="zh-tw"?"zh-TW":language)),
    {value:"topic:repo",label:u.tools,group:u.tools,count:formatCount(repositories.length,language)},
    ...categories.filter(cat=>cat.startsWith("repo:")).map(cat=>({value:"category:"+cat,label:resourceCategory(cat,language),group:u.tools,count:formatCount(resources.filter(r=>r.category===cat).length,language)})).sort((a,b)=>a.label.localeCompare(b.label,language==="zh-tw"?"zh-TW":language))];
  return <div className="dl" data-developer-library data-universal-catalog>
    <header className="dl-panel dl-search-first" data-mobile-filters={mobileFilters}><div className="dl-search-first-title"><h1>{t.title}</h1><small>{formatCount(resources.length,language)} · {c.allResources}</small></div><label className="dl-search"><Search size={22}/><span className="dl-sr-only">{t.search}</span><input data-universal-search type="search" maxLength={240} value={f.query} placeholder={universalSearchCopy[language]} onChange={e=>change({query:e.target.value})} onKeyDown={e=>{if(e.key==="Enter")listRef.current?.scrollIntoView({block:"start",behavior:"instant"})}}/></label>
      <div className="dl-mobile-quick">
        {["all","JavaScript","TypeScript","Python","C++"].filter(code=>code==="all"||codeLanguages.some(value=>value===code)).map(code=><button key={code} type="button" aria-pressed={f.codeLanguage===code} onClick={()=>change({codeLanguage:code})}>{code==="all"?t.all:code}</button>)}
        <button type="button" aria-label={compactCopy[language][1]} aria-expanded={mobileFilters} onClick={()=>setMobileFilters(v=>!v)}><SlidersHorizontal size={16}/></button>
      </div>
      <div className="dl-compact-bar-grid dl-primary-filters">
        <CompactFilter name="universal-category" label={t.category} value={categoryValue} options={categoryOptions} onChange={chooseCategory} searchLabel={t.search} emptyLabel={t.noResults}/>
        <CompactFilter name="universal-language" label={compactCopy[language][0]} value={f.codeLanguage} options={["all",...codeLanguages].map(code=>({value:code,label:code==="all"?t.all:code,count:formatCount(topicResources.filter(r=>code==="all"||r.languages.includes(code)).length,language)}))} onChange={value=>change({codeLanguage:value})} searchLabel={t.search} emptyLabel={t.noResults}/>
        <label className="dl-field"><span>{c.kind}</span><select data-universal-type value={f.type} onChange={e=>change({type:e.target.value})}><option value="all">{t.all}</option>{(["example","library","tool","project","course"] as const).map(v=><option key={v} value={v}>{v==="course"?moreUniversalCopy[language][0]:c[v]}</option>)}</select></label>
        <label className="dl-field"><span>{t.status}</span><select data-universal-status value={f.status} onChange={e=>change({status:e.target.value as UniversalFilters["status"],sort:f.sort==="rating"&&!["all","static-reviewed"].includes(e.target.value)?"relevance":f.sort})}><option value="all">{t.all} ({formatCount(resources.length,language)})</option>{REVIEW_STATUSES.map(s=><option value={s} key={s}>{reviewText(s,t)} ({formatCount(counts[s]??0,language)})</option>)}</select></label>
      </div>
      <div className="dl-more-row"><details className="dl-more-filters"><summary><SlidersHorizontal size={16}/>{compactCopy[language][1]}{(f.technology!=="all"||f.tags.length>0)&&<span className="dl-muted"> ({(f.technology!=="all"?1:0)+f.tags.length})</span>}</summary><div className="dl-more-filter-grid">
        <label className="dl-field"><span>{u.technology}</span><select data-universal-technology value={f.technology} onChange={e=>change({technology:e.target.value})}><option value="all">{t.all}</option>{tech.map(v=><option key={v} value={v}>{v}</option>)}</select></label>
        <CompactFilter name="universal-tags" label={t.tags} value="" triggerLabel={t.tags+(f.tags.length?" ("+formatCount(f.tags.length,language)+")":"")} selectedValues={f.tags} options={tagEntries.map(({tag,r,n})=>({value:tag,label:"#"+resourceTag(r,tag,language),count:formatCount(n,language)}))} onChange={toggleTag} searchLabel={t.search} emptyLabel={t.noResults}/>
      </div></details><button type="button" className="dl-text-button" onClick={reset}>{t.clear}</button></div>
    </header>
    <p className="dl-inline-caveat"><AlertTriangle size={15}/>{t.noGuarantee}</p>
    <section className="dl-results dl-universal-results" id="developer-library-results" ref={listRef} tabIndex={-1}>
      {ctx.fixture&&<p className="dl-restricted" data-rating-fixture>{c.fixture}</p>}
      <div className="dl-results-head"><div aria-live="polite"><h2>{formatCount(sorted.length,language)} {t.results}</h2><div className="dl-result-statuses">{REVIEW_STATUSES.map(status=><span key={status}><ReviewBadge status={status} t={t}/><small>{formatCount(sorted.filter(r=>r.status===status).length,language)}</small></span>)}</div></div><label><span>{t.sort}</span><select data-universal-sort value={f.sort} onChange={e=>change({sort:e.target.value as UniversalFilters["sort"]})}><option value="relevance">{t.relevance}</option><option value="name">{t.name}</option><option value="newest">{t.newest}</option>{(f.status==="all"||f.status==="static-reviewed")&&<option value="rating">{c.byRating}</option>}</select></label></div>
      {f.tags.length>0&&<div className="dl-selected-tags">{f.tags.map(tag=><button key={tag} type="button" onClick={()=>toggleTag(tag)}>#{tagOwner.has(tag)?resourceTag(tagOwner.get(tag)!,tag,language):tag} ×</button>)}</div>}
      {f.sort==="rating"&&ratingSweep==="done"&&matched.some(r=>r.status==="static-reviewed"&&!ctx.summaries[r.id])&&<p className="dl-muted">{c.ratingUnavailable}</p>}
      {f.sort==="rating"&&ratingSweep==="loading"?<div className="dl-panel dl-empty">…</div>:shown.length?<div className="dl-grid">{shown.map(r=>r.source==="three"?<ExampleCard key={r.id} item={r.item} language={language} t={t} onOpen={()=>setActive(r)}/>:<RepositoryCard key={r.id} item={r.item} language={language} t={t} onOpen={()=>setActive(r)}/>)}</div>:<div className="dl-panel dl-empty"><Search size={37}/><p>{f.sort==="rating"?(ctx.availability==="unavailable"||matched.some(r=>r.status==="static-reviewed"&&!ctx.summaries[r.id])?c.ratingUnavailable:c.noTop):t.noResults}</p><button type="button" className="dl-source-button" onClick={reset}>{t.clear}</button></div>}
      {last>1&&<nav className="dl-pagination" aria-label={t.page}><button type="button" disabled={current===1} onClick={()=>{setPage(current-1);listRef.current?.scrollIntoView({block:"start",behavior:"instant"})}}><ChevronLeft size={18}/>{t.previous}</button><span>{t.page} {current} / {last}</span><button type="button" disabled={current===last} onClick={()=>{setPage(current+1);listRef.current?.scrollIntoView({block:"start",behavior:"instant"})}}>{t.next}<ChevronRight size={18}/></button></nav>}
    </section>
    <details className="dl-panel dl-community-top dl-community-collapsed"><summary><Star size={18}/><strong>{c.top}</strong><span className="dl-muted">{ctx.availability==="unavailable"?c.ratingUnavailable:ctx.availability==="loading"?"…":top.length?formatCount(top.length,language):c.noRating}</span></summary><div className="dl-community-content"><p className="dl-muted">{c.separate}</p>
      {ctx.fixture&&<p className="dl-restricted" data-rating-fixture>{c.fixture}</p>}
      {ctx.availability==="unavailable"?<p className="dl-muted">{c.ratingUnavailable}</p>:ctx.availability==="loading"?<p className="dl-muted">…</p>:top.length?<div className="dl-top-grid">{top.map(({summary,resource},i)=><button type="button" data-top-resource={summary.itemId} key={summary.itemId} onClick={()=>setActive(resource!)}><span className="dl-top-rank">{i+1}</span><span><b>{resourceTitle(resource!,language)}</b><small>{ratingValue(summary.averageRating!,language)} / 5 · {formatCount(summary.ratingCount,language)}</small></span></button>)}</div>:<p className="dl-muted">{c.noTop}</p>}
    </div></details>
    {active?.source==="three"?<ExampleDialog item={active.item} source={catalog.source} language={language} t={t} selected={f.tags} onTag={toggleTag} onClose={closeActive}/>:active?.source==="repo"?<RepositoryDialog item={active.item} language={language} t={t} selected={f.tags} onTag={toggleTag} onClose={closeActive}/>:null}
    <section className="dl-panel dl-contact"><div><h2><CodeXml size={21}/>{t.contact}</h2><p>{t.contactNote}</p></div><Link className="dl-source-button" href="/support">{t.contact}</Link></section>
  </div>
}

export default function DeveloperLibrary({catalog,ledger,repositories,ratingsEnabled=true}:{catalog:Catalog;ledger:ReleaseLedger;repositories:RepositoryEntry[];ratingsEnabled?:boolean}){
  const {language}=useLanguage(),u=repoCopy[language],t=libraryCopy[language],c=universalCopy[language];
  const [section,setSection]=useState<"all"|"three"|"tools">("all");
  const searchParams=useSearchParams();
  const resourceParam=searchParams?.get("resource")??null;
  const requestedResource=resourceParam&&/^(?:three|repo):[a-z0-9_-]{1,115}$/.test(resourceParam)?resourceParam:null;
  useEffect(()=>{if(requestedResource)setSection("all")},[requestedResource]);
  const clearRequested=()=>{const url=new URL(window.location.href);url.searchParams.delete("resource");window.history.replaceState(window.history.state,"",url.href)};
  useEffect(()=>{const value=new URLSearchParams(window.location.search).get("section");if(value==="tools"||value==="three")setSection(value)},[]);
  const choose=(value:"all"|"three"|"tools")=>{setSection(value);const url=new URL(window.location.href);url.searchParams.delete("resource");if(value==="all")url.searchParams.delete("section");else url.searchParams.set("section",value);window.history.replaceState(window.history.state,"",url.href)};
  return <FeedbackProvider enabled={ratingsEnabled}><nav className="dl dl-section-nav" aria-label={t.title}>
    <div className="dl-section-tabs">
      <button type="button" data-library-section="all" aria-pressed={section==="all"} onClick={()=>choose("all")}><span>{c.allResources}</span><strong>{formatCount(catalog.items.length+repositories.length,language)}</strong></button>
      <button type="button" data-library-section="three" aria-pressed={section==="three"} onClick={()=>choose("three")}><span>{u.three}</span><strong>{formatCount(catalog.items.length,language)}</strong></button>
      <button type="button" data-library-section="tools" aria-pressed={section==="tools"} onClick={()=>choose("tools")}><span>{u.tools}</span><strong>{formatCount(repositories.length,language)}</strong></button>
    </div></nav>{section==="all"?<UniversalLibrary catalog={catalog} repositories={repositories} requestedResource={requestedResource} onClearRequested={clearRequested}/>:section==="three"?<ThreeLibrary catalog={catalog} ledger={ledger}/>:<RepositoryCatalog repositories={repositories}/>}</FeedbackProvider>
}
