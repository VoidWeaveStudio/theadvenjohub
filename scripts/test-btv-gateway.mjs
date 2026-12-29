
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {createNeonRepo} from '../src/features/beyond-the-veil/server/neon-repo.mjs';
import {createGateway} from '../src/features/beyond-the-veil/server/gateway.mjs';
import {createService} from '../src/features/beyond-the-veil/server/account-service.mjs';
const db=new PGlite(),uid=randomUUID(),wallet='A'.repeat(44);
const sql=async(parts,...args)=>(await db.query(parts.reduce((a,b,i)=>a+(i?'$'+i:'')+b,''),args)).rows;
const repo=createNeonRepo(sql),gateway=createGateway({gate:r=>{if(!r.cookies.get('gate'))throw Object.assign(Error('beta_required'),{status:403})},gateCredential:r=>r.cookies.get('gate')?.value,repoFactory:()=>repo,enabled:()=>true,auth:async r=>r.cookies.get('token')?{userId:uid,wallet}:null,draw:()=>0});
const request=async(key,{method='GET',value={},cookies={gate:'phone'},origin='http://localhost'}={})=>{const req=new Request('http://localhost/api/beyond-the-veil/'+key,{method,headers:method==='POST'?{'Content-Type':'application/json',origin}:undefined,...(method==='POST'?{body:JSON.stringify(value)}:{})});req.cookies={get:k=>cookies[k]?{value:cookies[k]}:undefined};const response=await gateway(req,key.split('/'));return {status:response.status,body:await response.json(),cookie:response.headers.get('set-cookie')?.split(';')[0].split('=').at(-1)}};
try{
 await db.exec("CREATE TABLE users(id uuid PRIMARY KEY,wallet varchar(44) NOT NULL UNIQUE,is_banned boolean NOT NULL); CREATE TABLE hub_receipts(signature text PRIMARY KEY,category text NOT NULL,source_id text NOT NULL,recorded_at timestamptz NOT NULL DEFAULT now()); CREATE FUNCTION hub_claim_receipt() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN INSERT INTO hub_receipts(signature,category,source_id) VALUES(to_jsonb(NEW)->>TG_ARGV[0],TG_TABLE_NAME||'.'||TG_ARGV[0],to_jsonb(NEW)->>TG_ARGV[1]); RETURN NEW; END $$;");
 for(const name of ['0058_beyond_the_veil_manual.sql','0059_beyond_the_veil_identity_manual.sql','0060_beyond_the_veil_boost_manual.sql'])await db.exec(await readFile(new URL('../src/core/database/drizzle/'+name,import.meta.url),'utf8'));
 await db.query('INSERT INTO users VALUES($1,$2,false)',[uid,wallet]);
 assert.equal((await request('state',{cookies:{}})).status,403);
 const phone=await request('state');assert.equal(phone.status,200);assert.equal(phone.body.state.summonPool.length,6);
 const cookies={gate:'phone','btv-session':phone.cookie},s=await request('action',{method:'POST',cookies,value:{type:'summon',star:0,revision:0,operationId:randomUUID()}});
 assert.equal(s.status,200);assert.equal(s.body.state.pet,'granite');
 const link=await request('link/start',{method:'POST',cookies});assert.equal(link.status,200);
 const pc={gate:'PC',token:'signed-session'};
 const claim=await request('link/claim',{method:'POST',cookies:pc,value:{code:link.body.code}});assert.equal(claim.status,200);assert.equal(claim.body.state.petId,s.body.state.petId);assert.equal(claim.body.state.walletLinked,true);
 assert.equal((await request('link/claim',{method:'POST',cookies:pc,value:{code:link.body.code}})).status,409);
 const restore=await request('state',{cookies:pc});assert.equal(restore.body.state.petId,s.body.state.petId);
 assert.equal((await request('state',{cookies})).body.state.petId,s.body.state.petId);
 assert.equal((await request('boost/quote',{method:'POST',cookies,value:{action:'half'}})).status,401);
 assert.equal((await request('link/start',{method:'POST',cookies,origin:'https://evil.example'})).status,403);
 const saved=(await sql(["select id,snapshot from btv_accounts"]));assert.equal(saved.length,1);
 const account=saved[0],service=createService(repo);let state=(await service.get(account.id)).state;
 const ready=state.story?.steps?.[0];assert.ok(ready);
 console.log('BTV gateway: persistent guest, ready pool, pair, replay rejection, restore, same phone, payment auth and origin all passed');
}finally{await db.close()}
