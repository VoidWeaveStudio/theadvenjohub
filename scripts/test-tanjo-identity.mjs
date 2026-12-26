import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID,createHash} from 'node:crypto';
import {createIdentityService,newGuestToken,hashGuestToken,assertGameOwner,guestCookieHeaders,guestCookies,guestCsrf,validateGuestCsrf,profileScope,safeEqual} from '../src/features/tanjo-rpg/server/identity.mjs';
import {createRpgService} from '../src/features/tanjo-rpg/server/game-service.mjs';
import {getBetaConfig} from '../src/features/tanjo-rpg/server/beta-access.mjs';
import {NextRequest} from 'next/server.js';
import {inspectProvenance} from './apply-last-summoners-provenance.mjs';
const {PGlite}=await import(process.env.TANJO_RPG_QA_PGLITE??'@electric-sql/pglite');
const files=['0052_tanjo_pets_manual.sql','0053_tanjo_rpg_manual.sql','0054_tanjo_rpg_mail_read_manual.sql','0055_tanjo_rpg_identities_manual.sql','0056_last_summoners_guest_provenance_manual.sql'];
const config=getBetaConfig({LAST_SUMMONERS_ENABLED:'1',LAST_SUMMONERS_BETA_PASSWORD:'qa-password',LAST_SUMMONERS_BETA_SECRET:'s'.repeat(64),NODE_ENV:'production'});
test('guest secrets are opaque, hash only, csrf bound to token and scope bound to profile',()=>{
 const a=newGuestToken(),b=newGuestToken();assert.match(a,/^[a-f0-9]{64}$/);assert.notEqual(a,b);assert.notEqual(a,hashGuestToken(a));assert.notEqual(hashGuestToken(a),createHash('sha256').update(a).digest('hex'));assert.equal(hashGuestToken('a'),null);
 const [cookie,csrfCookie]=guestCookieHeaders(a,config);assert.match(cookie,/^__Host-last-summoners-guest=.*; Path=\/; Max-Age=31536000; SameSite=Strict; Secure; HttpOnly$/);assert.match(csrfCookie,/^__Host-last-summoners-csrf=.*; Path=\/; Max-Age=31536000; SameSite=Strict; Secure$/);assert.ok(!csrfCookie.includes(a));
 const names=guestCookies(config),csrf=guestCsrf(a,config),req=(header,value=csrf)=>new NextRequest('https://theadvenjo.online/api/the-last-summoners',{method:'POST',headers:{cookie:names.csrf+'='+value,'x-last-summoners-csrf':header}});
 assert.doesNotThrow(()=>validateGuestCsrf(req(csrf),a,config));assert.throws(()=>validateGuestCsrf(req(guestCsrf(b,config)),a,config),/csrf/);assert.throws(()=>validateGuestCsrf(req(csrf,'0'.repeat(64)),a,config),/csrf/);
 const id=randomUUID(),g={kind:'guest',userId:id},w={kind:'wallet',userId:id};assert.ok(safeEqual(profileScope(g,config),profileScope(g,config)));assert.notEqual(profileScope(g,config),profileScope(w,config));assert.notEqual(profileScope(w,config),profileScope({...w,userId:randomUUID()},config));
});
test('actual 0055 migration preserves legacy RPG rows and changes only RPG ownership FK',async()=>{
 const db=new PGlite();try{
 await db.exec('CREATE TABLE users(id uuid PRIMARY KEY,wallet text NOT NULL UNIQUE,is_banned boolean NOT NULL DEFAULT false);CREATE TABLE unrelated(id integer);INSERT INTO unrelated VALUES(3)');
 for(const f of files.slice(0,3))await db.exec(await readFile(new URL('../src/core/database/drizzle/'+f,import.meta.url),'utf8'));
 const id=randomUUID();await db.query('INSERT INTO users(id,wallet) VALUES($1,$2)',[id,'existing']);await db.query('INSERT INTO tanjo_rpg_players(user_id,state,revision) VALUES($1,$2::jsonb,2)',[id,JSON.stringify({schema:1,fixture:true})]);
 await db.exec(await readFile(new URL('../src/core/database/drizzle/'+files[3],import.meta.url),'utf8'));
 assert.deepEqual((await db.query('SELECT user_id,revision,state FROM tanjo_rpg_players')).rows,[{user_id:id,revision:2,state:{schema:1,fixture:true}}]);
 assert.deepEqual((await db.query('SELECT id,site_user_id FROM tanjo_rpg_identities')).rows,[{id,site_user_id:id}]);assert.deepEqual((await db.query('SELECT * FROM unrelated')).rows,[{id:3}]);assert.deepEqual((await db.query('SELECT id,wallet,is_banned FROM users')).rows,[{id,wallet:'existing',is_banned:false}]);
 }finally{await db.close();}
});
test('separate device guests, cookie recovery, atomic wallet attachment, conflict preserved, revocation and replay',async()=>{
 const db=new PGlite();try{
 await db.exec('CREATE TABLE users(id uuid PRIMARY KEY,wallet text NOT NULL UNIQUE,is_banned boolean NOT NULL DEFAULT false)');
 for(const f of files)await db.exec(await readFile(new URL('../src/core/database/drizzle/'+f,import.meta.url),'utf8'));assert.equal((await inspectProvenance(async q=>(await db.query(q)).rows)).state,'ready');
 const tx=fn=>db.transaction(t=>fn(async(q,args=[])=>(await t.query(q,args)).rows)),adapter={read:tx,write:tx},ids=createIdentityService(adapter),rpg=createRpgService(adapter,{random:()=>.4});
 const siteA={userId:randomUUID(),wallet:'test-A'},siteB={userId:randomUUID(),wallet:'test-B'},siteC={userId:randomUUID(),wallet:'test-C'};
 for(const s of [siteA,siteB,siteC])await db.query('INSERT INTO users(id,wallet) VALUES($1,$2)',[s.userId,s.wallet]);
 const tokenA=newGuestToken(),hashA=hashGuestToken(tokenA),guestA=await ids.createGuest(hashA),tokenB=newGuestToken(),hashB=hashGuestToken(tokenB),guestB=await ids.createGuest(hashB);
 assert.notEqual(guestA.userId,guestB.userId);assert.equal((await db.query('SELECT created_as_guest FROM tanjo_rpg_identities WHERE id=$1',[guestA.userId])).rows[0].created_as_guest,true);assert.equal((await ids.findGuest(hashA,true)).userId,guestA.userId);assert.equal(await ids.findGuest(hashGuestToken(newGuestToken())),null);
 assert.equal((await db.query('SELECT token_hash FROM tanjo_rpg_guest_sessions WHERE identity_id=$1',[guestA.userId])).rows[0].token_hash,hashA);
 const act=async(i,a,op=randomUUID())=>rpg.mutate(i,{revision:(await rpg.state(i)).revision,operationId:op,action:a});
 await act(guestA,{type:'intro',choice:'accept'});const summoned=await act(guestA,{type:'summon',elements:['fire','water','earth'],energies:['vitality','fury','focus']});await act(guestA,{type:'name',companionId:summoned.pendingName,name:'Alpha'});
 const before=await rpg.state(guestA);assert.equal(before.companions[0].name,'Alpha');assert.equal((await rpg.state(guestB)).companions.length,0);
 const linked=await ids.resolveWallet(siteA,hashA);assert.equal(linked.kind,'wallet');assert.equal(linked.userId,guestA.userId);assert.equal(linked.linked,true);assert.equal((await db.query('SELECT created_as_guest FROM tanjo_rpg_identities WHERE id=$1',[linked.userId])).rows[0].created_as_guest,true);assert.equal(await ids.findGuest(hashA),null);await assert.rejects(rpg.state(guestA),/unauthorized/);
 const sameWallet=await ids.resolveWallet(siteA,null);assert.equal(sameWallet.userId,linked.userId);let after=await rpg.state(sameWallet);assert.equal(after.revision,before.revision);assert.deepEqual(after.companions,before.companions);assert.deepEqual(after.mail,before.mail);
 const replay=await ids.resolveWallet(siteA,hashA);assert.equal(replay.userId,linked.userId);assert.equal(replay.linked,false);
 const conflict=await ids.resolveWallet(siteA,hashB);assert.equal(conflict.guestConflict,true);assert.equal(conflict.userId,linked.userId);assert.equal((await ids.findGuest(hashB)).userId,guestB.userId);
 assert.equal((await rpg.state(guestB)).companions.length,0);
 const stolen=await ids.resolveWallet(siteB,hashA);assert.notEqual(stolen.userId,linked.userId);assert.equal((await db.query('SELECT created_as_guest FROM tanjo_rpg_identities WHERE id=$1',[stolen.userId])).rows[0].created_as_guest,false);assert.equal((await rpg.state(stolen)).companions.length,0);
 const hashC=hashGuestToken(newGuestToken()),hashD=hashGuestToken(newGuestToken()),guestC=await ids.createGuest(hashC),guestD=await ids.createGuest(hashD);const attempts=await Promise.all([ids.resolveWallet(siteC,hashC),ids.resolveWallet(siteC,hashD)]);assert.equal(attempts[0].userId,attempts[1].userId);assert.equal(attempts.filter(x=>x.linked).length,1);assert.equal(attempts.filter(x=>x.guestConflict).length,1);
 const remaining=await Promise.all([ids.findGuest(hashC),ids.findGuest(hashD)]);assert.equal(remaining.filter(Boolean).length,1);assert.ok([guestC.userId,guestD.userId].includes(remaining.find(Boolean).userId));
 await assert.rejects(rpg.state({...sameWallet,siteUserId:siteB.userId}),/unauthorized/);await assert.rejects(rpg.state({...sameWallet,wallet:'fake'}),/unauthorized/);await assert.rejects(rpg.state({kind:'guest',userId:guestB.userId,guestHash:hashA}),/unauthorized/);await assert.rejects(rpg.state({userId:guestB.userId,wallet:'fake'}),/unauthorized/);
 await db.query('UPDATE users SET is_banned=true WHERE id=$1',[siteA.userId]);await assert.rejects(ids.resolveWallet(siteA,null),/unauthorized/);await assert.rejects(rpg.state(sameWallet),/unauthorized/);
 await db.query("UPDATE tanjo_rpg_guest_sessions SET expires_at=clock_timestamp()-interval '1 day',created_at=clock_timestamp()-interval '2 days' WHERE token_hash=$1",[hashB]);assert.equal(await ids.findGuest(hashB),null);await assert.rejects(rpg.state(guestB),/unauthorized/);
 }finally{await db.close();}
});
