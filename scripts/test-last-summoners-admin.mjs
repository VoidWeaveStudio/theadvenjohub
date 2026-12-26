import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {NextRequest} from 'next/server.js';
import {requireAdmin} from '../src/core/admin/requireAdmin.ts';
import {createAdminToken} from '../src/core/admin/auth.ts';
import {createSummonersAdminHandler,parseSummonersAdminQuery} from '../src/features/admin/server/summoners-admin.mjs';
import {GET as route} from '../app/api/admin/the-last-summoners/route.ts';
import {newState} from '../src/features/tanjo-rpg/server/engine.mjs';

const {PGlite}=await import(process.env.TANJO_RPG_QA_PGLITE??'@electric-sql/pglite');
const migrations=['0052_tanjo_pets_manual.sql','0053_tanjo_rpg_manual.sql','0054_tanjo_rpg_mail_read_manual.sql','0055_tanjo_rpg_identities_manual.sql','0056_last_summoners_guest_provenance_manual.sql'];
const env={JWT_SECRET:'fixture-secret-never-production'.repeat(4),ADMIN_WALLET:'fixture-administrator'};
const url='https://theadvenjo.online/api/admin/the-last-summoners';
const request=(q='',token=null)=>new NextRequest(url+q,{headers:token?{cookie:'admin_token='+token}:{}});
const user=()=>randomUUID();

test('admin-only read endpoint: real existing gate, signature role and wallet recheck, no data access before authentication, no-store',async()=>{
 const old=Object.fromEntries(Object.keys(env).map(k=>[k,process.env[k]]));Object.assign(process.env,env);
 let reads=0;
 const handler=createSummonersAdminHandler({requireAdmin,database:{read:async()=>{reads++;throw new Error('test sentinel');}}});
 const valid=createAdminToken({userId:user(),wallet:env.ADMIN_WALLET,role:'admin'}),other=createAdminToken({userId:user(),wallet:'different-wallet',role:'admin'}),ordinary=createAdminToken({userId:user(),wallet:env.ADMIN_WALLET,role:'user'});
 try{
  for(const token of [null,'wrong',other,ordinary]){
   const res=await handler(request('',token));assert.equal(res.status,401);assert.match(res.headers.get('cache-control'),/no-store/);
   const real=await route(request('',token));assert.equal(real.status,401);assert.match(real.headers.get('cache-control'),/no-store/);
  }
  assert.equal(reads,0);
  let res=await handler(request('?sort=constructor',valid));assert.equal(res.status,400);assert.equal(reads,0);
  res=await handler(request('',valid));assert.equal(res.status,503);assert.equal(reads,1);
  process.env.ADMIN_WALLET='rotated';assert.equal((await handler(request('',valid))).status,401);assert.equal(reads,1);
 }finally{for(const [k,v] of Object.entries(old))if(v===undefined)delete process.env[k];else process.env[k]=v;}
});

test('explicitly bounded query, reject SQL interpolation, duplicates, arbitrary parameters and mixed detail/list',()=>{
 assert.equal(parseSummonersAdminQuery(new URLSearchParams()).limit,50);
 assert.equal(parseSummonersAdminQuery(new URLSearchParams('limit=100&offset=10000&sort=saved&dir=asc')).offset,10000);
 for(const q of ['limit=1000','offset=10001','offset=-1','limit=0','limit=1.5','sort=toString','sort=constructor','sort=i.created_at;DROP','q=%27%3BDROP','kind=unsupported','session=any','id=oops','dir=foo','q=a&q=b','where=x','id='+user()+'&kind=guest']){
  assert.throws(()=>parseSummonersAdminQuery(new URLSearchParams(q)),/invalid_query/,q);
 }
 assert.deepEqual(parseSummonersAdminQuery(new URLSearchParams('id='+user())).id?.length,36);
});

