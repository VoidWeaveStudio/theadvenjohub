import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {NextRequest} from 'next/server.js';
import {POST as unlock} from '../app/api/the-last-summoners/access/route.ts';
import {GET as rpgGet,POST as rpgPost} from '../app/api/the-last-summoners/route.ts';
import {GET as oldRpgGet} from '../app/api/tanjo-rpg/route.ts';
import {GET as petsGet,POST as petsPost} from '../app/api/tanjo-pets/route.ts';
import {POST as quote} from '../app/api/tanjo-pets/payment/quote/route.ts';
import {POST as verify} from '../app/api/tanjo-pets/payment/verify/route.ts';
const host='https://theadvenjo.online',headers={'origin':host,'sec-fetch-site':'same-origin','content-type':'application/json','x-vercel-forwarded-for':'203.0.113.41'};
const post=(body,more={},path='/api/the-last-summoners/access')=>new NextRequest(host+path,{method:'POST',headers:{...headers,...more},body:typeof body==='string'?body:JSON.stringify(body)});

test('production handlers: wrong/correct password, cookie, limits, direct API, auth, and legacy payments disabled',async()=>{
 const hits=new Map(),server=createServer(async(req,res)=>{let raw='';for await(const chunk of req)raw+=chunk;const parsed=JSON.parse(raw),command=a=>{assert.equal(String(a[0]).toLowerCase(),'eval');const key=a[3],num=(hits.get(key)??0)+1;hits.set(key,num);return {result:num}};res.setHeader('Content-Type','application/json');res.end(JSON.stringify(Array.isArray(parsed[0])?parsed.map(command):command(parsed)));});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const env={NODE_ENV:'production',LAST_SUMMONERS_ENABLED:'1',LAST_SUMMONERS_BETA_PASSWORD:'qa-password-only',LAST_SUMMONERS_BETA_SECRET:'q'.repeat(64),TANJO_RPG_ENABLED:'0',TANJO_PETS_LEGACY_ENABLED:'0',JWT_SECRET:'j'.repeat(64),UPSTASH_REDIS_REST_URL:'http://127.0.0.1:'+server.address().port,UPSTASH_REDIS_REST_TOKEN:'fixture-only'},old=Object.fromEntries(Object.keys(env).map(k=>[k,process.env[k]]));
 Object.assign(process.env,env);
 try{
 let res=await unlock(post({password:'wrong'}));assert.equal(res.status,403);assert.equal(res.headers.get('set-cookie'),null);assert.equal((await res.json()).error,'wrong_password');
 res=await unlock(post({password:env.LAST_SUMMONERS_BETA_PASSWORD}));assert.equal(res.status,200);assert.deepEqual(await res.json(),{ok:true});assert.match(res.headers.get('cache-control'),/no-store/);
 const cookie=res.headers.get('set-cookie');assert.match(cookie,/^__Host-last-summoners-beta=[^;]+; Path=\/; Max-Age=43200; HttpOnly; SameSite=Strict; Secure$/);assert.ok(!cookie.includes(env.LAST_SUMMONERS_BETA_PASSWORD));
 const signed=cookie.split(';')[0],csrf='c'.repeat(64),authHeaders={...headers,cookie:signed+'; csrf_token='+csrf,'x-csrf-token':csrf};
 for(const input of [post({password:env.LAST_SUMMONERS_BETA_PASSWORD},{origin:'https://evil.example'}),post({password:env.LAST_SUMMONERS_BETA_PASSWORD},{'sec-fetch-site':'cross-site'}),post({password:env.LAST_SUMMONERS_BETA_PASSWORD},{},'/api/the-last-summoners/access?fixture=1')])assert.equal((await unlock(input)).status,403);
 assert.equal((await unlock(post({password:env.LAST_SUMMONERS_BETA_PASSWORD,extra:true}))).status,400);
 assert.equal((await unlock(post('a'.repeat(513)))).status,413);
 const unauth=new NextRequest(host+'/api/the-last-summoners',{headers});
 assert.equal((await rpgGet(unauth)).status,403);assert.equal((await oldRpgGet(new NextRequest(host+'/api/tanjo-rpg',{headers:authHeaders}))).status,503);
 assert.equal((await rpgGet(new NextRequest(host+'/api/the-last-summoners?account=a',{headers}))).status,400);
 assert.equal((await rpgGet(new NextRequest(host+'/api/the-last-summoners',{headers:{...headers,cookie:'__Host-last-summoners-beta=true'}}))).status,403);
 assert.equal((await rpgGet(new NextRequest(host+'/api/the-last-summoners',{headers:{...authHeaders,cookie:authHeaders.cookie+'; token=bad'}}))).status,401);
 assert.equal((await rpgPost(post({action:'nope'},authHeaders,'/api/the-last-summoners'))).status,401);
 for(const [fn,path,method] of [[petsGet,'/api/tanjo-pets','GET'],[petsPost,'/api/tanjo-pets','POST'],[quote,'/api/tanjo-pets/payment/quote','POST'],[verify,'/api/tanjo-pets/payment/verify','POST']]){const req=method==='GET'?new NextRequest(host+path,{headers:authHeaders}):post({},authHeaders,path);assert.equal((await fn(req)).status,503);}
 for(let n=0;n<6;n++)assert.equal((await unlock(post({password:'wrong'}))).status,403);
 res=await unlock(post({password:env.LAST_SUMMONERS_BETA_PASSWORD}));assert.equal(res.status,429);assert.equal(res.headers.get('retry-after'),'300');assert.equal(res.headers.get('set-cookie'),null);
 delete process.env.LAST_SUMMONERS_BETA_SECRET;assert.equal((await unlock(post({password:env.LAST_SUMMONERS_BETA_PASSWORD}))).status,503);assert.equal((await rpgGet(new NextRequest(host+'/api/the-last-summoners',{headers:authHeaders}))).status,503);
 }finally{for(const [k,v] of Object.entries(old))if(v===undefined)delete process.env[k];else process.env[k]=v;await new Promise(resolve=>server.close(resolve));}
});
