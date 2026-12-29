import { verifyCSRF } from "@/core/auth/lib/csrf";

export type ModerationStatus = "none" | "pending" | "published" | "hidden";
export type RatingSummary = { itemId:string;ratingCount:number;averageRating:number|null;reviewCount:number };
export type Aggregate = { itemId:string;ratingCount:number;ratingSum:number;reviewCount:number };
export type RatingRow = { id:string;itemId:string;rating:number;reviewText:string|null;reviewStatus:ModerationStatus;revision:number;updatedAt:Date };
export type Principal = {userId:string;wallet:string};
export type Admin = {userId:string};
export type RatingInput = {itemId:string;rating:number;text:string|null};
export type RatingEligibility = {known:ReadonlySet<string>;approved:ReadonlySet<string>};
export type RateLimit = (key:string, max:number, windowMs:number) => Promise<{allowed:boolean;resetAt:number}>;
export interface RatingStore {
  aggregates(ids:readonly string[]):Promise<Aggregate[]>;
  reviews(itemId:string,limit:number,offset:number):Promise<RatingRow[]>;
  own(userId:string,itemId:string):Promise<RatingRow|null>;
  account(p:Principal):Promise<"active"|"forbidden">;
  write(p:Principal,input:RatingInput):Promise<RatingRow|null>;
  moderationQueue(status:Exclude<ModerationStatus,"none">,limit:number,offset:number):Promise<RatingRow[]>;
  moderate(id:string,revision:number,decision:"approve"|"hide",approvedIds:readonly string[]):Promise<RatingRow|null>;
}
export interface RatingsDeps {
  catalog:RatingEligibility;
  store:RatingStore;
  identity(req:Request):Promise<Principal|null>;
  admin(req:Request):Promise<Admin|null>;
  verifyAdminAction(req:Request,body:Record<string,unknown>,id:string):Promise<Response|null>;
  rateLimit:RateLimit;
  clientIp(req:Request):string;
  trustedOrigin?:string;
}
const MAX_IDS=50,MAX_REVIEW=1000,MAX_BODY=8192,MAX_RANKING=20;
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ITEM=/^(three|repo):[a-z0-9_-]{1,115}$/;
const FORBIDDEN_TEXT=/[<>\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/u;
const HEADERS = {"Cache-Control":"private, no-store, max-age=0", "Vary":"Cookie, Authorization", "X-Content-Type-Options":"nosniff"};
export function json(data:unknown,status=200,headers:Record<string,string>={}):Response {
  return Response.json(data,{status,headers:{...HEADERS,...headers}});
}
const error=(code:string,status:number,headers:Record<string,string>={})=>json({error:code},status,headers);
const unavailable=()=>error("ratings_unavailable",503,{"Retry-After":"3"});
function record(v:unknown):v is Record<string,unknown>{return !!v&&typeof v==="object"&&!Array.isArray(v);}
function validItem(v:unknown,c:RatingEligibility):v is string{return typeof v==="string"&&ITEM.test(v)&&c.known.has(v)}
const exactKeys=(v:Record<string,unknown>,keys:string[])=>Object.keys(v).every(k=>keys.includes(k));
export function normalizeInput(value:unknown,c:RatingEligibility):RatingInput|null {
  if(!record(value)||!exactKeys(value,["itemId","rating","text"])||!validItem(value.itemId,c)||typeof value.rating!=="number"||!Number.isInteger(value.rating)||value.rating<1||value.rating>5)return null;
  if(value.text!==undefined&&value.text!==null&&typeof value.text!=="string")return null;
  const raw=typeof value.text==="string"?value.text:"";
  if(raw.length>MAX_REVIEW||FORBIDDEN_TEXT.test(raw))return null;
  const text=raw.normalize("NFC").trim();
  if(text.length>MAX_REVIEW||new TextEncoder().encode(text).length>4000||FORBIDDEN_TEXT.test(text))return null;
  return {itemId:value.itemId,rating:value.rating,text:text||null};
}
async function readBody(req:Request):Promise<unknown>{
  if(req.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json")throw new Error("invalid_body");
  const declared=req.headers.get("content-length");
  if(declared!==null&&(!/^\d+$/.test(declared)||Number(declared)>MAX_BODY))throw new Error("invalid_body");
  const reader=req.body?.getReader();
  if(!reader)throw new Error("invalid_body");
  const chunks:Uint8Array[]=[];let n=0;
  try {
    while(true){const part=await reader.read();if(part.done)break;n+=part.value.byteLength;if(n>MAX_BODY){void reader.cancel().catch(()=>{});throw new Error("invalid_body");}chunks.push(part.value);}
  } finally{reader.releaseLock();}
  const bytes=new Uint8Array(n);let off=0;
  for(const chunk of chunks){bytes.set(chunk,off);off+=chunk.byteLength;}
  return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
}
function trustedWrite(req:Request, trustedOrigin?:string):boolean{
  try {
    const origin=req.headers.get("origin");
    if(!origin||origin==="null")return false;
    const expected=trustedOrigin?new URL(trustedOrigin).origin:new URL(req.url).origin;
    if(origin!==expected)return false;
    const site=req.headers.get("sec-fetch-site");
    if(site&&site!=="same-origin")return false;
    return verifyCSRF(req);
  } catch{return false}
}
function privateReadAllowed(req:Request,trustedOrigin?:string):boolean {
  try { const expected=trustedOrigin?new URL(trustedOrigin).origin:new URL(req.url).origin;
    const origin=req.headers.get("origin"),site=req.headers.get("sec-fetch-site");
    return (!origin||origin===expected)&&(!site||site==="same-origin"||site==="none");
  } catch{return false}
}
function validPrincipal(p:Principal|null):p is Principal{return !!p&&UUID.test(p.userId)&&/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(p.wallet);}
function publicReview(row:RatingRow){
  if(row.reviewStatus!=="published"||!row.reviewText)return null;
  return {id:row.id,nickname:"#"+row.id.replace(/-/g,"").slice(0,12),rating:row.rating,text:row.reviewText,updatedAt:row.updatedAt.toISOString()};
}
function ownReview(row:RatingRow|null){return row?{rating:row.rating,text:row.reviewText,moderationStatus:row.reviewStatus}:null;}
function publicAggregate(a:Aggregate):RatingSummary {return {itemId:a.itemId,ratingCount:a.ratingCount,averageRating:a.ratingCount?Math.round(100*a.ratingSum/a.ratingCount)/100:null,reviewCount:a.reviewCount};}
function aggregateMap(rows:Aggregate[],allowed:ReadonlySet<string>):Map<string,Aggregate>{
  const map=new Map<string,Aggregate>();
  for(const x of rows){
    if(!allowed.has(x.itemId)||map.has(x.itemId)||!Number.isSafeInteger(x.ratingCount)||x.ratingCount<1||
      !Number.isSafeInteger(x.ratingSum)||x.ratingSum<x.ratingCount||x.ratingSum>x.ratingCount*5||
      !Number.isSafeInteger(x.reviewCount)||x.reviewCount<0||x.reviewCount>x.ratingCount)throw new Error("invalid aggregate");
    map.set(x.itemId,x);
  }
  return map;
}
export function rankRatings(rows:Aggregate[],allowed:ReadonlySet<string>):RatingSummary[]{
  return [...aggregateMap(rows,allowed).values()].sort((a,b)=>(b.ratingSum/b.ratingCount)-(a.ratingSum/a.ratingCount)||b.ratingCount-a.ratingCount||(a.itemId<b.itemId?-1:a.itemId>b.itemId?1:0)).slice(0,MAX_RANKING).map(publicAggregate);
}
function zero(itemId:string):RatingSummary{return{itemId,ratingCount:0,averageRating:null,reviewCount:0}}
function onlyParams(p:URLSearchParams,allowed:string[]){return [...p.keys()].every(k=>allowed.includes(k));}
function pagination(p:URLSearchParams,maxLimit=50):{limit:number;offset:number}|null{
  if(p.getAll("limit").length>1||p.getAll("offset").length>1)return null;
  const limit=p.get("limit")??"20",offset=p.get("offset")??"0";
  if(!/^\d{1,2}$/.test(limit)||!/^\d{1,4}$/.test(offset)||+limit<1||+limit>maxLimit||+offset>5000)return null;
  return {limit:+limit,offset:+offset};
}
function moderationDTO(row:RatingRow){return {id:row.id,itemId:row.itemId,rating:row.rating,text:row.reviewText,moderationStatus:row.reviewStatus,revision:row.revision,updatedAt:row.updatedAt.toISOString()};}
export function createRatingHandlers(d:RatingsDeps) {
  const allApproved=[...d.catalog.approved];
  async function limit(key:string,max:number,ms:number){const rl=await d.rateLimit(key,max,ms);return rl.allowed?null:error("ratings_rate_limited",429,{"Retry-After":String(Math.max(1,Math.ceil((rl.resetAt-Date.now())/1000)))});}
  const ip=(req:Request)=>d.clientIp(req).slice(0,100);
  async function getSummaries(req:Request){
    try{
      const p=new URL(req.url).searchParams,ids=p.getAll("ids");
      if(!onlyParams(p,["ids"])||ids.length>MAX_IDS||ids.some(id=>!validItem(id,d.catalog)))return error("invalid_item",400);
      const limited=await limit("read:"+ip(req),120,60_000);if(limited)return limited;
      const rows=await d.store.aggregates(allApproved),map=aggregateMap(rows,d.catalog.approved);
      const summaries=[...new Set(ids)].filter(id=>d.catalog.approved.has(id)).map(id=>map.has(id)?publicAggregate(map.get(id)!):zero(id));
      return json({summaries,ranking:rankRatings(rows,d.catalog.approved),rankingOrder:"average_desc_count_desc_item_asc"});
    }catch{return unavailable()}
  }
  async function getReviews(req:Request){
    try{
      const p=new URL(req.url).searchParams,itemId=p.get("itemId"),page=pagination(p);
      if(!onlyParams(p,["itemId","limit","offset"])||p.getAll("itemId").length!==1||!validItem(itemId,d.catalog)||!page)return error("invalid_item",400);
      const limited=await limit("read:"+ip(req),120,60_000);if(limited)return limited;
      if(!d.catalog.approved.has(itemId))return json({reviews:[],myReview:null,canRate:false,hasMore:false});
      const rows=await d.store.reviews(itemId,page.limit+1,page.offset);
      const reviews=rows.slice(0,page.limit).map(publicReview).filter(Boolean);
      let pUser:Principal|null=null;let authUnavailable=false;
      if(privateReadAllowed(req,d.trustedOrigin))try{pUser=await d.identity(req);}catch{authUnavailable=true;}
      const canRate=validPrincipal(pUser)&&await d.store.account(pUser)==="active";
      const myReview=canRate&&pUser?ownReview(await d.store.own(pUser.userId,itemId)):null;
      return json({reviews,myReview,canRate,hasMore:rows.length>page.limit,authUnavailable});
    }catch{return unavailable()}
  }
  async function putReview(req:Request){
    try{
      if(!trustedWrite(req,d.trustedOrigin))return error("invalid_csrf_or_origin",403);
      const pre=await limit("write-ip:"+ip(req),30,60_000);if(pre)return pre;
      const p=await d.identity(req);
      if(!validPrincipal(p))return error("unauthorized",401);
      if(await d.store.account(p)!=="active")return error("forbidden",403);
      const limited=await limit("write-user:"+p.userId,10,60_000);if(limited)return limited;
      let raw:unknown;try{raw=await readBody(req);}catch{return error("invalid_rating",400);}
      const input=normalizeInput(raw,d.catalog);
      if(!input)return error("invalid_rating",400);
      if(!d.catalog.approved.has(input.itemId))return error("item_not_eligible",403);
      const stored=await d.store.write(p,input);
      if(!stored)return error("forbidden",403);
      let summary:RatingSummary|null=null;
      try{const rows=await d.store.aggregates([input.itemId]),map=aggregateMap(rows,d.catalog.approved);summary=map.has(input.itemId)?publicAggregate(map.get(input.itemId)!):zero(input.itemId);}catch{}
      return json({myReview:ownReview(stored),summary});
    }catch{return unavailable()}
  }
  async function getModeration(req:Request){
    try{
      if(!privateReadAllowed(req,d.trustedOrigin))return error("invalid_origin",403);
      const a=await d.admin(req);if(!a)return error("unauthorized",401);
      const p=new URL(req.url).searchParams,status=p.get("status")??"pending",page=pagination(p);
      if(!onlyParams(p,["status","limit","offset"])||p.getAll("status").length>1||!["pending","published","hidden"].includes(status)||!page)return error("invalid_query",400);
      const limited=await limit("moderate-read:"+a.userId,60,60_000);if(limited)return limited;
      const rows=await d.store.moderationQueue(status as Exclude<ModerationStatus,"none">,page.limit+1,page.offset);
      return json({reviews:rows.slice(0,page.limit).map(moderationDTO),hasMore:rows.length>page.limit});
    }catch{return unavailable()}
  }
  async function putModeration(req:Request){
    try{
      if(!trustedWrite(req,d.trustedOrigin))return error("invalid_csrf_or_origin",403);
      const a=await d.admin(req);if(!a)return error("unauthorized",401);
      const limited=await limit("moderate-write:"+a.userId,30,60_000);if(limited)return limited;
      let raw:unknown;try{raw=await readBody(req);}catch{return error("invalid_moderation",400)}
      if(!record(raw)||!exactKeys(raw,["id","revision","decision","wallet","signature","timestamp","nonce"])||typeof raw.id!=="string"||!UUID.test(raw.id)||typeof raw.revision!=="number"||!Number.isSafeInteger(raw.revision)||raw.revision<1||raw.revision>2147483646||!(raw.decision==="approve"||raw.decision==="hide"))return error("invalid_moderation",400);
      const sig=await d.verifyAdminAction(req,raw,raw.id);
      if(sig)return json({error:"admin_signature_rejected"},sig.status);
      const row=await d.store.moderate(raw.id,raw.revision,raw.decision,allApproved);
      if(!row)return error("review_changed_or_unavailable",409);
      return json({review:moderationDTO(row)});
    }catch{return unavailable()}
  }
  return {getSummaries,getReviews,putReview,getModeration,putModeration};
}