test('actual read API fixture with isolated PGlite: guests, linked vs direct, expired, paginated filters, progress/history/inventory and no secret exposure',async()=>{
 const old=Object.fromEntries(Object.keys(env).map(k=>[k,process.env[k]]));Object.assign(process.env,env);
 const p=new PGlite();
 try{
  await p.exec('CREATE TABLE users(id uuid PRIMARY KEY,wallet text NOT NULL UNIQUE,is_banned boolean NOT NULL DEFAULT false); CREATE TABLE unrelated(id integer); INSERT INTO unrelated VALUES(7)');
  for(const name of migrations)await p.exec(await readFile(new URL('../src/core/database/drizzle/'+name,import.meta.url),'utf8'));
  const g=user(),expired=user(),linked=user(),wallet=user(),linkedSite=user(),directSite=user(),secretHash='a'.repeat(64),expiredHash='b'.repeat(64);
  await p.query('INSERT INTO users(id,wallet) VALUES($1,$2),($3,$4)',[linkedSite,'fixture-linked-wallet',directSite,'fixture-direct-wallet']);
  await p.query("INSERT INTO tanjo_rpg_identities(id,created_as_guest) VALUES($1,true),($2,true)",[g,expired]);
  await p.query("INSERT INTO tanjo_rpg_identities(id,created_as_guest,site_user_id,linked_at) VALUES($1,true,$2,now()),($3,false,$4,now())",[linked,linkedSite,wallet,directSite]);
  await p.query("INSERT INTO tanjo_rpg_guest_sessions(token_hash,identity_id,expires_at) VALUES($1,$2,now()+interval '30 days')",[secretHash,g]);
  await p.query("INSERT INTO tanjo_rpg_guest_sessions(token_hash,identity_id,created_at,expires_at) VALUES($1,$2,now()-interval '3 days',now()-interval '1 day')",[expiredHash,expired]);
  const s=newState(Date.now());s.intro='home';s.companions=[{id:user(),petId:15,name:'Fixture Granite',xp:100,evolution:0}];s.summoner.xp=300;s.team=[s.companions[0].id];s.inventory.shards=26;s.inventory.cores.fire[0]=2;s.highestFloor=1;s.stats.wins=2;s.stats.losses=1;s.stats.totalCompleted=2;s.run={runId:user(),kind:'floor',id:1,name:'Root Vault',phase:'won',wave:2,seed:'do-not-expose-seed',counter:99};
  await p.query('INSERT INTO tanjo_rpg_players(user_id,revision,state) VALUES($1,3,$2::jsonb),($3,0,$4::jsonb)',[linked,JSON.stringify(s),wallet,JSON.stringify(newState(Date.now()))]);
  await p.query("INSERT INTO tanjo_rpg_mail(id,user_id,event_key,kind,payload,claimed,\"read\") VALUES($1,$2,'fixture-event','letter',$3::jsonb,true,false)",[user(),linked,JSON.stringify({payload:'do-not-expose-mail'})]);
  const op=user();await p.query("INSERT INTO tanjo_rpg_operations(user_id,operation_id,request_hash,revision,action_type) VALUES($1,$2,$3,3,'summon')",[linked,op,'c'.repeat(64)]);
  await p.query("INSERT INTO tanjo_rpg_market(id,seller_id,item,qty,price) VALUES($1,$2,'xp_core',2,3)",[user(),linked]);
  const database={read:fn=>p.transaction(tx=>fn(async(q,args=[])=>(await tx.query(q,args)).rows))};
  const GET=createSummonersAdminHandler({requireAdmin,database}),admin=createAdminToken({userId:user(),role:'admin',wallet:env.ADMIN_WALLET});
  async function req(path,status=200){const res=await GET(request(path,admin));assert.equal(res.status,status);assert.match(res.headers.get('cache-control'),/no-store/);const text=await res.text();for(const secret of [secretHash,expiredHash,'c'.repeat(64),'do-not-expose-seed','do-not-expose-mail','token_hash','request_hash','seed'])assert.ok(!text.includes(secret),'secret leaked: '+secret);return JSON.parse(text);}
  let out=await req('?limit=2&sort=id&dir=asc');assert.equal(out.accounts.length,2);assert.equal(out.total,4);assert.deepEqual([out.summary.total,out.summary.guest,out.summary.linked,out.summary.wallet,out.summary.guest_valid,out.summary.guest_expired,out.summary.saved,out.summary.companions,out.summary.wins,out.summary.losses],[4,2,1,1,1,1,2,1,2,1]);
  const first=out.accounts.map(x=>x.id);out=await req('?limit=2&offset=2&sort=id&dir=asc');assert.equal(out.accounts.length,2);assert.ok(out.accounts.every(x=>!first.includes(x.id)));
  out=await req('?kind=guest&session=expired');assert.equal(out.total,1);assert.equal(out.accounts[0].id,expired);assert.equal(out.accounts[0].guestSession,'expired');assert.equal(out.accounts[0].hasSave,false);
  out=await req('?kind=wallet&sort=linked');assert.equal(out.total,1);assert.equal(out.accounts[0].id,wallet);
  out=await req('?q='+linkedSite);assert.equal(out.total,1);assert.equal(out.accounts[0].kind,'linked');
  out=await req('?q=fixture-linked-wallet');assert.equal(out.total,1);assert.equal(out.accounts[0].id,linked);
  out=await req('?id='+linked);assert.equal(out.account.wallet,'fixture-linked-wallet');assert.equal(out.account.companions[0].species,'Granite');assert.equal(out.account.shards,26);assert.equal(out.account.cores.fire[0],2);assert.equal(out.account.run.phase,'won');assert.equal(out.account.highestFloor,1);assert.deepEqual(out.mail,{total:1,unread:1,claimed:1});assert.equal(out.recentActions[0].id,op);assert.equal(out.recentActions[0].action,'summon');assert.equal(out.recentMarket[0].item,'xp_core');
  await req('?id='+user(),404);await req('?limit=99999',400);
  assert.deepEqual((await p.query('SELECT * FROM unrelated')).rows,[{id:7}]);assert.equal((await p.query('SELECT count(*)::integer AS n FROM tanjo_rpg_identities')).rows[0].n,4);
 }finally{await p.close();for(const [k,v] of Object.entries(old))if(v===undefined)delete process.env[k];else process.env[k]=v;}
});
