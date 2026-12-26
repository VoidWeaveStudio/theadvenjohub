import {test} from 'node:test';
import assert from 'node:assert/strict';
import {getBetaConfig,betaCookieName,passwordMatches,issueBetaToken,verifyBetaToken,betaCookie,requireBetaAccess,checkUnlockOrigin,betaRateKey,rateLimitUnlock,lifetimeSeconds} from '../src/features/tanjo-rpg/server/beta-access.mjs';
import {guard} from '../src/features/tanjo-pets/server/guard.mjs';
import {NextRequest} from 'next/server.js';

const env={LAST_SUMMONERS_ENABLED:'1',LAST_SUMMONERS_BETA_PASSWORD:'test-secret-password',LAST_SUMMONERS_BETA_SECRET:'x'.repeat(64),NODE_ENV:'production'};
const conf=getBetaConfig(env),now=1800000000,host='https://theadvenjo.online';
test('configuration must be explicitly enabled; password must not be derivable from cookie signing secret',()=>{
 for(const changes of [{LAST_SUMMONERS_ENABLED:''},{LAST_SUMMONERS_BETA_PASSWORD:''},{LAST_SUMMONERS_BETA_SECRET:''},{LAST_SUMMONERS_BETA_SECRET:'a'.repeat(31)},{LAST_SUMMONERS_BETA_SECRET:'test-secret-password'}])assert.equal(getBetaConfig({...env,...changes}),null);
 assert.equal(passwordMatches(env.LAST_SUMMONERS_BETA_PASSWORD,conf),true);
 for(const v of ['TEST-SECRET-PASSWORD','test-secret-password ','',null,{},'a'.repeat(129)])assert.equal(passwordMatches(v,conf),false);
});
test('signed cookies cannot be forged, transferred to a different key, replayed after expiry or survive password rotation',()=>{
 const t=issueBetaToken(conf,now);
 assert.equal(verifyBetaToken(t,conf,now),true);
 assert.equal(verifyBetaToken(t,conf,now+lifetimeSeconds-1),true);
 for(const v of [t.slice(0,-1)+(t.endsWith('a')?'b':'a'),t.replace(/^\d+/,String(now+1)),'true','1',null,{},'a'.repeat(1000)])assert.equal(verifyBetaToken(v,conf,now),false);
 assert.equal(verifyBetaToken(t,conf,now-1),false);
 assert.equal(verifyBetaToken(t,conf,now+lifetimeSeconds),false);
 assert.equal(verifyBetaToken(t,getBetaConfig({...env,LAST_SUMMONERS_BETA_PASSWORD:'new-test-password'}),now),false);
 assert.equal(verifyBetaToken(t,getBetaConfig({...env,LAST_SUMMONERS_BETA_SECRET:'y'.repeat(64)}),now),false);
 assert.match(betaCookie(t,conf),/^__Host-last-summoners-beta=.*; Path=\/; Max-Age=43200; HttpOnly; SameSite=Strict; Secure$/);
 const dev=getBetaConfig({...env,NODE_ENV:'development'});
 assert.match(betaCookie(issueBetaToken(dev,now),dev),/^last-summoners-beta=.*; Path=\/; Max-Age=43200; HttpOnly; SameSite=Strict$/);
});
test('unlock requires exact allowed origin, no bearer or cross-site requests',()=>{
 const req=(url,headers)=>new Request(url,{method:'POST',headers});
 checkUnlockOrigin(req(host+'/api/the-last-summoners/access',{origin:host,'sec-fetch-site':'same-origin'}),true);
 for(const headers of [{},{origin:'https://evil.example'},{origin:host,'sec-fetch-site':'cross-site'},{origin:host,authorization:'Bearer nope'}])assert.throws(()=>checkUnlockOrigin(req(host+'/api/the-last-summoners/access',headers),true),/origin/);
 assert.throws(()=>checkUnlockOrigin(req(host+'/api/the-last-summoners/access?password=foo',{origin:host}),true),/origin/);
 checkUnlockOrigin(req('http://127.0.0.1:3100/api/the-last-summoners/access',{origin:'http://127.0.0.1:3100'}),false);
 assert.throws(()=>checkUnlockOrigin(req('https://preview.vercel.app/api/the-last-summoners/access',{origin:'https://preview.vercel.app'}),true),/origin/);
});
test('atomic rate limiter uses trusted ingress only, blocks ninth attempt and fails closed when unavailable',async()=>{
 let count=0;const client={eval:async(lua,keys,args)=>{assert.match(lua,/INCR/);assert.match(lua,/300/);assert.equal(keys.length,1);assert.deepEqual(args,[]);return ++count}};
 const a=new Request(host,{headers:{'x-vercel-forwarded-for':'203.0.113.7','x-forwarded-for':'198.51.100.1'}}),b=new Request(host,{headers:{'x-vercel-forwarded-for':'203.0.113.7','x-forwarded-for':'198.51.100.2'}});
 assert.equal(betaRateKey(a,conf),betaRateKey(b,conf));
 assert.notEqual(betaRateKey(a,conf),betaRateKey(new Request(host),conf));
 for(let n=0;n<8;n++)await rateLimitUnlock(a,conf,client);
 await assert.rejects(rateLimitUnlock(a,conf,client),/too_fast/);
 await assert.rejects(rateLimitUnlock(a,conf,{eval:async()=>{throw Error('offline')}}),/unavailable/);
 await assert.rejects(rateLimitUnlock(a,conf,{eval:async()=>null}),/unavailable/);
});
test('every RPG/legacy API mode is gated before wallet auth; gate is not wallet auth',async()=>{
 const old=Object.fromEntries(Object.keys(env).map(k=>[k,process.env[k]]));const oldJwt=process.env.JWT_SECRET;
 try{
 Object.assign(process.env,env);process.env.JWT_SECRET='x'.repeat(64);
 for(const kind of ['read','action','quote','verify']){
 const headers={origin:host,'sec-fetch-site':'same-origin','x-csrf-token':'c'.repeat(64),cookie:'csrf_token='+'c'.repeat(64)};
 const req=new NextRequest(host+'/api/the-last-summoners',{method:kind==='read'?'GET':'POST',headers});
 await assert.rejects(guard(req,kind),/beta_required/);
 const token=issueBetaToken(conf);
 headers.cookie+='; '+betaCookieName(conf)+'='+token;
 const validGate=new NextRequest(host+'/api/the-last-summoners',{method:kind==='read'?'GET':'POST',headers});
 assert.doesNotThrow(()=>requireBetaAccess(validGate));
 await assert.rejects(guard(validGate,kind),/unauthorized/);
 }
 delete process.env.LAST_SUMMONERS_BETA_SECRET;
 assert.throws(()=>requireBetaAccess(new NextRequest(host+'/tanjo-rpg')),/unavailable/);
 }finally{for(const [k,v] of Object.entries(old))if(v===undefined)delete process.env[k];else process.env[k]=v;if(oldJwt===undefined)delete process.env.JWT_SECRET;else process.env.JWT_SECRET=oldJwt;}
});
