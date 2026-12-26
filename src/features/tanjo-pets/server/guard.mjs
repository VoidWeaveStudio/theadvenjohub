import jwt from 'jsonwebtoken';
import { Redis } from '@upstash/redis';
import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { GameError } from './protocol.mjs';
import { requireBetaAccess } from '../../tanjo-rpg/server/beta-access.mjs';
import { verifyCSRF } from '../../../core/auth/lib/csrf.ts';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const WALLET=/^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const TOKEN_ID=/^[a-f0-9]{32}$/;
const MAX_AGE=30*86400000;
const limits={read:[40,140],action:[30,100],quote:[4,25],verify:[5,25]};
const LUA="local raw=redis.call('GET',KEYS[1]); if not raw then return {0,0,0} end; local ok,s=pcall(cjson.decode,raw); if not ok or type(s)~='table' or s.sid~=ARGV[1] then return {0,0,0} end; local now=tonumber(ARGV[2]); local created=tonumber(s.createdAt); if not created or now-created>tonumber(ARGV[3]) or created>now+30000 then return {0,0,0} end; if s.jti~=ARGV[4] and (s.prevJti~=ARGV[4] or not tonumber(s.rotatedAt) or now-tonumber(s.rotatedAt)>60000 or tonumber(s.rotatedAt)>now) then return {0,0,0} end; local revoked=redis.call('GET',KEYS[2]); if revoked then local r=tonumber(revoked); if not r or r>=tonumber(ARGV[5]) or r>=tonumber(ARGV[6]) then return {0,0,0} end end; local function tick(key) local n=redis.call('INCR',key); if n==1 then redis.call('PEXPIRE',key,60000) end; return n end; local u=tick(KEYS[3]); local ip=tick(KEYS[4]); if u>tonumber(ARGV[7]) or ip>tonumber(ARGV[8]) then return {2,u,ip} end; return {1,u,ip}";
export function verifyTokenPair(access,refresh,secret,nowSec=Math.floor(Date.now()/1000)){
 if(typeof access!=='string'||typeof refresh!=='string'||access.length>4096||refresh.length>4096||!secret)throw new GameError('unauthorized',401);
 let a,r;try{const opts={issuer:'tanjo-store',audience:'tanjo-users',algorithms:['HS256'],clockTimestamp:nowSec};a=jwt.verify(access,secret,opts);r=jwt.verify(refresh,secret,opts);}catch{throw new GameError('unauthorized',401);}
 if(!a||typeof a!=='object'||!r||typeof r!=='object'||a.type!=='access'||r.type!=='refresh'||!UUID.test(a.userId??'')||a.userId!==r.userId||!WALLET.test(a.wallet??'')||a.wallet!==r.wallet||!TOKEN_ID.test(r.sid??'')||!TOKEN_ID.test(r.jti??''))throw new GameError('unauthorized',401);
 for(const [x,max] of [[a,900],[r,604800]])if(!Number.isSafeInteger(x.iat)||!Number.isSafeInteger(x.exp)||x.iat>nowSec+30||x.exp<=nowSec||x.exp-x.iat>max+2||x.exp<x.iat)throw new GameError('unauthorized',401);
 if(a.sid!==undefined&&a.sid!==r.sid)throw new GameError("unauthorized",401);
 return {userId:a.userId.toLowerCase(),wallet:a.wallet,sid:r.sid,jti:r.jti,accessIat:a.iat,refreshIat:r.iat};
}
export function checkOrigin(req,mutation,prod=process.env.NODE_ENV==='production',csrfRequired=true){
 const origin=req.headers.get('origin'),site=req.headers.get('sec-fetch-site');
 if(site&&site!=='same-origin'&&site!=='none')throw new GameError('origin',403);
 let allowed='https://theadvenjo.online';
 if(!prod){const u=new URL(req.url);if(['localhost','127.0.0.1','[::1]'].includes(u.hostname)&&['http:','https:'].includes(u.protocol))allowed=u.origin;}
 if(origin&&origin!==allowed||mutation&&origin!==allowed)throw new GameError('origin',403);
 if(mutation&&csrfRequired){let ok=false;try{ok=verifyCSRF(req);}catch{}if(!ok)throw new GameError('csrf',403);}
}
function clientIp(req){
 const list=(req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-forwarded-for')||req.headers.get('x-real-ip')||'').split(',').map(s=>s.trim()).filter(Boolean);
 const ip=list.at(-1)?.replace(/^::ffff:/,'')||'';
 return isIP(ip)?ip:'unknown';
}
let client;
function redis(){if(client)return client;const url=process.env.UPSTASH_REDIS_REST_URL,token=process.env.UPSTASH_REDIS_REST_TOKEN;if(!url||!token)throw new GameError('unavailable',503);client=new Redis({url,token});return client;}
export async function guard(req,kind='read'){
 const mutation=kind!=='read';checkOrigin(req,mutation);requireBetaAccess(req);if(req.headers.has('authorization'))throw new GameError('unauthorized',401);
 const secret=process.env.JWT_SECRET;if(!secret)throw new GameError('unavailable',503);
 const identity=verifyTokenPair(req.cookies.get('token')?.value,req.cookies.get('refresh_token')?.value,secret);
 const ip=createHmac('sha256',secret).update('last-summoners-wallet-ip:'+clientIp(req)).digest('hex'),[u,ipLimit]=limits[kind]||limits.action;
 let out;try{out=await redis().eval(LUA,["auth:session:"+identity.userId+":"+identity.sid,"cache:auth:revoked:"+identity.userId,"last-summoners-wallet:rate:"+kind+":user:"+identity.userId,"last-summoners-wallet:rate:"+kind+":ip:"+ip],[identity.sid,Date.now(),MAX_AGE,identity.jti,identity.accessIat,identity.refreshIat,u,ipLimit]);}catch{throw new GameError('unavailable',503);}
 if(!Array.isArray(out))throw new GameError('unavailable',503);
 if(Number(out[0])===2)throw new GameError('too_fast',429);
 if(Number(out[0])!==1)throw new GameError('unauthorized',401);
 return {userId:identity.userId,wallet:identity.wallet};
}
export async function readJson(req,limit=4096){
 const type=req.headers.get('content-type')||'',encoding=req.headers.get('content-encoding'),size=req.headers.get('content-length');
 if(!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(type)||encoding&&encoding!=='identity')throw new GameError('invalid_request',415);
 if(size!==null&&(!/^\d+$/.test(size)||Number(size)>limit))throw new GameError('invalid_request',413);
 if(!req.body)throw new GameError('invalid_request');
 const reader=req.body.getReader(),chunks=[];let n=0;
 try{while(true){const {value,done}=await reader.read();if(done)break;n+=value.length;if(n>limit){await reader.cancel();throw new GameError('invalid_request',413);}chunks.push(value);}}catch(e){if(e instanceof GameError)throw e;throw new GameError('invalid_request');}
 try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)));}catch{throw new GameError('invalid_request');}
}
export function getMailPage(req){
 const p=new URL(req.url).searchParams,keys=[...p.keys()];
 if(keys.some(k=>k!=='mailPage')||p.getAll('mailPage').length>1)throw new GameError('invalid_request');
 if(!p.has('mailPage'))return 0;const v=p.get('mailPage');if(!/^(0|[1-9]\d{0,2})$/.test(v)||Number(v)>499)throw new GameError('invalid_request');return Number(v);
}
export function response(data,status=200){
 return Response.json(data,{status,headers:{'Cache-Control':'private, no-store, max-age=0','Pragma':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',...(status===429?{'Retry-After':'60'}:{})}});
}
export function failure(e){return e instanceof GameError?response({error:e.code},e.status):response({error:'unavailable'},503);}
