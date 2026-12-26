import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { marketAction,marketState } from '../src/features/tanjo-rpg/server/market.mjs';
import { GameError,requestHash,requestSchema } from '../src/features/tanjo-rpg/server/protocol.mjs';
const {PGlite}=await import(process.env.TANJO_PGLITE_MODULE?pathToFileURL(process.env.TANJO_PGLITE_MODULE).href:'@electric-sql/pglite');
const migration=(await Promise.all(['0053_tanjo_rpg_manual.sql','0054_tanjo_rpg_mail_read_manual.sql','0055_tanjo_rpg_identities_manual.sql','0056_last_summoners_guest_provenance_manual.sql'].map(name=>readFile(new URL('../src/core/database/drizzle/'+name,import.meta.url),'utf8')))).join('\n');
const core='core:fire:0',xp='xp_core';
const initial=(shards,cores,xpCores)=>({schema:1,inventory:{shards,xpCores,cores:{fire:[cores,0,0,0]}}});
const checks=err=>e=>(assert.equal(e.code,err),true);
await test('TANJO core escrow against the actual RPG schema in volatile Postgres',async t=>{
 const db=new PGlite();
 try{
  await db.exec('CREATE TABLE users(id uuid PRIMARY KEY);');
  await db.exec(migration);
  const rows=async(sql,values=[])=> (await db.query(sql,values)).rows;
  async function player(shards=1000,qty=50,exp=4){
   const id=randomUUID();
   await rows('INSERT INTO users(id) VALUES($1::uuid)',[id]);await rows('INSERT INTO tanjo_rpg_identities(id,site_user_id,linked_at) VALUES($1::uuid,$1::uuid,now())',[id]);
   await rows('INSERT INTO tanjo_rpg_players(user_id,state) VALUES($1::uuid,$2::jsonb)',[id,JSON.stringify(initial(shards,qty,exp))]);
   return id;
  }
  const state=async id=>(await rows('SELECT state FROM tanjo_rpg_players WHERE user_id=$1::uuid',[id]))[0].state.inventory;
  const mail=id=>rows('SELECT event_key,kind,payload,claimed FROM tanjo_rpg_mail WHERE user_id=$1::uuid',[id]);
  const lot=id=>rows('SELECT item,qty,price,status,buyer_id FROM tanjo_rpg_market WHERE id=$1::uuid',[id]).then(x=>x[0]);
  async function act(id,a,{op=randomUUID(),fault=null}={}){
   return db.transaction(async tx=>{
    const q=async(sql,args=[])=>{
     const result=(await tx.query(sql,args)).rows;
     if(fault&&sql.startsWith(fault))throw new Error('simulated interrupted write');
     return result;
    };
    const [r]=await q('SELECT revision,state FROM tanjo_rpg_players WHERE user_id=$1::uuid FOR NO KEY UPDATE',[id]);
    const hash=requestHash(a),[prior]=await q('SELECT request_hash FROM tanjo_rpg_operations WHERE user_id=$1::uuid AND operation_id=$2::uuid',[id,op]);
    if(prior){
     if(prior.request_hash!==hash)throw new GameError('operation_conflict',409);
     return {replayed:true};
    }
    requestSchema.parse({revision:Number(r.revision),operationId:op,action:a});
    const event=await marketAction(q,id,r.state,a,Date.now());
    await q('UPDATE tanjo_rpg_players SET state=$2::jsonb,revision=revision+1 WHERE user_id=$1::uuid',[id,JSON.stringify(r.state)]);
    await q('INSERT INTO tanjo_rpg_operations(user_id,operation_id,request_hash,revision,action_type) VALUES($1,$2,$3,$4,$5)',[id,op,hash,Number(r.revision)+1,a.type]);
    return event;
   });
  }
  const list=(id,item,qty,price,opts)=>act(id,{type:'list',item,qty,price},opts).then(x=>x.listingId??x);
  const buy=(id,listingId,opts)=>act(id,{type:'buy',listingId},opts);
  const cancel=(id,listingId,opts)=>act(id,{type:'cancel',listingId},opts);
  await t.test('listing escrows units once; buying delivers only units and mails full lot price once',async()=>{
   const s=await player(3,9),b=await player(100,0),op=randomUUID();
   const id=await list(s,core,3,37,{op});
   assert.equal((await state(s)).cores.fire[0],6);
   assert.deepEqual(await list(s,core,3,37,{op}),{replayed:true});
   await assert.rejects(list(s,core,2,37,{op}),checks('operation_conflict'));
   const list1=(await marketState(rows,s)).find(x=>x.id===id);
   assert.deepEqual(Object.keys(list1).sort(),['id','item','qty','price','mine','createdAt'].sort());assert.equal(list1.mine,true);assert.ok(list1.createdAt>0);
   assert.equal((await marketState(rows,b)).find(x=>x.id===id).mine,false);
   const op2=randomUUID();await buy(b,id,{op:op2});
   assert.deepEqual(await buy(b,id,{op:op2}),{replayed:true});await assert.rejects(buy(b,id),checks('listing_unavailable'));
   assert.equal((await state(b)).shards,63);assert.equal((await state(b)).cores.fire[0],3);assert.equal((await state(s)).shards,3);
   assert.equal((await lot(id)).status,'sold');assert.deepEqual(await mail(s),[{event_key:'sale:'+id,kind:'market_sale',payload:{item:core,qty:3,shards:37},claimed:false}]);
   assert.equal((await marketState(rows,b)).some(x=>x.id===id),false);
  });
  await t.test('XP core escrow cancellation returns full stack to owner once, never to someone else',async()=>{
   const s=await player(),b=await player();const id=await list(s,xp,4,120);
   await assert.rejects(cancel(b,id),checks('not_found'));await assert.rejects(buy(s,id),checks('self_trade'));
   const op=randomUUID();await cancel(s,id,{op});assert.deepEqual(await cancel(s,id,{op}),{replayed:true});
   await assert.rejects(cancel(s,id),checks('listing_unavailable'));await assert.rejects(buy(b,id),checks('listing_unavailable'));
   assert.equal((await state(s)).xpCores,4);assert.equal((await lot(id)).status,'cancelled');assert.deepEqual(await mail(s),[]);
  });
  await t.test('two buyers contending for the same listing produce one transfer',async()=>{
   const s=await player(0,4),b=await player(45,0),c=await player(45,0);const id=await list(s,core,4,25);
   const outcomes=await Promise.allSettled([buy(b,id),buy(c,id)]);
   assert.deepEqual(outcomes.map(x=>x.status).sort(),['fulfilled','rejected']);assert.equal(outcomes.find(x=>x.status==='rejected').reason.code,'listing_unavailable');
   const a=await state(b),z=await state(c);assert.equal(a.shards+z.shards,65);assert.equal(a.cores.fire[0]+z.cores.fire[0],4);assert.equal((await mail(s)).length,1);
  });
  await t.test('cancellation racing a sale never both refunds and delivers',async()=>{
   const s=await player(0,3),b=await player(30,0);const id=await list(s,core,3,25);
   const outcomes=await Promise.allSettled([cancel(s,id),buy(b,id)]);
   assert.deepEqual(outcomes.map(x=>x.status).sort(),['fulfilled','rejected']);
   const [a,z,m,l]=await Promise.all([state(s),state(b),mail(s),lot(id)]);assert.equal(a.cores.fire[0]+z.cores.fire[0],3);assert.equal(z.shards+(m[0]?.payload.shards??0),30);assert.equal(m.length,l.status==='sold'?1:0);
  });
  await t.test('failed receipt insert rolls back sale, debit and transfer; same operation can retry',async()=>{
   const s=await player(0,1),b=await player(39,0);const id=await list(s,core,1,39),op=randomUUID();
   await assert.rejects(buy(b,id,{op,fault:'INSERT INTO tanjo_rpg_mail'}),/simulated interrupted write/);
   assert.equal((await lot(id)).status,'open');assert.equal((await state(b)).shards,39);assert.equal((await state(b)).cores.fire[0],0);assert.deepEqual(await mail(s),[]);
   await buy(b,id,{op});assert.equal((await state(b)).shards,0);assert.equal((await mail(s)).length,1);
  });
  await t.test('quantity, balance, per-slot capacity and price bounds fail without consuming escrow',async()=>{
   const s=await player(0,1),poor=await player(8,0),full=await player(9,1000000);
   await assert.rejects(list(s,core,2,9),checks('insufficient_items'));
   for(const a of [{type:'list',item:core,qty:1,price:0},{type:'list',item:'tnj',qty:1,price:1},{type:'list',item:core,qty:101,price:1},{type:'list',item:core,qty:1,price:1000001},{type:'list',item:core,qty:1.1,price:1}]){
    await assert.rejects(act(s,a));await assert.rejects(marketAction(rows,s,initial(0,1,0),a,Date.now()),checks('invalid_request'));
   }
   const id=await list(s,core,1,9);
   await assert.rejects(buy(poor,id),checks('insufficient_shards'));await assert.rejects(buy(full,id),checks('inventory_full'));
   assert.equal((await state(full)).shards,9);assert.equal((await lot(id)).status,'open');assert.equal((await mail(s)).length,0);
  });
  await t.test('open lot limit serializes the twentieth slot and a cancellation frees a slot',async()=>{
   const s=await player(0,100);
   let id;for(let i=0;i<19;i++)id=await list(s,core,1,1);
   const attempts=await Promise.allSettled([list(s,core,1,1),list(s,core,1,2)]);assert.deepEqual(attempts.map(x=>x.status).sort(),['fulfilled','rejected']);assert.equal(attempts.find(x=>x.status==='rejected').reason.code,'market_full');
   assert.equal((await state(s)).cores.fire[0],80);await cancel(s,id);await list(s,core,1,1000000);assert.equal((await state(s)).cores.fire[0],80);
  });
  await t.test('public view stays bounded and seller can find their own listings even when later lots fill it',async()=>{
   const s=await player(),id=await list(s,xp,1,1),others=[];
   for(let i=0;i<6;i++)others.push(await player(0,0));
   const fixture=await db.transaction(async tx=>{for(const user of others)await tx.query("INSERT INTO tanjo_rpg_market(id,seller_id,item,qty,price,created_at) SELECT gen_random_uuid(),$1,'xp_core',1,1,clock_timestamp()+interval '1 day' FROM generate_series(1,20)",[user]);return true;});assert.ok(fixture);
   const board=await marketState(rows,s);assert.equal(board.length,100);assert.equal(board[0].id,id);assert.equal(board[0].mine,true);assert.equal(board.some(row=>'seller_id' in row||'wallet' in row||'buyer_id' in row),false);
  });
 }finally{await db.close();}
});


