import { projectDefs, type ProjectDef, type ProjectSlug } from "./repository-copy";
import { LANGUAGES, type Language } from "@/core/i18n/types";
import { REVIEW_STATUSES, type ReviewStatus } from "./schema";

export type LocalizedAudit = Partial<Record<Language,string>> & { en: string; ru: string };
export type RepositoryFinding = { path:string;detail:LocalizedAudit;detailOriginal?:string;summaryTranslation?:boolean };
export type RiskSeverity = "requires-review"|"high-review"|"critical-hold-rpc"|"critical-hold-supply-chain";
export type RepositoryLifecycle = "candidate"|"deprecated-historical"|"experimental";
export type RepositoryMeta = {
  slug: ProjectSlug; repo: string; commit: string|null; commitDate: string|null;
  releaseTag: string|null; releaseDate: string|null; stars: number|null; forks: number|null;
  openIssues: number|null; watchers: number|null; observedAt: string|null;
  statsDisplay: Partial<Record<"stars"|"forks"|"openIssues"|"watchers", string>>; checkedFiles: string[];
  coverage: {regularFiles:number;scannedUtf8:number;archiveSha256:string|null;scannerDate:string|null}|null;
  license: string|null; licenseNote: string|LocalizedAudit|null; previewUrl: string|null;
  status: ReviewStatus; summary: LocalizedAudit|null; findings: RepositoryFinding[];
  limitations: LocalizedAudit|null; checkedAt: string|null; checkedScope: LocalizedAudit|null;
  riskSeverity:RiskSeverity|null; advisoryUrl:string|null;lifecycle:RepositoryLifecycle|null;licenseNoteOriginal:string|null;
};
export type RepositoryEntry = { definition: ProjectDef; meta: RepositoryMeta };
const defBySlug = new Map<string,ProjectDef>(projectDefs.map(p=>[p.slug,p]));
const isRecord = (v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const bounded=(v:unknown,max=2500):string|null=>typeof v==="string"&&v.trim()&&v.length<=max?v.trim():null;
const timestamp=(v:unknown):string|null=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z)?$/.test(v)&&Number.isFinite(Date.parse(v))?v:null;
const metric=(v:unknown):number|null=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=0?v:null;
function localization(v:unknown):LocalizedAudit|null {
  if(!isRecord(v))return null;
  const en=bounded(v.en,5000),ru=bounded(v.ru,5000);
  if(!en||!ru)return null;
  return {en,ru,...Object.fromEntries(LANGUAGES.map(l=>[l,bounded(v[l],5000)]).filter(([,s])=>s!==null))};
}
function blankMeta(d:ProjectDef):RepositoryMeta {
  return {slug:d.slug,repo:d.repo,commit:null,commitDate:null,releaseTag:null,releaseDate:null,stars:null,forks:null,openIssues:null,watchers:null,observedAt:null,statsDisplay:{},checkedFiles:[],coverage:null,license:null,licenseNote:null,previewUrl:null,status:"review-required",summary:null,findings:[],limitations:null,checkedAt:null,checkedScope:null,riskSeverity:null,advisoryUrl:null,lifecycle:null,licenseNoteOriginal:null};
}
const allowedPath=/^(?!.*(?:^|\/)\.\.(?:\/|$))[A-Za-z0-9_.()@+-]+(?:\/[A-Za-z0-9_.()@+-]+)*$/;
export function pinnedRepositoryUrl(meta:RepositoryMeta) {
  return meta.commit ? "https://github.com/"+meta.repo+"/tree/"+meta.commit : null;
}
export function pinnedFindingUrl(meta:RepositoryMeta,path:string) {
  return meta.commit&&allowedPath.test(path)&&!path.startsWith(".") ? "https://github.com/"+meta.repo+"/blob/"+meta.commit+"/"+path : null;
}
function advisory(v:unknown,repo:string):string|null {
 if(typeof v!=="string")return null;
 const base="https://github.com/"+repo+"/security/advisories";
 if(v===base)return v;
 if(v.startsWith(base+"/")&&/^GHSA-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}$/i.test(v.slice(base.length+1)))return v;
 return null;
}
function preview(v:unknown,repo:string,commit:string|null):string|null {
  if(!commit||typeof v!=="string"||v.length>1000)return null;
  const raw="https://raw.githubusercontent.com/"+repo+"/"+commit+"/";
  const blob="https://github.com/"+repo+"/blob/"+commit+"/";
  const base=v.startsWith(raw)?raw:v.startsWith(blob)?blob:null;
  if(!base)return null;
  const name=v.slice(base.length);
  return allowedPath.test(name)&&/\.(?:png|jpe?g|webp)$/i.test(name)?raw+name:null;
}
export function validateRepositoryCatalog(raw:unknown):RepositoryEntry[] {
  if(!Array.isArray(raw))throw Error("Repository catalog must be an array");
  const found=new Map<string,RepositoryMeta>();
  for(const v of raw){
    if(!isRecord(v)||typeof v.slug!=="string")throw Error("Invalid repository record");
    const d=defBySlug.get(v.slug);
    if(!d||found.has(v.slug))throw Error("Unknown or duplicate repository slug: "+v.slug);
    if(typeof v.repo!=="string"||v.repo.toLowerCase()!==d.repo.toLowerCase())throw Error("Repository identity mismatch: "+v.slug);
    const result=blankMeta(d);
    const commit=typeof v.commit==="string"&&/^[0-9a-f]{40}$/.test(v.commit)?v.commit:null;
    const status=REVIEW_STATUSES.includes(v.status as ReviewStatus)?v.status as ReviewStatus:"review-required";
    Object.assign(result,{commit,commitDate:commit?timestamp(v.commitDate):null,releaseTag:bounded(v.releaseTag,120),releaseDate:timestamp(v.releaseDate),stars:metric(v.stars),forks:metric(v.forks),openIssues:metric(v.openIssues),watchers:metric(v.watchers),observedAt:timestamp(v.observedAt),license:bounded(v.license,300),licenseNote:bounded(v.licenseNote,2500)??localization(v.licenseNote),previewUrl:preview(v.previewUrl,d.repo,commit),status,summary:localization(v.summary),limitations:localization(v.limitations),checkedAt:timestamp(v.checkedAt)??timestamp(v.verifiedAt),checkedScope:localization(v.checkedScope)});
    if(isRecord(v.coverage)){const regularFiles=metric(v.coverage.regularFiles),scannedUtf8=metric(v.coverage.scannedUtf8);if(regularFiles!==null&&scannedUtf8!==null&&scannedUtf8<=regularFiles)result.coverage={regularFiles,scannedUtf8,archiveSha256:typeof v.coverage.archiveSha256==="string"&&/^[0-9a-f]{64}$/.test(v.coverage.archiveSha256)?v.coverage.archiveSha256:null,scannerDate:timestamp(v.coverage.scannerDate)};}
    if(isRecord(v.statsDisplay)){for(const key of ["stars","forks","openIssues","watchers"] as const){const value=v.statsDisplay[key];if(typeof value==="string"&&/^\d+(?:\.\d+)?[kKmM]$/.test(value))result.statsDisplay[key]=value;}}
    if(Array.isArray(v.checkedFiles))result.checkedFiles=v.checkedFiles.slice(0,80).map(x=>bounded(x,500)).filter((x):x is string=>x!==null);
    if(Array.isArray(v.findings))result.findings=v.findings.slice(0,80).flatMap(f=>{if(!isRecord(f))return [];const path=bounded(f.path,500),detail=localization(f.detail);if(!path||!detail)return [];const original=bounded(f.detailOriginal,5000);return [{path,detail,...(f.summaryTranslation===true&&original===detail.en?{detailOriginal:original,summaryTranslation:true}:{})}];});
    if(["requires-review","high-review","critical-hold-rpc","critical-hold-supply-chain"].includes(String(v.riskSeverity)))result.riskSeverity=v.riskSeverity as RiskSeverity;
    result.advisoryUrl=advisory(v.advisoryUrl,d.repo);
    if(["candidate","deprecated-historical","experimental"].includes(String(v.lifecycle)))result.lifecycle=v.lifecycle as RepositoryLifecycle;
    result.licenseNoteOriginal=bounded(v.licenseNoteOriginal,5000);
    if(result.status==="static-reviewed"&&(d.reviewPolicy==="candidate"||result.riskSeverity?.startsWith("critical-")||!commit||!result.commitDate||!result.checkedAt||!result.checkedScope||!result.summary||!result.limitations||!result.findings.length))result.status="review-required";
    found.set(d.slug,result);
  }
  return projectDefs.map(definition=>({definition,meta:found.get(definition.slug)??blankMeta(definition)}));
}
