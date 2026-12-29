import { z } from "zod";
export const LANGUAGES=["en","ru","be","es","it","zh","zh-tw","ja","ko","vi","id","fil"] as const;
export const ASSETS=["SOL","TANJO","USDC","USDT"] as const;
export const FEES={free:0,listing:0,donation:100,game:500,sku:500} as const;
const U64=18446744073709551615n;
const clean=(s:string)=>!(/[\u0000-\u001f\u007f]/u.test(s));
const text=(max:number)=>z.string().trim().min(1).max(max).refine(clean);
const longText=(max:number)=>z.string().trim().min(1).max(max).refine(s=>!(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(s)));
export const uuid=z.string().uuid();
export const slug=z.string().min(3).max(64).regex(/^[a-z0-9][a-z0-9-]*[a-z0-9]$/).refine(s=>!s.includes("--"));
const githubHandle=z.string().min(1).max(39).regex(/^[a-z\d]+(?:-[a-z\d]+)*$/i);
export const repo=z.string().max(164).refine(v=>{const [a,b,...extra]=v.split("/");return !extra.length&&githubHandle.safeParse(a).success&&!!b&&/^[A-Za-z0-9_.-]{1,100}$/.test(b)&&b!=="."&&b!==".."&&!b.endsWith(".git");}).transform(s=>s.toLowerCase());
export const commitSha=z.string().regex(/^[a-f0-9]{40}$/);
export const revisionMediaPath=z.string().max(240).refine(v=>/^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*\.(?:png|jpg|jpeg|webp|mp4|webm)$/i.test(v)&&!v.split("/").some(x=>x==="."||x===".."));
export function safeServerOrigin(value:string):string|null {
 try{
  const url=new URL(value);
  if(url.protocol!=="https:"||url.username||url.password||url.port||url.pathname!=="/"||url.search||url.hash)return null;
  const host=url.hostname.toLowerCase();
  if(!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host)||host.endsWith(".local")||host.endsWith(".internal")||host.endsWith(".localhost")||host.endsWith(".test")||host==="theadvenjo.online"||host.endsWith(".theadvenjo.online")||host.split(".").some(x=>x.startsWith("xn--")))return null;
  return url.origin;
 }catch{return null;}
}
const externalServer=z.string().max(256).transform((s,ctx)=>{const origin=safeServerOrigin(s);if(!origin){ctx.addIssue({code:"custom",message:"invalid_server_origin"});return z.NEVER;}return origin;});
const description=z.object({en:longText(3000).optional(),ru:longText(3000).optional(),be:longText(3000).optional(),es:longText(3000).optional(),it:longText(3000).optional(),zh:longText(3000).optional(),"zh-tw":longText(3000).optional(),ja:longText(3000).optional(),ko:longText(3000).optional(),vi:longText(3000).optional(),id:longText(3000).optional(),fil:longText(3000).optional()}).strict().refine(v=>Object.values(v).some(x=>typeof x==="string"&&x.trim()));
const atomic=z.string().regex(/^[1-9][0-9]{0,19}$/).refine(v=>{try{return BigInt(v)<=U64}catch{return false}});
export const profileInput=z.object({slug,displayName:text(80),githubHandle}).strict();
const priceFields={accessKind:z.enum(["free","paid"]),priceCurrency:z.enum([...ASSETS,"USD"]).nullable(),priceAmountAtomic:atomic.nullable(),usdCents:z.number().int().min(1).max(100_000_000).nullable()};
function validPrice(v:{accessKind:string;priceCurrency:string|null;priceAmountAtomic:string|null;usdCents:number|null}){
 return v.accessKind==="free"?v.priceCurrency===null&&v.priceAmountAtomic===null&&v.usdCents===null:v.priceCurrency==="USD"?v.usdCents!==null&&v.priceAmountAtomic===null:v.priceCurrency!==null&&v.priceAmountAtomic!==null&&v.usdCents===null;
}
const licensePath=z.string().max(200).refine(v=>/^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(v)&&!v.split("/").some(x=>x==="."||x===".."));
const projectFields={title:text(120),type:z.enum(["game","app"]),repo,description,license:text(100).optional(),licensePath:licensePath.optional(),supportedLanguages:z.array(z.enum(LANGUAGES)).max(12).optional(),features:z.array(text(300)).max(30).optional(),requirements:longText(2500).optional(),donationsEnabled:z.boolean().optional().default(false),...priceFields};
export const projectInput=z.object({slug,...projectFields}).strict().refine(validPrice,{message:"invalid_price"});
export const projectEditInput=z.object(projectFields).strict().refine(validPrice,{message:"invalid_price"});
export const revisionInput=z.object({commitSha,mediaPaths:z.array(revisionMediaPath).max(16).optional().default([]),externalServers:z.array(externalServer).max(8).optional().default([])}).strict().refine(v=>new Set(v.mediaPaths).size===v.mediaPaths.length&&new Set(v.externalServers).size===v.externalServers.length,{message:"duplicate_resource"});
const skuFields={slug,title:text(120),kind:z.enum(["entitlement","consumable"]),priceCurrency:z.enum([...ASSETS,"USD"]),priceAmountAtomic:atomic.nullable(),usdCents:z.number().int().min(1).max(100_000_000).nullable(),quantity:z.number().int().min(1).max(100000).optional().default(1)};
export const skuInput=z.object(skuFields).strict().refine(v=>validPrice({...v,accessKind:"paid"})&&(v.kind!=="entitlement"||v.quantity===1));
export const moderationInput=z.object({targetType:z.enum(["profile","revision","project","sku"]),id:uuid,decision:z.enum(["approve","reject","request_changes","block","quarantine"]),reason:text(1500),wallet:z.string().max(44),signature:z.string().max(100),timestamp:z.number(),nonce:z.string().max(128)}).strict();
export function boundedSave(value:unknown):boolean{
 if(!value||typeof value!=="object"||Array.isArray(value))return false;
 let count=0;
 const visit=(x:unknown,depth:number):boolean=>{
  if(depth>20||++count>10000)return false;
  if(x===null||typeof x==="boolean")return true;
  if(typeof x==="number")return Number.isFinite(x);
  if(typeof x==="string")return x.length<=8192;
  if(Array.isArray(x))return x.length<=2000&&x.every(v=>visit(v,depth+1));
  if(!x||typeof x!=="object")return false;
  return Object.entries(x).every(([k,v])=>k.length<=128&&k!=="__proto__"&&k!=="constructor"&&k!=="prototype"&&visit(v,depth+1));
 };
 try{return visit(value,0)&&new TextEncoder().encode(JSON.stringify(value)).byteLength<=65536;}catch{return false;}
}
export const saveInput=z.object({version:z.number().int().min(0).max(2147483646),data:z.unknown().refine(boundedSave)}).strict();
export const guestImportInput=z.object({version:z.literal(0),data:z.unknown().refine(boundedSave),expectedWallet:z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/),revisionId:uuid}).strict();
export function runtimeDomain(raw:string|undefined):string|null {
 if(!raw||raw!==raw.trim().toLowerCase()||!safeServerOrigin("https://"+raw)||raw==="theadvenjo.online"||raw.endsWith(".theadvenjo.online")||raw.endsWith(".com")&&raw.split(".").length!==2)return null;


 return raw;
}
export function artifactPath(projectId:string,sha:string){return "projects/"+projectId+"/"+sha+"/index.html";}
export function launchUrl(projectId:string,sha:string,artifactKey:string,domain:string|undefined):string|null{
 const d=runtimeDomain(domain);
 if(!d||!uuid.safeParse(projectId).success||!commitSha.safeParse(sha).success||artifactKey!==artifactPath(projectId,sha))return null;
 return "https://"+projectId.replaceAll("-","")+"-"+sha.slice(0,24)+"."+d+"/"+artifactKey;
}
