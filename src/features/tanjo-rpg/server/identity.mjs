import {randomUUID,randomBytes,createHash,createHmac,timingSafeEqual} from 'node:crypto';
import {GameError} from './protocol.mjs';

const HEX=/^[a-f0-9]{64}$/;
export const guestLifetime=365*86400;
export const newGuestToken=()=>randomBytes(32).toString('hex');
export function hashGuestToken(token){return typeof token==='string'&&HEX.test(token)?createHash('sha256').update('last-summoners-guest:v1:').update(token).digest('hex'):null;}
export function guestCookies(config){return config.secure?{token:'__Host-last-summoners-guest',csrf:'__Host-last-summoners-csrf'}:{token:'last-summoners-guest',csrf:'last-summoners-csrf'};}
function signed(key,scope){return createHmac('sha256',key).update(scope).digest('hex');}
export const guestCsrf=(token,config)=>signed(config.key,'last-summoners-guest-csrf:'+token);
export const profileScope=(identity,config)=>signed(config.key,'last-summoners-profile:'+identity.kind+':'+identity.userId);
export function safeEqual(a,b){return typeof a==='string'&&typeof b==='string'&&HEX.test(a)&&HEX.test(b)&&timingSafeEqual(Buffer.from(a,'hex'),Buffer.from(b,'hex'));}
export function guestCookieHeaders(token,config,maxAge=guestLifetime){
 const names=guestCookies(config),attrs='; Path=/; Max-Age='+maxAge+'; SameSite=Strict'+(config.secure?'; Secure':'');
 return [names.token+'='+token+attrs+'; HttpOnly',names.csrf+'='+guestCsrf(token,config)+attrs];
}
export function clearGuestCookieHeaders(config){
 const names=guestCookies(config),attrs='=; Path=/; Max-Age=0; SameSite=Strict'+(config.secure?'; Secure':'');
 return [names.token+attrs+'; HttpOnly',names.csrf+attrs];
}
export function validateGuestCsrf(req,token,config){
 const expected=guestCsrf(token,config),csrf=req.cookies.get(guestCookies(config).csrf)?.value;
 if(!safeEqual(expected,csrf)||!safeEqual(expected,req.headers.get('x-last-summoners-csrf')))throw new GameError('csrf',403);
}
const one=rows=>rows[0]??null;
const guest=(row,hash)=>({kind:'guest',userId:row.id,guestHash:hash,guestConflict:false,renewed:row.renewed===true});
const wallet=(row,identity,conflict=false,linked=false)=>({kind:'wallet',userId:row.id,siteUserId:identity.userId,wallet:identity.wallet,guestConflict:conflict,linked});
const guestSql="SELECT i.id,s.expires_at FROM tanjo_rpg_guest_sessions s JOIN tanjo_rpg_identities i ON i.id=s.identity_id WHERE s.token_hash=$1 AND s.expires_at>clock_timestamp() AND i.site_user_id IS NULL";
export function createIdentityService(db){
 async function findGuest(hash,renew=false){
  if(!hash||!HEX.test(hash))return null;
  const row=await db.read(async q=>one(await q(guestSql,[hash])));if(!row)return null;
  if(!renew||new Date(row.expires_at).getTime()>Date.now()+30*86400000)return guest(row,hash);
  return db.write(async q=>{
   const row=one(await q(guestSql+' FOR UPDATE OF i,s',[hash]));if(!row)return null;
   const r=await q("UPDATE tanjo_rpg_guest_sessions SET expires_at=clock_timestamp()+interval '365 days' WHERE token_hash=$1 AND expires_at<clock_timestamp()+interval '30 days' RETURNING token_hash",[hash]);
   return guest({...row,renewed:r.length===1},hash);
  });
 }
 async function createGuest(hash){
  if(!hash||!HEX.test(hash))throw new GameError('invalid_request',400);
  return db.write(async q=>{
   const id=randomUUID();
   await q('INSERT INTO tanjo_rpg_identities(id,created_as_guest) VALUES($1::uuid,true)',[id]);
   await q("INSERT INTO tanjo_rpg_guest_sessions(token_hash,identity_id,expires_at) VALUES($1,$2::uuid,clock_timestamp()+interval '365 days')",[hash,id]);
   return guest({id},hash);
  });
 }
 async function resolveWallet(identity,hash,allowCreate=true){
  if(!identity?.userId||!identity.wallet)throw new GameError('unauthorized',401);
  const validHash=typeof hash==='string'&&HEX.test(hash)?hash:null;
  if(!allowCreate)return db.read(async q=>{const existing=one(await q('SELECT i.id FROM tanjo_rpg_identities i JOIN users u ON u.id=i.site_user_id WHERE u.id=$1::uuid AND u.wallet=$2 AND u.is_banned=false',[identity.userId,identity.wallet]));if(!existing)throw new GameError('identity_changed',409);const current=validHash?one(await q(guestSql,[validHash])):null;return wallet(existing,identity,!!current,false);});
  return db.write(async q=>{
   const site=one(await q('SELECT id FROM users WHERE id=$1::uuid AND wallet=$2 AND is_banned=false',[identity.userId,identity.wallet]));if(!site)throw new GameError('unauthorized',401);
   await q("SELECT pg_advisory_xact_lock(hashtextextended('last-summoners-wallet:'||$1,0))",[identity.userId]);
   const existing=one(await q('SELECT id FROM tanjo_rpg_identities WHERE site_user_id=$1::uuid',[identity.userId]));
   const current=validHash?one(await q(guestSql+' FOR UPDATE OF i,s',[validHash])):null;
   if(existing)return wallet(existing,identity,!!current,false);
   if(!allowCreate)throw new GameError('identity_changed',409);
   if(current){
    const r=one(await q('UPDATE tanjo_rpg_identities SET site_user_id=$1::uuid,linked_at=now() WHERE id=$2::uuid AND site_user_id IS NULL RETURNING id',[identity.userId,current.id]));
    if(!r)throw new GameError('identity_changed',409);
    await q('DELETE FROM tanjo_rpg_guest_sessions WHERE token_hash=$1 AND identity_id=$2::uuid',[validHash,current.id]);
    return wallet(r,identity,false,true);
   }
   const id=randomUUID();
   await q('INSERT INTO tanjo_rpg_identities(id,site_user_id,linked_at) VALUES($1::uuid,$2::uuid,now())',[id,identity.userId]);
   return wallet({id},identity,!!current,false);
  });
 }
 return {findGuest,createGuest,resolveWallet};
}
export async function assertGameOwner(q,identity,lock=false){
 let rows=[];
 if(identity?.kind==='guest'&&typeof identity.guestHash==='string'&&HEX.test(identity.guestHash)){
  rows=await q(guestSql+' AND i.id=$2::uuid'+(lock?' FOR SHARE OF i,s':''),[identity.guestHash,identity.userId]);
 }else if(identity?.kind==='wallet'){
  rows=await q('SELECT i.id FROM tanjo_rpg_identities i JOIN users u ON u.id=i.site_user_id WHERE i.id=$1::uuid AND i.site_user_id=$2::uuid AND u.wallet=$3 AND u.is_banned=false'+(lock?' FOR SHARE OF i,u':''),[identity.userId,identity.siteUserId,identity.wallet]);
 }
 if(!rows.length)throw new GameError('unauthorized',401);
}
