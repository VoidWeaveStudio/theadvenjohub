"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MessageSquare, Star, ShieldAlert } from "lucide-react";
import { useAuth } from "@/core/auth/AuthProvider";
import { getCsrfToken } from "@/core/lib/clientUtils";
import { useLanguage } from "@/core/i18n/LanguageContext";
import type { Language } from "@/core/i18n/types";
import type { ReviewStatus } from "./schema";
import { universalCopy, hiddenReviewCopy, moreUniversalCopy } from "./universal-copy";
import { libraryCopy } from "./i18n";

export type RatingSummary={itemId:string;ratingCount:number;averageRating:number|null;reviewCount:number};
type Review={id:string;nickname:string;rating:number;text:string;updatedAt:string};
type OwnReview={rating:number;text:string|null;moderationStatus:"pending"|"published"|"hidden"|"none"};
type ReviewData={reviews:Review[];myReview:OwnReview|null;canRate:boolean;authUnavailable?:boolean;hasMore?:boolean;fixture?:boolean};
type Availability="loading"|"ready"|"unavailable";
type RatingContextValue={enabled:boolean;summaries:Record<string,RatingSummary>;ranking:RatingSummary[];availability:Availability;fixture:boolean;loadIds:(ids:string[])=>Promise<void>;update:(summary:RatingSummary)=>void;invalidate:(itemId:string)=>void;refreshRanking:()=>Promise<void>};
const RatingContext=createContext<RatingContextValue|null>(null);
const base="/api/developer-library/ratings";
const isSummary=(v:unknown):v is RatingSummary=>{if(!v||typeof v!=="object")return false;const x=v as RatingSummary;return typeof x.itemId==="string"&&/^(?:three|repo):[a-z0-9_-]{1,115}$/i.test(x.itemId)&&Number.isSafeInteger(x.ratingCount)&&x.ratingCount>=0&&Number.isSafeInteger(x.reviewCount)&&x.reviewCount>=0&&x.reviewCount<=x.ratingCount&&(x.ratingCount===0?x.averageRating===null:typeof x.averageRating==="number"&&Number.isFinite(x.averageRating)&&x.averageRating>=1&&x.averageRating<=5)};
function summaries(v:unknown){return Array.isArray(v)?v.filter(isSummary):[]}
const date=(v:string,l:Language)=>Number.isFinite(Date.parse(v))?new Intl.DateTimeFormat(l==="zh-tw"?"zh-TW":l,{year:"numeric",month:"short",day:"numeric",timeZone:"UTC"}).format(new Date(v)):"";
export const ratingValue=(v:number,l:Language)=>new Intl.NumberFormat(l==="zh-tw"?"zh-TW":l,{minimumFractionDigits:1,maximumFractionDigits:1}).format(v);
export const ratingCount=(v:number,l:Language)=>new Intl.NumberFormat(l==="zh-tw"?"zh-TW":l).format(v);
async function getJson(url:string,signal?:AbortSignal){
  const r=await fetch(url,{credentials:"include",cache:"no-store",signal});
  if(!r.ok)throw Error("ratings_unavailable");
  const v:unknown=await r.json();if(!v||typeof v!=="object")throw Error("ratings_unavailable");return v as Record<string,unknown>;
}
export function FeedbackProvider({children,enabled=true}:{children:ReactNode;enabled?:boolean}){
  const [map,setMap]=useState<Record<string,RatingSummary>>({}),[ranking,setRanking]=useState<RatingSummary[]>([]),[availability,setAvailability]=useState<Availability>(enabled?"loading":"unavailable"),[fixture,setFixture]=useState(false);
  const known=useRef(new Set<string>()),inFlight=useRef(new Set<string>());
  const refreshRanking=useCallback(async()=>{if(!enabled)return;try{const data=await getJson(base);const actual=summaries(data.ranking).filter(x=>x.ratingCount>0&&x.averageRating!==null);if(!Array.isArray(data.ranking))throw Error("ranking unavailable");setRanking(actual);setAvailability("ready");if(data.fixture===true)setFixture(true);setMap(old=>({...old,...Object.fromEntries(actual.map(x=>[x.itemId,x]))}));}catch{setAvailability("unavailable");setRanking([]);}},[enabled]);
  useEffect(()=>{void refreshRanking()},[refreshRanking]);
  const loadIds=useCallback(async(ids:string[])=>{
    if(!enabled)return;
    const needed=[...new Set(ids)].filter(x=>/^(?:three|repo):[a-z0-9_-]{1,115}$/i.test(x)&&!known.current.has(x)&&!inFlight.current.has(x));
    for(const id of needed)inFlight.current.add(id);
    try{
      for(let i=0;i<needed.length;i+=50){const batch=needed.slice(i,i+50);const q=new URLSearchParams();batch.forEach(id=>q.append("ids",id));
        const data=await getJson(base+"?"+q);if(!Array.isArray(data.summaries))throw Error("summaries unavailable");
        const values=summaries(data.summaries).filter(x=>batch.includes(x.itemId));
        values.forEach(x=>known.current.add(x.itemId));
        setMap(old=>({...old,...Object.fromEntries(values.map(x=>[x.itemId,x]))}));
        if(data.fixture===true)setFixture(true);
      }
    }catch{}finally{needed.forEach(id=>inFlight.current.delete(id));}
  },[enabled]);
  const update=useCallback((s:RatingSummary)=>{if(!isSummary(s))return;known.current.add(s.itemId);setMap(old=>({...old,[s.itemId]:s}));},[]);
  const invalidate=useCallback((id:string)=>{known.current.delete(id);setMap(old=>{const next={...old};delete next[id];return next})},[]);
  const value=useMemo(()=>({enabled,summaries:map,ranking,availability,fixture,loadIds,update,invalidate,refreshRanking}),[enabled,map,ranking,availability,fixture,loadIds,update,invalidate,refreshRanking]);
  return <RatingContext.Provider value={value}>{children}</RatingContext.Provider>;
}
export function useFeedback(){const value=useContext(RatingContext);if(!value)throw Error("FeedbackProvider is required");return value}
export function useRatingPage(ids:string[]){const {loadIds}=useFeedback(),key=ids.join(",");useEffect(()=>{if(key)void loadIds(key.split(","))},[key,loadIds])}
export function RatingBadge({itemId,status}:{itemId:string;status:ReviewStatus}){
  const {language}=useLanguage(),c=universalCopy[language],ctx=useFeedback(),s=ctx.summaries[itemId];
  if(status!=="static-reviewed")return null;
  return <span className="dl-community-rating" data-community-rating={s&&s.ratingCount>0?"rated":s?"empty":"unavailable"} title={c.separate}><Star size={14}/>{s?s.ratingCount>0?ratingValue(s.averageRating!,language)+" · "+ratingCount(s.ratingCount,language):c.noRating:c.ratingUnavailable}</span>;
}
export function ItemFeedback({itemId,status}:{itemId:string;status:ReviewStatus}){
  const {language}=useLanguage(),c=universalCopy[language],t=libraryCopy[language],auth=useAuth(),ctx=useFeedback();
  const identity=auth.isAuthorized&&!auth.isLoading&&!auth.walletMismatch?auth.userWallet:null;
  const scope=itemId+"|"+(identity??"guest")+"|"+(auth.activeWallet??"no-active"),scopeRef=useRef(scope);
  scopeRef.current=scope;
  const [state,setState]=useState<Availability>("loading"),[ownedData,setOwnedData]=useState<{scope:string;payload:ReviewData}|null>(null),[score,setScore]=useState(0),[text,setText]=useState(""),[busy,setBusy]=useState(false),[loadingMore,setLoadingMore]=useState(false),[result,setResult]=useState<"saved"|"failed"|null>(null);
  const data=ownedData?.scope===scope?ownedData.payload:null;
  const setReviewData=(v:ReviewData,requestScope:string)=>{if(scopeRef.current!==requestScope)return;const safe=identity&&!v.authUnavailable?v:{...v,myReview:null,canRate:false};setOwnedData({scope:requestScope,payload:safe});setScore(safe.myReview?.rating??0);setText(safe.myReview?.text??"");setState("ready")};
  useEffect(()=>{
    scopeRef.current=scope;setOwnedData(null);setState("loading");setScore(0);setText("");setBusy(false);setLoadingMore(false);setResult(null);
    if(status!=="static-reviewed")return;
    if(!ctx.enabled){setState("unavailable");return;}
    const controller=new AbortController(),requestScope=scope;
    getJson(base+"/reviews?"+new URLSearchParams({itemId}),controller.signal).then(v=>{if(controller.signal.aborted||scopeRef.current!==requestScope)return;if(!Array.isArray(v.reviews)||typeof v.canRate!=="boolean")throw Error("bad response");setReviewData(v as unknown as ReviewData,requestScope)}).catch(()=>{if(!controller.signal.aborted&&scopeRef.current===requestScope)setState("unavailable")});
    return ()=>controller.abort();
  },[itemId,status,scope,ctx.enabled]);
  async function submit(e:React.FormEvent){e.preventDefault();if(!data?.canRate||!identity||score<1||score>5||busy)return;const requestScope=scope;setBusy(true);setResult(null);
    try{const csrf=getCsrfToken();if(!csrf)throw Error("missing csrf");const r=await fetch(base+"/reviews",{method:"PUT",credentials:"include",headers:{"Content-Type":"application/json","x-csrf-token":csrf},body:JSON.stringify({itemId,rating:score,text:text.trim()||null})});if(!r.ok)throw Error("save");const v=await r.json();if(!v.myReview)throw Error("bad save result");if(scopeRef.current!==requestScope)return;if(isSummary(v.summary)&&v.summary.itemId===itemId)ctx.update(v.summary);else{ctx.invalidate(itemId);void ctx.loadIds([itemId])}setOwnedData(old=>old?.scope===requestScope?{scope:requestScope,payload:{...old.payload,myReview:v.myReview}}:old);setResult("saved");void ctx.refreshRanking();try{const refreshed=await getJson(base+"/reviews?"+new URLSearchParams({itemId}));if(Array.isArray(refreshed.reviews)&&typeof refreshed.canRate==="boolean")setReviewData(refreshed as unknown as ReviewData,requestScope)}catch{}
    }catch{if(scopeRef.current===requestScope)setResult("failed")}finally{if(scopeRef.current===requestScope)setBusy(false)}
  }
  async function loadMore(){if(!data?.hasMore||loadingMore)return;const requestScope=scope;setLoadingMore(true);try{const v=await getJson(base+"/reviews?"+new URLSearchParams({itemId,limit:"20",offset:String(data.reviews.length)}));if(scopeRef.current!==requestScope||!Array.isArray(v.reviews))return;setOwnedData(old=>old?.scope===requestScope?{scope:requestScope,payload:{...old.payload,reviews:[...new Map([...old.payload.reviews,...(v.reviews as Review[])].map(x=>[x.id,x])).values()],hasMore:v.hasMore===true}}:old)}catch{}finally{if(scopeRef.current===requestScope)setLoadingMore(false)}}
  if(status!=="static-reviewed")return <section className="dl-feedback-panel"><h3><Star size={16}/>{c.rating}</h3><p className="dl-restricted"><ShieldAlert size={15}/>{c.restricted}</p></section>;
  const s=ctx.summaries[itemId],canRate=data?.canRate&&identity;
  return <section className="dl-feedback-panel" data-item-feedback>
    <h3><Star size={16}/>{c.rating}</h3>
    {s&&<p className="dl-rating-total">{s.ratingCount?s.averageRating!==null?ratingValue(s.averageRating,language)+" / 5 · "+ratingCount(s.ratingCount,language):c.noRating:c.noRating}</p>}
    {state==="unavailable"?<p className="dl-muted">{c.unavailable}</p>:state==="loading"||!data?<p aria-live="polite" className="dl-muted">…</p>:data&&<>
      {(ctx.fixture||data.fixture)&&<p className="dl-restricted" data-rating-fixture>{c.fixture}</p>}
      <h3><MessageSquare size={16}/>{c.reviews}</h3>
      {data.reviews.length?<div className="dl-review-list">{data.reviews.map(r=><article className="dl-review" key={r.id}><div><strong>{r.nickname}</strong><span><Star size={13}/>{ratingValue(r.rating,language)} · {date(r.updatedAt,language)}</span></div><p>{r.text}</p></article>)}</div>:<p className="dl-muted">{c.noReviews}</p>}
      {data.hasMore&&<button type="button" className="dl-source-button" disabled={loadingMore} onClick={()=>void loadMore()}>{moreUniversalCopy[language][1]}</button>}
      {canRate?<form className="dl-review-form" onSubmit={submit}>
        <label>{c.yourRating}<select required value={score} aria-label={c.starsLabel} onChange={e=>setScore(Number(e.target.value))}><option value={0} disabled>{c.starsLabel}</option>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n} / 5</option>)}</select></label>
        <label>{c.writeReview}<textarea value={text} onChange={e=>setText(e.target.value)} maxLength={1000} rows={3}/></label>
        {data.myReview?.moderationStatus==="pending"&&<p className="dl-muted">{c.pending}</p>}{data.myReview?.moderationStatus==="hidden"&&<p className="dl-muted">{hiddenReviewCopy[language]}</p>}
        <button type="submit" className="dl-source-button" disabled={busy||score<1||score>5}>{data.myReview?c.update:c.submit}</button>
        {result&&<p role="status" className={result==="saved"?"dl-muted":"dl-restricted"}>{result==="saved"?c.saved:c.saveFailed}</p>}
      </form>:<p className="dl-muted">{data.authUnavailable?c.unavailable:c.signIn}</p>}
    </>}
  </section>;
}
