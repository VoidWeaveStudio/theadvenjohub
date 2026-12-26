import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {createOrder,attachOrder,settleOrder,recordRefund} from '../src/core/lib/checkout.mjs';
import fs from 'node:fs'
import ts from 'typescript'

test('refresh preserves profile and revision with current CSRF',async()=>{
const src=fs.readFileSync('src/features/tanjo-rpg/client/RpgClient.tsx','utf8')
const f=ts.createSourceFile('RpgClient.tsx',src,ts.ScriptTarget.ESNext,true)
const fn=f.statements.find(s=>ts.isFunctionDeclaration(s)&&s.name?.text==='request')
const body=ts.transpileModule(fn.getText(f),{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText
let revision='before',history=[]
const local=async (_,init)=>{history.push({marker:init.headers.get('x-csrf-token')===revision,body:init.body});return history.length===1?Response.json({},{status:401}):Response.json({schema:1,revision:2})}
const fnc=new Function('fetch','getCsrfToken','getGuestCsrf','refreshSession',body+';return request')(local,()=>revision,()=>'',async()=>{revision='after';return true})
await fnc('test-only',{action:{type:'tick'},operationId:'fictional',revision:1},false,'qa')

assert.deepEqual(history.map(h=>h.marker),[true,true]);
assert.equal(history[0].body,history[1].body);
});
test('transactional checkout, receipt uniqueness, refunds and replay',async t=>{
 const db=new PGlite();t.after(()=>db.close());
 const userA=randomUUID(),userB=randomUUID(),target=randomUUID(),game=randomUUID();
 const players=[userA,userB].map(userId=>({userId,wallet:userId}));
 const write=fn=>db.transaction(tx=>fn(async(s,v)=>(await tx.query(s,v)).rows));
 await db.exec(`CREATE TABLE users(id uuid PRIMARY KEY,wallet text,is_banned boolean);
 CREATE TABLE games(id uuid PRIMARY KEY,is_active boolean);
 CREATE TABLE game_licenses(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid,game_id uuid,wallet text,tx_signature text,price bigint,is_active boolean,unique(user_id,game_id));
 CREATE TABLE marketplace_lots(id uuid PRIMARY KEY,price bigint,status text,updated_at timestamptz);
 CREATE TABLE marketplace_purchases(id uuid DEFAULT gen_random_uuid(),user_id uuid,lot_id uuid,wallet text,tx_signature text,amount bigint,status text);
 CREATE TABLE tanjo_rpg_identities(id uuid,site_user_id uuid,linked_at timestamptz,created_at timestamptz,created_as_guest boolean NOT NULL DEFAULT false);
 INSERT INTO tanjo_rpg_identities VALUES(gen_random_uuid(),NULL,NULL,now(),false),(gen_random_uuid(),gen_random_uuid(),now(),now(),false),(gen_random_uuid(),gen_random_uuid(),now(),now()-interval '1 day',false);
 CREATE TABLE marketplace_transactions(id uuid DEFAULT gen_random_uuid(),tx_signature text);
 CREATE TABLE factions(id uuid DEFAULT gen_random_uuid(),promo_code_purchase_tx text,creation_tx text);
 CREATE TABLE faction_gates(id uuid DEFAULT gen_random_uuid(),purchase_tx text);
 CREATE TABLE trades(id uuid DEFAULT gen_random_uuid(),tx_signature text);
 CREATE TABLE shop_purchases(id uuid DEFAULT gen_random_uuid(),tx_signature text);
 CREATE TABLE influence_entries(id uuid DEFAULT gen_random_uuid(),tx text);
 CREATE TABLE tanjo_pet_payment_receipts(intent_id uuid DEFAULT gen_random_uuid(),signature text);`);
 await db.exec(await readFile(new URL('../src/core/database/drizzle/0057_checkout_manual.sql',import.meta.url),'utf8'));
 assert.deepEqual((await db.query('SELECT created_as_guest FROM tanjo_rpg_identities ORDER BY created_as_guest NULLS LAST')).rows.map(x=>x.created_as_guest),[false,true,null]);
 for(const p of players)await db.query('INSERT INTO users VALUES($1,$2,false)',[p.userId,p.wallet]);
 await db.query("INSERT INTO marketplace_lots VALUES($1,10,'available',now())",[target]);
 await db.query('INSERT INTO games VALUES($1,true)',[game]);
 const config={recipient:'recipient',mint:'mint',decimals:6};
 const open=(p,kind='item',id=target)=>write(q=>createOrder(q,p,kind,id,10,null,config));
 const [a,b]=await Promise.all(players.map(p=>open(p)));
 assert.equal((await open(players[0])).pending.id,a.order.id);
 const attach=(p,id,sig)=>write(q=>attachOrder(q,p,id,sig));
 assert.equal(await attach(players[1],a.order.id,'a'),null);
 await attach(players[0],a.order.id,'a');
 await attach(players[1],b.order.id,'b');
 const receipt=signature=>({signature,blockTime:123,fee:5000,amountAtomic:'10000000'});
 const settle=(id,sig)=>write(q=>settleOrder(q,id,receipt(sig)));
 for(const step of ['UPDATE marketplace_lots','INSERT INTO marketplace_purchases','UPDATE hub_orders']){
  await assert.rejects(write(q=>settleOrder(async(s,v)=>{const r=await q(s,v);if(s.startsWith(step))throw Error('interrupt');return r;},a.order.id,receipt('a'))),/interrupt/);
  assert.equal((await db.query("SELECT status FROM marketplace_lots")).rows[0].status,'available');
  assert.equal((await db.query('SELECT * FROM hub_receipts')).rows.length,0);
 }
 const [x,y]=await Promise.all([settle(a.order.id,'a'),settle(b.order.id,'b')]);
 assert.deepEqual([x.status,y.status].sort(),['confirmed','refund_pending']);
 const rejected=[x,y].find(r=>r.status==='refund_pending');
 assert.equal((await settle(rejected.id,rejected.signature)).status,'refund_pending');
 await write(q=>recordRefund(q,rejected.id,'refund'));
 assert.equal((await settle(rejected.id,rejected.signature)).status,'refunded');
 await assert.rejects(db.query("INSERT INTO shop_purchases(tx_signature) VALUES('a')"),e=>e.code==='23505');
 const {order}=await open(players[0],'game',game);
 await attach(players[0],order.id,'c');
 assert.equal((await settle(order.id,'c')).status,'confirmed');
 assert.equal((await settle(order.id,'c')).status,'confirmed');
 assert.equal((await db.query('SELECT * FROM game_licenses')).rows.length,1);
});

test('two devices, current session, remote revocation and outage',async()=>{
 const source=fs.readFileSync('src/core/auth/lib/sessionRegistry.ts','utf8');
 const compiled=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
 const rows=new Map(),api={};
 let down=false;
 class Redis{
  async get(k){if(down)throw Error(); return rows.get(k)??null;}
  async eval(lua,[key],values){
   if(down)throw Error();
   if(lua.includes('sadd'))rows.set(key,JSON.parse(values[0]));
   else if(lua.includes('srem'))rows.delete(key);
   else if(!rows.has(key))return null;
   else throw Error('unexpected');
   return 1;
  }
 }
 process.env.UPSTASH_REDIS_REST_URL='https://local.invalid';process.env.UPSTASH_REDIS_REST_TOKEN='fixture';
 const {randomBytes}=await import('node:crypto');
 new Function('exports','require',compiled)(api,name=>name==='@upstash/redis'?{Redis}:{randomBytes});
 const create=()=>({sid:api.newSessionId(),jti:api.newTokenId(),createdAt:Date.now(),device:'test'});
 const a=create(),b=create();
 for(const row of [a,b])await api.registerSession('user',row);
 await api.revokeSession('user',b.sid);
 assert.equal((await api.readSession('user',a.sid)).sid,a.sid);
 assert.equal(await api.readSession('user',b.sid),null);
 assert.equal(await api.rotateSession('user',b.sid,b.jti),null);
 down=true;
 await assert.rejects(api.readSession('user',a.sid),api.SessionUnavailable);
 await assert.rejects(api.revokeSession('user',a.sid),api.SessionUnavailable);
 await assert.rejects(api.rotateSession('user',a.sid,a.jti),api.SessionUnavailable);
});
