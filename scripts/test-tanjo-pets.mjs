import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { Keypair,PublicKey } from '@solana/web3.js';
import { TOKEN_2022_PROGRAM_ID,getAssociatedTokenAddressSync } from '@solana/spl-token';
import { createGameService } from '../src/features/tanjo-pets/server/game-service.mjs';
import { requestSchema,parseRequest,safeNickname } from '../src/features/tanjo-pets/server/protocol.mjs';
import { checkOrigin,verifyTokenPair,readJson,getMailPage } from '../src/features/tanjo-pets/server/guard.mjs';
import { thresholds } from '../src/features/tanjo-pets/server/engine/growth.js';
import { atomicTnjAmount,strictPairQuote,verifyCheckoutTransaction,verifyIntentTransaction,hasReservedPetsMemo } from '../src/core/lib/tnjIntentPayment.mjs';
import { productionText } from '../src/features/tanjo-pets/client/production-i18n.js';
const {PGlite}=await import(process.env.TANJO_PETS_TEST_PGLITE_MODULE||'@electric-sql/pglite');
const migration=await fs.readFile(new URL('../src/core/database/drizzle/0052_tanjo_pets_manual.sql',import.meta.url),'utf8');
const select={runes:['fire','water','earth'],sign:'curious',artifact:'moon'};
const identity=()=>({userId:randomUUID(),wallet:Keypair.generate().publicKey.toBase58()});
const op=(revision,action,operationId=randomUUID())=>({operationId,revision,action});
const assertCode=(promise,code)=>assert.rejects(promise,e=>e.code===code||e.message===code);
test('strict schemas and nickname, no hidden/user-controlled state or injection',()=>{
 const invalid=[{type:'summon',selection:select,petId:1},{type:'finishQuest',xp:100},{type:'claimGift',now:0},{type:'room',station:'bed',rest:true},{type:'name',mode:'canonical',name:'Admin'},{type:'select',companionId:'1 OR 1=1'},{type:'summon',selection:{...select,runes:['fire','fire','water']}}];
 for(const a of invalid)assert.throws(()=>parseRequest(requestSchema,op(0,a)),/invalid_request/);
 assert.throws(()=>parseRequest(requestSchema,{...op(0,{type:'sync'}),userId:randomUUID()}),/invalid_request/);
 for(const n of ['<img src=x>','A\u202eevil','A\u200dB','A\u0000B','Admin','Администратор','管理者','a\u0301\u0302\u0303\u0304\u0305','a'.repeat(25)])assert.throws(()=>safeNickname(n),/name/);
 assert.equal(safeNickname("Никсара"),"Никсара");assert.equal(safeNickname("小龍"),"小龍");assert.equal(safeNickname("Lumi's Star"),"Lumi's Star");
});
test('strict paired JWT issuer, signature, type, wallet, SID, expiry and origin/CSRF',async()=>{
 const secret='fixture-secret-only-for-test',now=1766500000,u=identity(),v=identity(),pair=(who,type,extra={})=>jwt.sign({userId:who.userId,wallet:who.wallet,type,iat:now,...extra},secret,{issuer:'tanjo-store',audience:'tanjo-users',expiresIn:type==='access'?'15m':'7d'});
 const access=pair(u,'access'),refresh=pair(u,'refresh',{sid:'a'.repeat(32),jti:'b'.repeat(32)});
 assert.equal(verifyTokenPair(access,refresh,secret,now).userId,u.userId);
 assert.throws(()=>verifyTokenPair(access,pair(v,'refresh',{sid:'a'.repeat(32),jti:'b'.repeat(32)}),secret,now),/unauthorized/);
 assert.throws(()=>verifyTokenPair(access,access,secret,now),/unauthorized/);assert.throws(()=>verifyTokenPair(access,refresh,secret,now+901),/unauthorized/);
 const csrf='c'.repeat(64),origin='https://theadvenjo.online';
 const req=new Request(origin+'/api/tanjo-pets',{method:'POST',headers:{origin,'sec-fetch-site':'same-origin','x-csrf-token':csrf,cookie:'csrf_token='+csrf,'content-type':'application/json'},body:'{"hello":1}'});
 checkOrigin(req,true,true);assert.deepEqual(await readJson(req),{hello:1});
 assert.throws(()=>checkOrigin(new Request(origin+'/api/tanjo-pets',{method:'POST',headers:{origin:'https://malicious.example','x-csrf-token':csrf,cookie:'csrf_token='+csrf}}),true,true),/origin/);
 assert.throws(()=>checkOrigin(new Request(origin+'/api/tanjo-pets',{method:'POST',headers:{origin,cookie:'csrf_token='+csrf}}),true,true),/csrf/);
 await assertCode(readJson(new Request(origin,{method:'POST',headers:{'content-type':'application/json'},body:'a'.repeat(4097)})),'invalid_request');
 assert.throws(()=>getMailPage(new Request(origin+'/?mailPage=0&userId=x')),/invalid_request/);
 assert.throws(()=>getMailPage(new Request(origin+'/?mailPage=0&mailPage=1')),/invalid_request/);
});
test('exact $10 TNJ atomic quote, pinned pair and fresh receipt; no floats or underpayment tolerance',()=>{
 assert.equal(atomicTnjAmount(1000,'0.03',6),'333333334');assert.equal(atomicTnjAmount(1000,'2.5',6),'4000000');assert.equal(atomicTnjAmount(1000,'0',6),null);assert.equal(atomicTnjAmount(1000,'1e-12',6),null);assert.equal(atomicTnjAmount(1000,'0.00000000000000000000000000001',12),null);
 const c={mint:identity().wallet,recipient:identity().wallet,pair:identity().wallet,quoteMint:identity().wallet,decimals:6},t=Date.now(),pair={chainId:'solana',pairAddress:c.pair,baseToken:{address:c.mint},quoteToken:{address:c.quoteMint},liquidity:{usd:10000},txns:{m5:{buys:1,sells:0}},priceUsd:'0.03'};
 assert.equal(strictPairQuote(pair,c,t,t).amountAtomic,'333333334');
 assert.equal(strictPairQuote(pair,c,t-20001,t),null);assert.equal(strictPairQuote({...pair,baseToken:{address:c.recipient}},c,t,t),null);assert.equal(strictPairQuote({...pair,txns:{m5:{buys:0,sells:0}}},c,t,t),null);assert.equal(strictPairQuote({...pair,liquidity:{usd:1}},c,t,t),null);
});
test('strict intent receipt requires exact real ATA delta, signer, memo, transfer, mint, timestamp and signature',()=>{
 const payer=identity().wallet,recipient=identity().wallet,mint=identity().wallet,id=randomUUID(),t=Date.now(),signature='1'.repeat(88),intent={id,payer,recipient,mint,amount_atomic:'1000000',decimals:6,memo:'TANJO-PETS:'+id,issued_ms:t-5000,expires_ms:t+115000};
 const source=getAssociatedTokenAddressSync(new PublicKey(mint),new PublicKey(payer),false,TOKEN_2022_PROGRAM_ID).toBase58(),dest=getAssociatedTokenAddressSync(new PublicKey(mint),new PublicKey(recipient),true,TOKEN_2022_PROGRAM_ID).toBase58();
 const b=(idx,owner,amount)=>({accountIndex:idx,owner,mint,uiTokenAmount:{amount:String(amount),decimals:6}});
 const tx={blockTime:Math.floor(t/1000),transaction:{signatures:[signature],message:{accountKeys:[{pubkey:payer,signer:true},{pubkey:source},{pubkey:dest}],instructions:[{programId:TOKEN_2022_PROGRAM_ID.toBase58(),parsed:{type:'transfer',info:{source,destination:dest,authority:payer,amount:'1000000'}}},{programId:'MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr',parsed:intent.memo}]}},meta:{err:null,preTokenBalances:[b(1,payer,2000000),b(2,recipient,0)],postTokenBalances:[b(1,payer,1000000),b(2,recipient,1000000)],innerInstructions:[]}};
 const checkout=structuredClone(tx);
 checkout.meta.fee=5000;
 checkout.transaction.message.instructions[1].parsed='HUB:'+intent.id;
 assert.equal(hasReservedPetsMemo(checkout),true);
 assert.equal(verifyCheckoutTransaction(checkout,signature,intent,t+3900000).late,false);
 assert.equal(verifyCheckoutTransaction(checkout,signature,{...intent,expires_ms:t-5000},t).late,true);
 assert.equal(verifyCheckoutTransaction(checkout,signature,{...intent,amount_atomic:'999999'},t),null);
 assert.equal(verifyCheckoutTransaction(tx,signature,intent,t),null);
 assert.deepEqual(verifyIntentTransaction(tx,signature,intent,t),{signature,amountAtomic:'1000000',blockTime:tx.blockTime});assert.equal(hasReservedPetsMemo(tx),true);
 const bad=[
  x=>{x.transaction.signatures[0]='2'.repeat(88)},x=>{x.transaction.message.accountKeys[0].signer=false},x=>{x.transaction.message.accountKeys[0].pubkey=recipient},
  x=>{x.transaction.message.instructions[1].parsed='TANJO-PETS:'+randomUUID()},x=>{x.transaction.message.instructions[0].parsed.info.amount='1000001'},x=>{x.transaction.message.instructions[0].parsed.info.authority=recipient},x=>{x.transaction.message.instructions[0].parsed.info.destination=source},
  x=>{x.meta.postTokenBalances[1].uiTokenAmount.amount='999999'},x=>{x.meta.postTokenBalances[1].mint=payer},x=>{x.meta.preTokenBalances[0].uiTokenAmount.amount='3000000'},x=>{x.blockTime=Math.floor(t/1000)-30},x=>{x.meta.err={failed:true}},x=>{x.meta.innerInstructions=[{instructions:[{}]}]}
 ];
 for(const mutate of bad){const x=structuredClone(tx);mutate(x);assert.equal(verifyIntentTransaction(x,signature,intent,t),null);}
});
test('actual PostgreSQL migration, two-user concurrency, private DTO, XP, credits, repeat protection, rollback, mock verified payment',async()=>{
 const db=new PGlite(),u=identity(),v=identity(),ban=identity(),rollbackUser=identity();try{
 await db.exec("CREATE TABLE users(id uuid PRIMARY KEY,wallet varchar(44) NOT NULL UNIQUE,is_banned boolean NOT NULL DEFAULT false); CREATE TABLE unrelated_fixture(id integer PRIMARY KEY, label text); INSERT INTO unrelated_fixture VALUES(1,'intact');");
 for(const x of [u,v,ban,rollbackUser])await db.query('INSERT INTO users(id,wallet,is_banned) VALUES($1,$2,$3)',[x.userId,x.wallet,x===ban]);
 await db.exec(migration);assert.deepEqual((await db.query('SELECT label FROM unrelated_fixture')).rows,[{label:'intact'}]);
 const adapter={read:fn=>db.transaction(tx=>fn(async(q,p=[])=> (await tx.query(q,p)).rows)),write:fn=>db.transaction(tx=>fn(async(q,p=[])=> (await tx.query(q,p)).rows))};
 let clock=Date.UTC(2026,11,24,10),enabled=false,priceAge=0;
 const service=createGameService(adapter,{now:async()=>clock,paidEnabled:()=>enabled,quoteProvider:async()=>({usdCents:1000,observedAt:clock-priceAge,priceUsd:'0.03',amountAtomic:'333333334',decimals:6,mint:identity().wallet,recipient:identity().wallet}),verifyProvider:async(signature,intent)=>signature.startsWith('3')?null:{signature,amountAtomic:String(intent.amount_atomic),blockTime:Math.floor(clock/1000)}});
 let s=await service.state(u);assert.equal(s.freeSummons,1);assert.equal(s.revision,0);assert.equal(s.active,null);await assertCode(service.state({...u,wallet:v.wallet}),'unauthorized');await assertCode(service.state(ban),'unauthorized');await assertCode(service.quote(u,{intentId:randomUUID(),revision:0,selection:select}),'paid_disabled');
 const first=op(0,{type:'summon',selection:select});
 const replies=await Promise.all([service.mutate(u,first),service.mutate(u,first)]);
 assert.ok(replies.some(x=>x.replayed));s=await service.state(u);assert.equal(s.collection.length,1);assert.equal(s.revision,1);
 await assertCode(service.mutate(u,{...first,action:{type:'sync'}}),'operation_conflict');
 await assertCode(service.mutate(u,op(0,{type:'summon',selection:select})),'changed');
 const firstId=s.active.id;
 const run=async(action)=>{s=await service.mutate(u,op(s.revision,action));return s;};
 await run({type:'name',mode:'custom',name:'Никсара'});await assertCode(service.mutate(u,op(s.revision,{type:'summon',selection:select})),'summon_locked');
 let vs=await service.mutate(v,op(0,{type:'summon',selection:select}));vs=await service.mutate(v,op(vs.revision,{type:'name',mode:'canonical'}));await assertCode(service.mutate(v,op(vs.revision,{type:'select',companionId:firstId})),'not_found');
 const foreignMail=s.active.progress.mail[0].id;await assertCode(service.mutate(v,op(vs.revision,{type:'readMail',mailId:foreignMail})),'not_found');
 await assert.rejects(db.query('UPDATE tanjo_pet_players SET active_companion_id=$1 WHERE user_id=$2',[firstId,v.userId]));
 await run({type:'startQuest',quest:'whisperwood',approach:0});await assertCode(service.mutate(u,op(s.revision,{type:'finishQuest'})),'not_ready');clock+=45000;await run({type:'finishQuest'});assert.equal(s.active.progress.totalCompleted,1);assert.ok(s.active.progress.xp>0);assert.ok(s.active.progress.mail.some(m=>m.type==='quest'));assert.ok(!JSON.stringify(s).includes('"trust"')&&!JSON.stringify(s).includes('maxTrust')&&!JSON.stringify(s).includes('"dev"'));
 const m=s.active.progress.mail.find(m=>m.type==='quest');const claimOp=op(s.revision,{type:'claimMail',mailId:m.id});s=await service.mutate(u,claimOp);assert.equal(s.active.progress.mail.find(x=>x.id===m.id).claimed,true);assert.ok((await service.mutate(u,claimOp)).replayed);await assertCode(service.mutate(u,op(s.revision,{type:'claimMail',mailId:m.id})),'claimed');
 const details=(await db.query('SELECT event FROM tanjo_pet_operations WHERE user_id=$1 AND action_type=$2',[u.userId,'finishQuest'])).rows[0].event;assert.equal(details.kind,'quest_completed');assert.equal(details.quest,'whisperwood');
 const stored=(await db.query('SELECT progress FROM tanjo_pet_companions WHERE id=$1',[firstId])).rows[0].progress;stored.xp=thresholds[99]-1;stored.evolution=3;stored.trust=100;stored.energy=10;await db.query('UPDATE tanjo_pet_companions SET progress=$1::jsonb WHERE id=$2',[JSON.stringify(stored),firstId]);clock+=86400000;s=await service.state(u);assert.equal(s.active.progress.level,99);await run({type:'startQuest',quest:'whisperwood',approach:0});clock+=45000;await run({type:'finishQuest'});assert.equal(s.active.progress.level,100);assert.equal(s.freeSummons,1);assert.equal(s.collection[0].level100,true);await run({type:'sync'});assert.equal(s.freeSummons,1);assert.equal((await db.query('SELECT count(*)::int AS n FROM tanjo_pet_summon_credits WHERE user_id=$1',[u.userId])).rows[0].n,1);
 const race=await Promise.allSettled([service.mutate(u,op(s.revision,{type:'summon',selection:select})),service.mutate(u,op(s.revision,{type:'summon',selection:select}))]);assert.equal(race.filter(x=>x.status==='fulfilled').length,1);s=await service.state(u);assert.equal(s.collection.length,2);assert.equal(s.freeSummons,0);assert.ok(s.collection.find(x=>x.id===firstId&&x.level===100));await run({type:'name',mode:'canonical'});await run({type:'select',companionId:firstId});assert.equal(s.active.progress.level,100);
 const failing={read:adapter.read,write:fn=>db.transaction(tx=>fn(async(q,p=[])=>{if(q.includes('INSERT INTO tanjo_pet_operations'))throw new Error('synthetic rollback');return(await tx.query(q,p)).rows;}))};
 const broken=createGameService(failing,{now:async()=>clock});await assert.rejects(broken.mutate(rollbackUser,op(0,{type:'summon',selection:select})));assert.equal((await service.state(rollbackUser)).collection.length,0);
 enabled=true;priceAge=25000;await assertCode(service.quote(v,{intentId:randomUUID(),revision:vs.revision,selection:select}),'price_unavailable');priceAge=0;
 const iid=randomUUID(),req={intentId:iid,revision:vs.revision,selection:select};const quote=await service.quote(v,req);assert.equal(quote.usdCents,1000);assert.equal(quote.amountAtomic,'333333334');assert.equal(quote.expiresAt-quote.issuedAt,120000);assert.deepEqual(await service.quote(v,req),quote);await assertCode(service.quote(v,{...req,selection:{...select,sign:'brave'}}),'operation_conflict');
 await assertCode(service.verifyPayment(u,{intentId:iid,signature:'1'.repeat(88)}),'not_found');await assertCode(service.verifyPayment(v,{intentId:iid,signature:'3'.repeat(88)}),'payment_unverified');
 const sig='1'.repeat(88);vs=await service.verifyPayment(v,{intentId:iid,signature:sig});assert.equal(vs.paidCredits.length,1);const rev=vs.revision;assert.equal((await service.verifyPayment(v,{intentId:iid,signature:sig})).revision,rev);await assertCode(service.verifyPayment(v,{intentId:iid,signature:'2'.repeat(88)}),'operation_conflict');vs=await service.mutate(v,op(vs.revision,{type:'redeemPaid',intentId:iid}));assert.equal(vs.collection.length,2);assert.equal(vs.paidCredits.length,0);await assertCode(service.mutate(v,op(vs.revision,{type:'redeemPaid',intentId:iid})),'not_found');
 }finally{await db.close();}
});
test('all twelve production locale labels and client source contain no local save, RNG, dev mode or backend imports',async()=>{
 assert.equal(Object.keys(productionText).length,12);const first=Object.keys(productionText.en);for(const l of Object.keys(productionText)){assert.deepEqual(Object.keys(productionText[l]),first);assert.ok(Object.values(productionText[l]).every(x=>x.trim()));}
 const folder=new URL('../src/features/tanjo-pets/client/',import.meta.url);for(const n of await fs.readdir(folder)){if(!n.endsWith('.js'))continue;const s=await fs.readFile(new URL(n,folder),'utf8');assert.ok(!/localStorage|tanjo-pets-save|devAdvance|developmentMode|from ['"]\.\/progression|from ['"]\.\/growth\.js|crypto\.getRandomValues/.test(s),n);}
});
