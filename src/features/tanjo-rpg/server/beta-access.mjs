import { createHash,createHmac,randomBytes,timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';
import { Redis } from '@upstash/redis';
import { GameError } from '../../tanjo-pets/server/protocol.mjs';

export const lifetimeSeconds=12*60*60;
const tokenPattern=/^([1-9]\d{0,10})\.([a-f0-9]{32})\.([a-f0-9]{64})$/;
function digest(value){return createHash('sha256').update(value,'utf8').digest();}
export function getBetaConfig(env=process.env){
 const password=env.LAST_SUMMONERS_BETA_PASSWORD,secret=env.LAST_SUMMONERS_BETA_SECRET;
 if(env.LAST_SUMMONERS_ENABLED!=='1'||typeof password!=='string'||password.length<8||password.length>128||typeof secret!=='string'||secret.length<32||secret.length>512||secret===password)return null;
 return {password,key:createHmac('sha256',secret).update('last-summoners-beta:v1:').update(digest(password)).digest(),secure:env.NODE_ENV==='production'};
}
export function betaCookieName(config){return config.secure?'__Host-last-summoners-beta':'last-summoners-beta';}
export function passwordMatches(value,config){return typeof value==='string'&&value.length<=128&&timingSafeEqual(digest(value),digest(config.password));}
function signature(payload,config){return createHmac('sha256',config.key).update(payload).digest('hex');}
export function issueBetaToken(config,now=Math.floor(Date.now()/1000)){
 const payload=String(now)+'.'+randomBytes(16).toString('hex');return payload+'.'+signature(payload,config);
}
export function verifyBetaToken(token,config,now=Math.floor(Date.now()/1000)){
 if(!config||typeof token!=='string'||token.length>120)return false;
 const match=tokenPattern.exec(token);if(!match)return false;
 const issued=Number(match[1]);if(!Number.isSafeInteger(issued)||issued>now||now-issued>=lifetimeSeconds)return false;
 return timingSafeEqual(Buffer.from(match[3],'hex'),Buffer.from(signature(match[1]+'.'+match[2],config),'hex'));
}
export function betaCookie(token,config){return betaCookieName(config)+'='+token+'; Path=/; Max-Age='+lifetimeSeconds+'; HttpOnly; SameSite=Strict'+(config.secure?'; Secure':'');}
export function requireBetaAccess(req){
 const config=getBetaConfig();if(!config)throw new GameError('unavailable',503);
 if(!verifyBetaToken(req.cookies.get(betaCookieName(config))?.value,config))throw new GameError('beta_required',403);
}
export function checkUnlockOrigin(req,prod=process.env.NODE_ENV==='production'){
 const origin=req.headers.get('origin'),site=req.headers.get('sec-fetch-site'),u=new URL(req.url);
 const loopback=['localhost','127.0.0.1','[::1]'].includes(u.hostname)&&['http:','https:'].includes(u.protocol);
 const allowed=!prod&&loopback?u.origin:'https://theadvenjo.online';
 if(origin!==allowed||site&&site!=='same-origin'&&site!=='none'||req.headers.has('authorization')||u.search)throw new GameError('origin',403);
}
const RATE_LUA="local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],300) end; return n";
let redisClient;
function redis(){
 if(redisClient)return redisClient;
 const url=process.env.UPSTASH_REDIS_REST_URL,token=process.env.UPSTASH_REDIS_REST_TOKEN;
 if(!url||!token)throw new GameError('unavailable',503);
 redisClient=new Redis({url,token});return redisClient;
}
export function betaRateKey(req,config){
 const value=(req.headers.get('x-vercel-forwarded-for')||'').split(',').at(-1)?.trim().replace(/^::ffff:/,'')||'';
 const ip=isIP(value)?value:'unknown';
 return 'last-summoners-beta:attempt:'+createHmac('sha256',config.key).update(ip).digest('hex');
}
export async function rateLimitUnlock(req,config,client){
 let out;try{out=await (client??redis()).eval(RATE_LUA,[betaRateKey(req,config)],[]);}catch{throw new GameError('unavailable',503);}
 if(!Number.isSafeInteger(Number(out))||Number(out)<1)throw new GameError('unavailable',503);
 if(Number(out)>8)throw new GameError('too_fast',429);
}
