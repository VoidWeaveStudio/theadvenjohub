import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {randomBytes,randomUUID,createHash} from 'node:crypto';
import {assets} from './asset-manifest.mjs';
import {createService} from './account-service.mjs';
import {neonRepo,storageConfigured} from './neon-repo.mjs';
const root=path.join(process.cwd(),'src','features','beyond-the-veil','runtime');
const types={'.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.wav':'audio/wav','.html':'text/html; charset=utf-8'};
const security={'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow, noarchive','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; media-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; font-src 'self'"};
const json=(value,status=200,extra={})=>Response.json(value,{status,headers:{...security,...extra}});
const sha=x=>createHash('sha256').update(x).digest('hex');
const cookieName=()=>process.env.NODE_ENV==='production'?'__Host-btv-session':'btv-session';
const cookie=secret=>cookieName()+'='+secret+'; Path=/; Max-Age=2592000; HttpOnly; SameSite=Strict'+(process.env.NODE_ENV==='production'?'; Secure':'');
function allowedOrigin(req,mutation){const site=req.headers.get('sec-fetch-site'),origin=req.headers.get('origin'),url=new URL(req.url);const allowed=process.env.NODE_ENV==='production'?'https://theadvenjo.online':(['localhost','127.0.0.1','[::1]'].includes(url.hostname)?url.origin:'https://theadvenjo.online');return (!site||site==='same-origin'||site==='none')&&(!origin||origin===allowed)&&(!mutation||origin===allowed)&&!req.headers.has('authorization');}
async function body(req){if(!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers.get('content-type')??'')||req.headers.get('content-encoding')&&req.headers.get('content-encoding')!=='identity')throw Object.assign(Error('invalid_request'),{status:415});const chunks=[],reader=req.body?.getReader();if(!reader)throw Object.assign(Error('invalid_request'),{status:400});let n=0;while(true){const r=await reader.read();if(r.done)break;n+=r.value.length;if(n>4096){await reader.cancel();throw Object.assign(Error('invalid_request'),{status:413})}chunks.push(r.value)}try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)))}catch{throw Object.assign(Error('invalid_request'),{status:400});}}
/** @param {{gate:(req:any)=>void,gateCredential:(req:any)=>string|null|undefined,repoFactory?:typeof neonRepo,enabled?:()=>boolean,now?:()=>number,draw?:Function}} options */
export function createGateway({gate,gateCredential,repoFactory=neonRepo,enabled=storageConfigured,now=Date.now,draw}){
 return async function handle(req,segments){
  try{gate(req);if(!allowedOrigin(req,req.method==='POST'))return json({error:'origin'},403);
   if(!Array.isArray(segments)||segments.some(s=>typeof s!=='string'||s.includes('/')||s.includes('\\')||s==='.'||s==='..'))return json({error:'not_found'},404);
   const key=segments.join('/');
   if(req.method==='GET'&&(key==='play'||key.startsWith('static/'))){const file=key==='play'?'index.html':Object.hasOwn(assets,key.slice(7))?assets[key.slice(7)]:null;if(!file||!Object.hasOwn(types,path.extname(file)))return json({error:'not_found'},404);const data=await readFile(path.join(root,file));return new Response(data,{headers:{...security,'Content-Type':types[path.extname(file)]}});}
   if(!((req.method==='GET'&&key==='state')||(req.method==='POST'&&key==='action')))return json({error:'not_found'},404);
   if(!enabled())return json({error:'storage_unavailable'},503);
   if(new URL(req.url).search)return json({error:'invalid_request'},400);
   const repo=repoFactory(),service=createService(repo,{clock:now,...(draw?{draw}:{})});
   const token=req.cookies.get(cookieName())?.value;let owner=null,extra={};
   if(token){if(!/^[A-Za-z0-9_-]{43}$/.test(token))return json({error:'no_session'},401);owner=await repo.owner(sha(token));if(!owner)return json({error:'no_session'},401);}
   if(!owner){if(key!=='state'||req.headers.get('x-btv-initialized')==='1')return json({error:'no_session'},401);const gateToken=gateCredential(req);if(!gateToken)return json({error:'beta_required'},403);const secret=randomBytes(32).toString('base64url');owner=randomUUID();if(!await service.create({owner,credential:sha(secret),gateDigest:sha(gateToken)}))return json({error:'no_session'},401);extra={'Set-Cookie':cookie(secret)};}
   const out=await service.get(owner,key==='action'?await body(req):undefined);return json({state:out.state,sessionMode:'cookie',replayed:out.replayed,...(out.error?{error:out.error.code}:{})},out.error?.status??200,extra);
  }catch(e){const status=typeof e?.status==='number'&&e.status>=400&&e.status<600?e.status:503;return json({error:status>=500?'storage_unavailable':e.code??e.message??'invalid_request'},status);}
 };
}

