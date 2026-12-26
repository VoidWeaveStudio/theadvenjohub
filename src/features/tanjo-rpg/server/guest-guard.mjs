import {Redis} from '@upstash/redis';
import {isIP} from 'node:net';
import {createHmac} from 'node:crypto';
import {GameError} from './protocol.mjs';
import {guard,checkOrigin} from '../../tanjo-pets/server/guard.mjs';
import {getBetaConfig,requireBetaAccess} from './beta-access.mjs';
import {createIdentityService,newGuestToken,hashGuestToken,guestCookies,guestCookieHeaders,clearGuestCookieHeaders,validateGuestCsrf,profileScope,safeEqual,guestCsrf} from './identity.mjs';
import {database} from '../../tanjo-pets/server/database.mjs';

const LUA="local function tick(k) local n=redis.call('INCR',k); if n==1 then redis.call('EXPIRE',k,tonumber(ARGV[3])) end; return n end; local a=tick(KEYS[1]); local b=tick(KEYS[2]); if a>tonumber(ARGV[1]) or b>tonumber(ARGV[2]) then return 0 end; return 1";
let client;
function redis(){if(client)return client;const url=process.env.UPSTASH_REDIS_REST_URL,token=process.env.UPSTASH_REDIS_REST_TOKEN;if(!url||!token)throw new GameError('unavailable',503);client=new Redis({url,token});return client;}
async function limitGuest(req,config,kind,hash){
 const raw=(req.headers.get('x-vercel-forwarded-for')||'').split(',').at(-1)?.trim().replace(/^::ffff:/,'')||'';
 const ip=createHmac('sha256',config.key).update(isIP(raw)?raw:'unknown').digest('hex'),prefix='last-summoners-guest:'+kind+':';
 const [per,perIp,seconds]=kind==='create'?[8,16,300]:kind==='read'?[40,140,60]:[30,100,60];
 let out;try{out=await redis().eval(LUA,[prefix+'profile:'+(hash??ip),prefix+'ip:'+ip],[per,perIp,seconds]);}catch{throw new GameError('unavailable',503);}
 if(Number(out)===0)throw new GameError('too_fast',429);
 if(Number(out)!==1)throw new GameError('unavailable',503);
}
const identities=createIdentityService(database);
export async function resolveGameRequest(req,mutation=false,service=identities){
 const config=getBetaConfig();if(!config)throw new GameError('unavailable',503);requireBetaAccess(req);
 checkOrigin(req,mutation,process.env.NODE_ENV==='production',false);
 if(req.headers.has('authorization'))throw new GameError('unauthorized',401);
 const names=guestCookies(config),token=req.cookies.get(names.token)?.value,hash=hashGuestToken(token);
 const hasWallet=req.cookies.has('token')||req.cookies.has('refresh_token');
 let identity,cookies=[];
 if(hasWallet){
  const user=await guard(req,mutation?'action':'read');
  identity=await service.resolveWallet(user,hash,!mutation);
  if(identity.linked||hash&&!identity.guestConflict)cookies=clearGuestCookieHeaders(config);
 }else if(mutation){
  if(!hash)throw new GameError('unauthorized',401);
  validateGuestCsrf(req,token,config);await limitGuest(req,config,'action',hash);
  identity=await service.findGuest(hash,false);if(!identity)throw new GameError('unauthorized',401);
 }else{
  await limitGuest(req,config,'read',hash);
  identity=hash?await service.findGuest(hash,true):null;
  if(!identity){await limitGuest(req,config,'create',null);const created=newGuestToken();identity=await service.createGuest(hashGuestToken(created));cookies=guestCookieHeaders(created,config);}
  else if(identity.renewed||!safeEqual(req.cookies.get(names.csrf)?.value,guestCsrf(token,config)))cookies=guestCookieHeaders(token,config);
 }
 const scope=profileScope(identity,config);
 if(mutation&&!safeEqual(req.headers.get('x-last-summoners-profile'),scope))throw new GameError('identity_changed',409);
 return {identity,cookies,profile:{kind:identity.kind,guestConflict:identity.guestConflict===true,scope}};
}