await test('real RPG service: summon and earn assets, escrow one lot for two buyers, claim one seller mail',async()=>{
 const {createRpgService}=await import('../src/features/tanjo-rpg/server/game-service.mjs');
 const db=new PGlite();
 try{
  await db.exec('CREATE TABLE users(id uuid PRIMARY KEY,wallet varchar(44) NOT NULL UNIQUE,is_banned boolean NOT NULL DEFAULT false)');
  await db.exec(migration);
  const tx=f=>db.transaction(c=>f(async(sql,args=[])=>(await c.query(sql,args)).rows));
  const service=createRpgService({write:tx,read:tx},{random:()=>0.377});
  async function play(name){
   const person={userId:randomUUID(),wallet:randomUUID()};
   person.kind='wallet';person.siteUserId=person.userId;await db.query('INSERT INTO users(id,wallet) VALUES ($1,$2)',[person.userId,person.wallet]);await db.query('INSERT INTO tanjo_rpg_identities(id,site_user_id,linked_at) VALUES($1,$1,now())',[person.userId]);
   const act=async(action,opts={})=>service.mutate(person,{revision:opts.revision??(await service.state(person)).revision,operationId:opts.operationId??randomUUID(),action});
   await act({type:'intro',choice:'accept'});
   const ritual=await act({type:'summon',elements:['earth','water','air'],energies:['vitality','fury','focus']});
   const named=await act({type:'name',companionId:ritual.pendingName,name});
   const welcome=named.mail.find(m=>m.kind==='welcome');assert.ok(welcome&&!welcome.read&&!welcome.claimed);
   const opened=await act({type:'readMail',id:welcome.id});const first=opened.mail.find(m=>m.id===welcome.id);assert.equal(first.read,true);assert.equal(first.claimed,false);
   await assert.rejects(act({type:'claimMail',id:welcome.id}),checks('no_reward'));
   await act({type:'care',station:'hearth'});const quest=await act({type:'quest',id:'dailyCare'});
   const letter=quest.mail.find(x=>x.kind==='quest_reward');assert.ok(letter&&!letter.claimed&&!letter.read);
   const earned=await act({type:'claimMail',id:letter.id});
   assert.equal(earned.inventory.shards,letter.payload.shards);assert.equal(earned.mail.find(m=>m.id===letter.id).claimed,true);assert.equal(earned.mail.find(m=>m.id===letter.id).read,false);
   return {person,act,shards:earned.inventory.shards,core:letter.payload.core};
  }
  const seller=await play('Amber'),b=await play('Brine'),c=await play('Opal');
  const {element,tier}=seller.core,item='core:'+element+':'+tier,price=7;
  const before=await service.state(seller.person),req={operationId:randomUUID(),revision:before.revision,action:{type:'list',item,qty:1,price}};
  const listed=await service.mutate(seller.person,req),listing=listed.market.find(x=>x.mine);assert.ok(listing);
  assert.deepEqual((await service.mutate(seller.person,req)).inventory,listed.inventory);
  await assert.rejects(service.mutate(seller.person,{...req,action:{...req.action,price:price+1}}),checks('operation_conflict'));
  assert.equal(listed.inventory.cores[element][tier],before.inventory.cores[element][tier]-1);
  const contenders=[b,c],buyers=await Promise.all(contenders.map(p=>service.state(p.person)));
  for(const response of buyers){assert.equal(response.market.find(x=>x.id===listing.id).mine,false);assert.equal(JSON.stringify(response).includes(seller.person.wallet),false);assert.equal(JSON.stringify(response).includes(seller.person.userId),false);}
  const requests=buyers.map(x=>({operationId:randomUUID(),revision:x.revision,action:{type:'buy',listingId:listing.id}}));
  const outcomes=await Promise.allSettled(contenders.map((p,i)=>service.mutate(p.person,requests[i])));
  assert.deepEqual(outcomes.map(x=>x.status).sort(),['fulfilled','rejected']);
  const won=outcomes.findIndex(x=>x.status==='fulfilled'),lost=1-won;
  assert.equal(outcomes[lost].reason.code,'listing_unavailable');const winner=contenders[won],loser=contenders[lost];
  const winAgain=await service.mutate(winner.person,requests[won]);assert.equal(winAgain.replayed,true);
  assert.equal(winAgain.inventory.shards,winner.shards-price);assert.equal(winAgain.inventory.cores[element][tier],buyers[won].inventory.cores[element][tier]+1);
  assert.equal((await service.state(loser.person)).inventory.shards,loser.shards);
  let s=await service.state(seller.person);const sales=s.mail.filter(x=>x.kind==='market_sale');assert.equal(sales.length,1);
  const receipt=sales[0];assert.equal(receipt.claimed,false);assert.equal(receipt.read,false);assert.equal(s.inventory.shards,seller.shards);
  assert.deepEqual(receipt.payload,{shards:price,qty:1,item});
  assert.equal((await service.state(winner.person)).mail.some(x=>x.id===receipt.id),false);
  await assert.rejects(winner.act({type:'claimMail',id:receipt.id}),checks('not_found'));
  await assert.rejects(winner.act({type:'readMail',id:receipt.id}),checks('not_found'));
  const readReq={operationId:randomUUID(),revision:s.revision,action:{type:'readMail',id:receipt.id}};
  const readResults=await Promise.all([service.mutate(seller.person,readReq),service.mutate(seller.person,readReq)]);
  assert.deepEqual(readResults.map(r=>r.replayed).sort(),[false,true]);
  assert.equal(readResults[0].revision,listed.revision+1);
  assert.equal(readResults[0].inventory.shards,seller.shards);assert.equal(readResults[0].mail.find(m=>m.id===receipt.id).claimed,false);assert.equal(readResults[0].mail.find(m=>m.id===receipt.id).read,true);
  await assert.rejects(service.state({userId:seller.person.userId,wallet:winner.person.wallet}),checks('unauthorized'));
  const badCap=async value=>db.query("UPDATE tanjo_rpg_players SET state=jsonb_set(state,'{inventory,shards}',to_jsonb($2::integer)) WHERE user_id=$1::uuid",[seller.person.userId,value]);
  await badCap(1000000000);await assert.rejects(seller.act({type:'claimMail',id:receipt.id}),checks('inventory_full'));
  s=await service.state(seller.person);assert.equal(s.mail.find(x=>x.id===receipt.id).claimed,false);assert.equal(s.revision,listed.revision+1);
  await badCap(seller.shards);
  const claim={revision:s.revision,operationId:randomUUID(),action:{type:'claimMail',id:receipt.id}};
  const duplicates=await Promise.all([service.mutate(seller.person,claim),service.mutate(seller.person,claim)]);
  assert.deepEqual(duplicates.map(x=>x.replayed).sort(),[false,true]);assert.deepEqual(duplicates.map(x=>x.inventory.shards),[seller.shards+price,seller.shards+price]);
  const after=await service.state(seller.person);assert.equal(after.mail.find(x=>x.id===receipt.id).claimed,true);assert.equal(after.mail.find(x=>x.id===receipt.id).read,true);assert.equal(after.stats.marketSales,1);
  await assert.rejects(seller.act({type:'claimMail',id:receipt.id}),checks('claimed'));
  const totals=await Promise.all([seller,b,c].map(p=>service.state(p.person)));
  assert.equal(totals.reduce((sum,r)=>sum+r.inventory.shards,0),seller.shards+b.shards+c.shards);
 }finally{await db.close();}
});
