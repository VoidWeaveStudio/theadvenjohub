import {getCsrfToken} from "@/core/lib/clientUtils";
import type {Language} from "@/core/i18n/types";
export type Currency="SOL"|"TANJO"|"USDC"|"USDT"|"USD";
export type ProjectType="game"|"app";
export type Description=Partial<Record<Language,string>>;
export type CreatorProfile={id:string;slug:string;displayName:string;githubHandle:string;status:string;payoutStatus:string;bio?:string;website?:string;reason?:string;updatedAt?:string};
export type ProjectMetadata={license?:string|null;licensePath?:string|null;supportedLanguages?:Language[];features?:string[];requirements?:string|null};
export type ProjectDraft=ProjectMetadata&{slug:string;title:string;type:ProjectType;repo:string;donationsEnabled?:boolean;accessKind:"free"|"paid";description:Description;priceCurrency:Currency|null;priceAmountAtomic:string|null;usdCents:number|null};
export type CreatorProject=ProjectDraft&{id:string;status:string;updatedAt?:string;publisher?:{slug:string;displayName:string};reason?:string;priceVersion?:number;metadata?:ProjectMetadata};
export type CreatorSku={id:string;slug:string;title:string;kind:"entitlement"|"consumable";priceCurrency:Currency;priceAmountAtomic:string|null;usdCents:number|null;quantity?:number;status:string;createdAt?:string};
export type Revision={id:string;commitSha:string;status:string;createdAt:string;mediaPaths:string[];externalServers:string[];reason?:string;reviewNote?:string|null;projectId?:string;evidence?:{source:boolean;license:boolean;dependencies:boolean;staticReview:boolean;runtimePolicy:boolean;artifactSha:string|null;auditReportSha:string|null};updatedAt?:string};
export type PublicPublisher={slug:string;displayName:string;bio?:string;website?:string;githubHandle?:string;verified?:boolean};
export type PublicProject=ProjectDraft&{id:string;revisionId:string;commitSha:string;priceVersion:number;publisher:PublicPublisher;mediaPaths:string[];updatedAt:string;skus?:CreatorSku[];metadata?:ProjectMetadata};
export type CabinetData={profile:CreatorProfile|null;projects:CreatorProject[];fixture?:boolean};
export type OwnerScopeInput={isLoading:boolean;isAuthorized:boolean;userWallet:string|null;activeWallet:string|null;walletMismatch:boolean};
export function ownerScope(auth:OwnerScopeInput){
 return !auth.isLoading&&auth.isAuthorized&&auth.userWallet&&!auth.walletMismatch?auth.userWallet+":"+(auth.activeWallet??"disconnected"):null;
}
export class CreatorApiError extends Error {constructor(public status:number,public code:string){super("creator request failed")}}
function safePath(path:string){
 return /^\/api\/(?:creator(?:\/[a-zA-Z0-9_-]+)*|admin\/creator)(?:\?[a-zA-Z0-9_=&%+.-]*)?$/.test(path);
}
export async function creatorRequest<T>(path:string,options:{method?:"GET"|"POST"|"PATCH"|"PUT"|"DELETE";body?:unknown;signal?:AbortSignal;public?:boolean}={}):Promise<T>{
 if(!safePath(path))throw new CreatorApiError(400,"invalid_path");
 const method=options.method??"GET",headers:Record<string,string>={"Accept":"application/json"};
 if(method!=="GET"){headers["Content-Type"]="application/json";const token=getCsrfToken();if(token)headers["x-csrf-token"]=token}
 const r=await fetch(path,{method,headers,credentials:options.public?"omit":"include",cache:"no-store",redirect:"error",signal:options.signal,...(method==="GET"?{}:{body:JSON.stringify(options.body??{})})});
 if(!r.ok){let code="creator_unavailable";try{const v=await r.json();if(typeof v?.error==="string"&&/^[a-z_]{1,75}$/.test(v.error))code=v.error}catch{}throw new CreatorApiError(r.status,code)}
 if(!r.headers.get("content-type")?.includes("application/json"))throw new CreatorApiError(500,"invalid_response");
 return await r.json() as T;
}
export const creatorPath={
 me:"/api/creator/me",projects:"/api/creator/projects",project:(id:string)=>"/api/creator/projects/"+encodeURIComponent(id),revisions:(id:string)=>"/api/creator/projects/"+encodeURIComponent(id)+"/revisions",public:"/api/creator/public",publicProject:(slug:string)=>"/api/creator/public/"+encodeURIComponent(slug),publisher:(slug:string)=>"/api/creator/publishers/"+encodeURIComponent(slug),skus:(id:string)=>"/api/creator/projects/"+encodeURIComponent(id)+"/skus",orders:"/api/creator/orders",donations:"/api/creator/donations",sales:"/api/creator/sales",analytics:"/api/creator/analytics",payout:"/api/creator/payout",quote:"/api/creator/checkout/quote",confirm:"/api/creator/checkout/confirm",claim:(slug:string)=>"/api/creator/claim/"+encodeURIComponent(slug),launch:(slug:string)=>"/api/creator/launch/"+encodeURIComponent(slug),save:(id:string)=>"/api/creator/save/"+encodeURIComponent(id),importSave:(id:string)=>"/api/creator/save/"+encodeURIComponent(id)+"/import",admin:"/api/admin/creator"
};
export const LANGUAGES:Language[]=["en","ru","be","es","it","zh","zh-tw","ja","ko","vi","id","fil"];
export const langName:Record<Language,string>={en:"English",ru:"Русский",be:"Беларуская",es:"Español",it:"Italiano",zh:"简体中文","zh-tw":"繁體中文",ja:"日本語",ko:"한국어",vi:"Tiếng Việt",id:"Bahasa Indonesia",fil:"Filipino"};
export function localizedDescription(desc:Description|undefined,language:Language){
 if(!desc)return "";return desc[language]??desc.en??desc.ru??"";
}
export function validSlug(s:string){return /^[a-z0-9][a-z0-9-]{1,62}[a-z0-9]$/.test(s)&&!s.includes("--")}
export function normalizeRepo(s:string){
 const value=s.trim().replace(/^https:\/\/github\.com\//i,"").replace(/\.git$/i,"").replace(/\/$/,"");
 return /^[A-Za-z0-9][A-Za-z0-9-]{0,38}\/[A-Za-z0-9_.-]{1,100}$/.test(value)&&!value.includes("..")?value:null;
}
export function repoUrl(r:string){const repo=normalizeRepo(r);return repo?"https://github.com/"+repo:null}
export function validCommit(s:string){return /^[a-f0-9]{40}$/i.test(s)}
export function safeMediaPath(s:string){return /^(?:[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+\.(?:png|jpg|jpeg|webp|mp4|webm)$/i.test(s)&&!s.split("/").some(v=>v==="."||v==="..")&&s.length<=240}
export function pinnedMediaUrl(repo:string,commit:string,path:string){const base=repoUrl(repo);return base&&validCommit(commit)&&safeMediaPath(path)?base+"/blob/"+commit+"/"+path.split("/").map(encodeURIComponent).join("/"):null}
export function safeExternalUrl(s:string){
 try{const u=new URL(s);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&u.hostname.includes(".")&&u.href.length<=500?u.href:null}catch{return null}
}
const precision:Record<Currency,number>={SOL:9,TANJO:0,USDC:6,USDT:6,USD:2};
export function amountToAtomic(value:string,currency:Currency){
 const v=value.trim(),d=precision[currency];if(!/^(?:0|[1-9]\d{0,19})(?:\.\d+)?$/.test(v))return null;
 const [whole,fraction=""]=v.split(".");if(fraction.length>d)return null;
 const atomic=BigInt(whole)*10n**BigInt(d)+BigInt(fraction.padEnd(d,"0")||"0");
 return atomic>0n&&atomic<=18446744073709551615n?atomic.toString():null;
}
export function atomicToAmount(value:string|null|undefined,currency:Currency|null|undefined){
 if(!value||!currency||!/^\d+$/.test(value))return "";
 const d=precision[currency];if(d===0)return value;const p=value.padStart(d+1,"0"),frac=p.slice(-d).replace(/0+$/,"");return p.slice(0,-d)+(frac?"."+frac:"");
}
export function priceLabel(project:Pick<ProjectDraft,"accessKind"|"priceCurrency"|"priceAmountAtomic"|"usdCents">){
 if(project.accessKind==="free")return null;
 const {priceCurrency:c,usdCents,priceAmountAtomic}=project;
 return c==="USD"&&Number.isSafeInteger(usdCents)&&usdCents!==null?atomicToAmount(String(usdCents),"USD")+" USD":c&&priceAmountAtomic?atomicToAmount(priceAmountAtomic,c)+" "+c+(c==="TANJO"?" atomic":""):null;
}
export function validUuid(id:string){return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)}
export function formatDate(value:string|undefined,language:Language){if(!value)return "—";const d=new Date(value);return Number.isFinite(+d)?d.toLocaleString(language==="fil"?"fil-PH":language):"—"}
