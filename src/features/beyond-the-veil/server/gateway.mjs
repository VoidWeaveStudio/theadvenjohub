import {readFile,open} from 'node:fs/promises';
import {Readable} from 'node:stream';
import path from 'node:path';
import {randomBytes,randomUUID,randomInt,createHash} from 'node:crypto';
import {assets} from './asset-manifest.mjs';
import {createService,fail} from './account-service.mjs';
import {neonRepo,storageConfigured} from './neon-repo.mjs';
import {boostPaymentEnabled,quoteBoost,verifyBoostProof,boostMemo,BOOST_QUOTE_TTL_MS,BOOST_USD_CENTS} from './boost-payments.mjs';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const secretToken=()=>randomBytes(32).toString('base64url');
const eligible=(s,now)=>!!s.petId&&s.activity?.idleRule===9&&!s.activity.boosted&&s.activity.endsAt-now>BOOST_QUOTE_TTL_MS+30000;
const publicQuote=i=>({id:i.id,petId:i.pet_id,activityId:i.activity_id,payer:i.payer,mint:i.mint,recipient:i.recipient,decimals:Number(i.decimals),amountAtomic:String(i.amount_atomic),memo:i.memo,expiresAt:Number(i.expires_ms),usdCents:Number(i.usd_cents),priceUsd:String(i.price_usd),action:i.action});
const root=path.join(process.cwd(),'src','features','beyond-the-veil','runtime');
const types={'.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.wav':'audio/wav','.webm':'video/webm','.html':'text/html; charset=utf-8'};
const security={'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow, noarchive','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; media-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; font-src 'self'"};
const json=(value,status=200,extra={})=>Response.json(value,{status,headers:{...security,...extra}});
async function protectedVideo(req,file){
 const handle=await open(file,'r');
 try{
  const stat=await handle.stat(),size=stat.size;
  if(!stat.isFile()||!Number.isSafeInteger(size)||size<=0){await handle.close();return json({error:'not_found'},404);}
  const headers={...security,'Content-Type':'video/webm','Accept-Ranges':'bytes','Cross-Origin-Resource-Policy':'same-origin'};
  let start=0,end=size-1,status=200;
  const range=req.headers.get('range');
  if(range&&!req.headers.has('if-range')){
   const match=/^bytes=(\d*)-(\d*)$/.exec(range);
   const bad=async()=>{await handle.close();return new Response(null,{status:416,headers:{...headers,'Content-Range':'bytes */'+size,'Content-Length':'0'}})};
   if(!match||(!match[1]&&!match[2]))return bad();
   if(!match[1]){
    const suffix=Number(match[2]);if(!Number.isSafeInteger(suffix)||suffix<=0)return bad();
    start=Math.max(0,size-suffix);
   }else{
    start=Number(match[1]);end=match[2]?Math.min(Number(match[2]),size-1):size-1;
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=size||end<start)return bad();
   }
   status=206;headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
  }
  headers['Content-Length']=String(end-start+1);
  const stream=Readable.toWeb(handle.createReadStream({start,end,autoClose:true,signal:req.signal}));
  return new Response(stream,{status,headers});
 }catch(error){await handle.close().catch(()=>{});throw error;}
}
const sha=x=>createHash('sha256').update(x).digest('hex');
const cookieName=()=>process.env.NODE_ENV==='production'?'__Host-btv-session':'btv-session';
const cookie=secret=>cookieName()+'='+secret+'; Path=/; Max-Age=2592000; HttpOnly; SameSite=Strict'+(process.env.NODE_ENV==='production'?'; Secure':'');
function allowedOrigin(req,mutation){const site=req.headers.get('sec-fetch-site'),origin=req.headers.get('origin'),url=new URL(req.url);const allowed=process.env.NODE_ENV==='production'?'https://theadvenjo.online':(['localhost','127.0.0.1','[::1]'].includes(url.hostname)?url.origin:'https://theadvenjo.online');return (!site||site==='same-origin'||site==='none')&&(!origin||origin===allowed)&&(!mutation||origin===allowed)&&!req.headers.has('authorization');}
async function body(req){if(!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers.get('content-type')??'')||req.headers.get('content-encoding')&&req.headers.get('content-encoding')!=='identity')throw Object.assign(Error('invalid_request'),{status:415});const chunks=[],reader=req.body?.getReader();if(!reader)throw Object.assign(Error('invalid_request'),{status:400});let n=0;while(true){const r=await reader.read();if(r.done)break;n+=r.value.length;if(n>4096){await reader.cancel();throw Object.assign(Error('invalid_request'),{status:413})}chunks.push(r.value)}try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)))}catch{throw Object.assign(Error('invalid_request'),{status:400});}}
/** @param {{gate:(req:any)=>void,gateCredential:(req:any)=>string|null|undefined,repoFactory?:typeof neonRepo,enabled?:()=>boolean,now?:()=>number,draw?:Function,auth?:(req:any,mutation:boolean)=>Promise<any>,paymentApi?:{enabled:()=>boolean,quote:typeof quoteBoost,verify:typeof verifyBoostProof},limit?:(identifier:string,key:string)=>Promise<boolean>}} options */
export function createGateway({gate,gateCredential,repoFactory=neonRepo,enabled=storageConfigured,now=Date.now,draw,auth,paymentApi={enabled:boostPaymentEnabled,quote:quoteBoost,verify:verifyBoostProof},limit}){
 return async function handle(req,segments){
  try{gate(req);if(!allowedOrigin(req,req.method==='POST'))return json({error:'origin'},403);
   if(!Array.isArray(segments)||segments.some(s=>typeof s!=='string'||s.includes('/')||s.includes('\\')||s==='.'||s==='..'))return json({error:'not_found'},404);
   const key=segments.join('/');
   if(req.method==='GET'&&(key==='play'||key.startsWith('static/'))){const file=key==='play'?'index.html':Object.hasOwn(assets,key.slice(7))?assets[key.slice(7)]:null;if(!file||!Object.hasOwn(types,path.extname(file)))return json({error:'not_found'},404);if(path.extname(file)==='.webm')return await protectedVideo(req,path.join(root,file));const data=await readFile(path.join(root,file));return new Response(data,{headers:{...security,'Content-Type':types[path.extname(file)]}});}
   const post=['action','link/start','link/claim','link/confirm','link/reject','link/finish','wallet/restore','wallet/link-current','boost/quote','boost/pending','boost/begin','boost/submitted','boost/cancel','boost/verify'];
   if(!((req.method==='GET'&&(key==='state'||key==='wallet/session'))||(req.method==='POST'&&post.includes(key))))return json({error:'not_found'},404);
   if(!enabled())return json({error:'storage_unavailable'},503);
   const gateToken=gateCredential(req);if(limit&&gateToken&&!await limit(sha(gateToken),key))return json({error:'too_many_attempts'},429);
   if(new URL(req.url).search)return json({error:'invalid_request'},400);
   const repo=repoFactory(),service=createService(repo,{clock:now,...(draw?{draw}:{})});
   const token=req.cookies.get(cookieName())?.value;let owner=null,extra={};
   if(token&&/^[A-Za-z0-9_-]{43}$/.test(token))owner=await repo.owner(sha(token));

   const siteUser=async mutation=>{if(!auth)throw fail('wallet_required',401);const u=await auth(req,mutation);if(!u)throw fail('wallet_required',401);return u;};
   const withCredential=async id=>{const secret=secretToken();if(!await repo.issueCredential(id,sha(secret),null,owner))throw fail('no_session',401);owner=id;extra={'Set-Cookie':cookie(secret)};};
   const emptyGuest=async id=>{if(!id||await repo.walletFor(id))return false;const a=(await repo.read(id))?.snapshot;return !!a&&!a.firstPetId&&!a.activePetId&&!a.pets?.length&&!a.energy&&!a.summonPoints&&!a.freeAttempts&&!a.dailyDone?.length&&!a.challenge&&!a.summonResult;};
   const linkDto=r=>r?{id:r.id,wallet:r.wallet,expiresAt:Date.parse(r.expires_at)}:null;
   if(key==='wallet/session')return json({hasSession:!!owner,hasCookie:!!token,walletLinked:!!owner&&!!await repo.walletFor(owner),linkRequest:owner?linkDto(await repo.pendingLink(owner)):null});
   const decorate=async state=>{const link=repo.walletFor&&owner?await repo.walletFor(owner):null;state.walletLinked=!!link;state.linkRequest=repo.pendingLink&&owner?linkDto(await repo.pendingLink(owner)):null;const live=paymentApi.enabled(),pending=live&&link&&repo.pendingBoost?await repo.pendingBoost(owner):null;state.boost={mode:live?'live':'disabled',available:live&&eligible(state,now()),options:[{kind:'half',usdCents:150},{kind:'instant',usdCents:300}],quote:null,pending:pending?publicQuote(pending):null};return state;};
   if(key==='link/claim'){const u=await siteUser(true),v=await body(req);if(typeof v?.code!=='string'||!/^[A-Za-z0-9_-]{32}$/.test(v.code))throw fail('invalid_code',400);const id=randomUUID(),match=String(randomInt(1000000)).padStart(6,'0'),r=await repo.requestLink(sha(v.code),u.userId,u.wallet,id,match,owner&&!(await emptyGuest(owner))?owner:null);if(!r)throw fail('link_conflict');return json({requestId:r.id,matchCode:r.match_code,wallet:r.wallet,expiresAt:Date.parse(r.expires_at)});}
   if(key==='link/finish'){const u=await siteUser(true),v=await body(req);if(!uuid.test(v?.requestId??''))throw fail('invalid_request',400);const r=await repo.linkRequest(v.requestId,u.userId,u.wallet);if(!r)throw fail('link_conflict');if(r.status==='rejected')throw fail('link_rejected');if(Date.parse(r.expires_at)<=now())throw fail('link_expired');if(r.status==='pending')throw fail('link_pending');if(owner&&owner!==r.account_id&&!(await emptyGuest(owner)))throw fail('link_conflict');if(r.status==='claimed'){const id=await repo.walletOwner(u.userId,u.wallet);if(id!==r.account_id)throw fail('link_conflict');await withCredential(id);}else{const secret=secretToken(),id=await repo.finishLink(r.id,u.userId,u.wallet,sha(secret),owner);if(!id)throw fail('link_conflict');owner=id;extra={'Set-Cookie':cookie(secret)};}return json({state:await decorate((await service.get(owner)).state)},200,extra);}
   if(key==='wallet/restore'){const u=await siteUser(true);await body(req);const id=await repo.walletOwner(u.userId,u.wallet);if(!id)throw fail('wallet_not_linked',404);if(owner&&owner!==id&&!(await emptyGuest(owner)))throw fail('link_conflict');await withCredential(id);return json({state:await decorate((await service.get(owner)).state)},200,extra);}
   if(!owner&&key==='state'&&auth&&repo.walletOwner&&req.cookies.get('token')){try{const u=await auth(req,false);if(u){const id=await repo.walletOwner(u.userId,u.wallet);if(id)await withCredential(id);}}catch{}}
   if(!owner){if(token||key!=='state'||req.headers.get('x-btv-initialized')==='1')return json({error:'no_session'},401);if(!gateToken)return json({error:'beta_required'},403);const secret=secretToken();owner=randomUUID();if(!await service.create({owner,credential:sha(secret),gateDigest:sha(gateToken)}))return json({error:'no_session'},401);extra={'Set-Cookie':cookie(secret)};}
   if(key==='link/confirm'||key==='link/reject'){const v=await body(req);if(!uuid.test(v?.requestId??''))throw fail('invalid_request',400);if(key==='link/confirm'&&!/^\d{6}$/.test(v?.matchCode??''))throw fail('invalid_code',400);const ok=key==='link/confirm'?await repo.confirmLink(owner,v.requestId,v.matchCode):await repo.rejectLink(owner,v.requestId);if(!ok)throw fail('link_conflict');return json({state:await decorate((await service.get(owner)).state)},200,extra);}
   if(key==='wallet/link-current'){const u=await siteUser(true);await body(req);const linked=await repo.walletOwner(u.userId,u.wallet);if(linked&&linked!==owner)throw fail('link_conflict');if(linked===owner)return json({state:await decorate((await service.get(owner)).state)});const code=secretToken(),secret=secretToken();if(!await repo.createLink(owner,sha(code),now()+600000))throw fail('link_unavailable');const id=await repo.claimLink(sha(code),u.userId,u.wallet,sha(secret),owner);if(id!==owner)throw fail('link_conflict');extra={'Set-Cookie':cookie(secret)};return json({state:await decorate((await service.get(owner)).state)},200,extra);}
   if(key==='link/start'){await body(req);const code=randomBytes(24).toString('base64url'),expiresAt=now()+600000;if(!await repo.createLink(owner,sha(code),expiresAt))throw fail('link_unavailable');return json({code,expiresAt},200,extra);}
   if(key.startsWith('boost/')){
    const link=await repo.walletFor(owner);if(!link)throw fail('wallet_required',403);
    const v=await body(req);
    if(key==='boost/quote'){
      if(!paymentApi.enabled())throw fail('payment_disabled',403);

      const action=v?.action;if(!Object.hasOwn(BOOST_USD_CENTS,action))throw fail('invalid_boost',400);
      const {state}=await service.get(owner);if(!eligible(state,now()))throw fail('boost_unavailable');
      const open=await repo.openBoostIntent(owner,state.petId,state.activity.id);if(open){if(open.action!==action)throw fail('quote_pending');return json({quote:publicQuote(open)});}
      const q=await paymentApi.quote(action,{now});if(!q)throw fail('price_unavailable',409);
      const id=randomUUID(),issued=now(),i={id,pet_id:state.petId,activity_id:state.activity.id,action,payer:link.wallet,mint:q.mint,recipient:q.recipient,amount_atomic:q.amountAtomic,decimals:q.decimals,usd_cents:q.usdCents,price_usd:q.priceUsd,price_observed_ms:q.observedAt,issued_ms:issued,expires_ms:issued+BOOST_QUOTE_TTL_MS,memo:boostMemo(id)};
      if(!await repo.createBoostIntent(owner,i))throw fail('quote_pending');return json({quote:publicQuote(i)});
    }
    const u=await siteUser(true);if(link.site_user_id!==u.userId||link.wallet!==u.wallet)throw fail('wallet_required',403);
    if(key==='boost/pending'){const sub=repo.pendingBoostSubmission?await repo.pendingBoostSubmission(owner):null,p=paymentApi.enabled()?await repo.pendingBoost(owner):null;return json({quote:p?publicQuote(p):null,submission:sub?{id:sub.intent_id,signature:sub.signature}:null,leasePending:repo.pendingBoostSigning?await repo.pendingBoostSigning(owner):false});}
    if(key==='boost/begin'||key==='boost/submitted'||key==='boost/cancel'){
      if(!uuid.test(v?.intentId??''))throw fail('invalid_request',400);
      const deviceHash=token&&/^[A-Za-z0-9_-]{43}$/.test(token)?sha(token):null;if(!deviceHash)throw fail('no_session',401);
      if(key==='boost/begin'){if(!paymentApi.enabled())throw fail('payment_disabled',403);const lease=await repo.beginBoostSigning(owner,v.intentId,deviceHash,randomUUID());if(!lease)throw fail('payment_in_progress');return json({leaseId:lease.lease_id,expiresAt:Date.parse(lease.expires_at)});}
      if(!uuid.test(v?.leaseId??''))throw fail('invalid_request',400);
      if(key==='boost/cancel'){if(!await repo.cancelBoostSigning(owner,v.intentId,deviceHash,v.leaseId))throw fail('payment_in_progress');return json({ok:true});}
      if(typeof v?.signature!=='string'||!/^[1-9A-HJ-NP-Za-km-z]{80,88}$/.test(v.signature))throw fail('invalid_signature',400);
      if(!await repo.submitBoostSigning(owner,v.intentId,deviceHash,v.leaseId,v.signature))throw fail('verification_pending',409);return json({ok:true});
    }
    if(!uuid.test(v?.intentId??'')||typeof v?.signature!=='string'||!/^[1-9A-HJ-NP-Za-km-z]{64,88}$/.test(v.signature))throw fail('invalid_request',400);
    const i=await repo.boostIntent(owner,v.intentId);if(!i||i.payer!==u.wallet)throw fail('invalid_intent',404);
    const receipt=await repo.boostReceipt(owner,i.id);if(receipt){if(receipt.signature!==v.signature)throw fail('signature_used');return json({status:receipt.status,replayed:true,state:await decorate((await service.get(owner)).state)});}
    const proof=await paymentApi.verify(v.signature,i,{now}),out=await service.applyBoost(owner,i,proof);return json({...out,state:await decorate(out.state)});
   }
   const operation=key==='action'?await body(req):undefined;
   if(operation?.type==='recall'&&repo.openBoostIntent){const {state}=await service.get(owner);if(state.activity&&await repo.openBoostIntent(owner,state.petId,state.activity.id))throw fail('quote_pending');}
   const out=await service.get(owner,operation);return json({state:await decorate(out.state),sessionMode:'cookie',replayed:out.replayed,...(out.error?{error:out.error.code}:{})},out.error?.status??200,extra);
  }catch(e){const status=typeof e?.status==='number'&&e.status>=400&&e.status<600?e.status:503;return json({error:status>=500?'storage_unavailable':e.code??e.message??'invalid_request'},status);}
 };
}

