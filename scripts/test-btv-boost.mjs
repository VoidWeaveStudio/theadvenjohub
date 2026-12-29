import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Keypair,PublicKey} from '@solana/web3.js';
import {TOKEN_2022_PROGRAM_ID,getAssociatedTokenAddressSync} from '@solana/spl-token';
import {boostConfig,boostPaymentEnabled,boostMemo,quoteBoost,verifyBoostProof,BOOST_QUOTE_TTL_MS} from '../src/features/beyond-the-veil/server/boost-payments.mjs';
import {atomicTnjAmount,strictPairQuote,hasReservedPetsMemo,verifyIntentTransaction} from '../src/core/lib/tnjIntentPayment.mjs';
const key=()=>Keypair.generate().publicKey.toBase58();
const config={mint:key(),recipient:key(),decimals:6},strictConfig={...config,pair:key(),quoteMint:key()},payer=key(),now=()=>1760000000000;
const id='44444444-4444-4444-8444-444444444444',signature='5'.repeat(88),priceUsd='0.03';
const pair={chainId:'solana',pairAddress:strictConfig.pair,baseToken:{address:config.mint},quoteToken:{address:strictConfig.quoteMint},liquidity:{usd:10000},txns:{m5:{buys:1,sells:0}},priceUsd};
const fake=(price=0.03,overrides={})=>async usdCents=>({priceUsd:price,usdCents,tnjAmount:Math.ceil(usdCents/100/price),quotedAt:now(),...overrides});
const base={id,action:'half',usd_cents:150,payer,mint:config.mint,recipient:config.recipient,decimals:6,amount_atomic:'50000000',issued_ms:now(),expires_ms:now()+BOOST_QUOTE_TTL_MS,memo:boostMemo(id)};
const source=getAssociatedTokenAddressSync(new PublicKey(config.mint),new PublicKey(payer),false,TOKEN_2022_PROGRAM_ID).toBase58();
const dest=getAssociatedTokenAddressSync(new PublicKey(config.mint),new PublicKey(config.recipient),true,TOKEN_2022_PROGRAM_ID).toBase58();
const b=(accountIndex,owner,amount)=>({accountIndex,owner,mint:config.mint,uiTokenAmount:{amount:String(amount),decimals:6}});
const makeTx=()=>({blockTime:now()/1000,transaction:{signatures:[signature],message:{accountKeys:[{pubkey:payer,signer:true},{pubkey:source},{pubkey:dest}],instructions:[{programId:TOKEN_2022_PROGRAM_ID.toBase58(),parsed:{type:'transferChecked',info:{source,destination:dest,authority:payer,mint:config.mint,tokenAmount:{amount:'50000000',decimals:6}}}},{programId:'MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr',parsed:base.memo}]}},meta:{err:null,preTokenBalances:[b(1,payer,100000000),b(2,config.recipient,0)],postTokenBalances:[b(1,payer,50000000),b(2,config.recipient,50000000)],innerInstructions:[]}});
const proofOpts=(tx=makeTx(),used=null)=>({config,now,findSignature:async()=>used,loadTransaction:async(sig,commitment)=>{assert.equal(sig,signature);assert.equal(commitment,'finalized');return tx;}});
const rejects=(fn,code)=>assert.rejects(fn,{code});

test('strict exact price conversion, no tolerance or float rounding',()=>{
 assert.equal(atomicTnjAmount(150,'0.07',6),'21428572');
 assert.equal(atomicTnjAmount(300,'0.07',6),'42857143');
 assert.equal(atomicTnjAmount(1000,'0.03',6),'333333334');
 assert.equal(atomicTnjAmount(100,'0.03',6),null);
 assert.equal(atomicTnjAmount(150,'0',6),null);
 assert.equal(strictPairQuote(pair,strictConfig,now(),now(),150).amountAtomic,'50000000');
});
test('BTV uses existing store quote amount exactly, validates freshness and fails closed',async()=>{
 assert.equal((await quoteBoost('half',{config,now,quoteProvider:fake()})).amountAtomic,'50000000');
 assert.equal((await quoteBoost('instant',{config,now,quoteProvider:fake()})).amountAtomic,'100000000');
 assert.equal((await quoteBoost('half',{config,now,quoteProvider:fake(0.07)})).amountAtomic,'22000000');
 assert.equal((await quoteBoost('instant',{config,now,quoteProvider:fake(0.07)})).amountAtomic,'43000000');
 await rejects(()=>quoteBoost('refund',{config,now,quoteProvider:fake()}),'invalid_boost');
 await rejects(()=>quoteBoost('half',{config:null,now}),'payment_disabled');
 for(const override of [{quotedAt:now()-20001},{quotedAt:now()+2001},{usdCents:300},{tnjAmount:49},{priceUsd:0},{priceUsd:Infinity},{tnjAmount:1.5}])assert.equal(await quoteBoost('half',{config,now,quoteProvider:fake(0.03,override)}),null);
 assert.equal(await quoteBoost('half',{config,now,quoteProvider:async()=>null}),null);
 assert.equal(await quoteBoost('half',{config:{...config,recipient:'invalid'},now,quoteProvider:fake()}),null);
 assert.equal(await quoteBoost('half',{config:{...config,decimals:12},now,quoteProvider:fake(0.0000000001)}),null);
 assert.equal(strictPairQuote({...pair,liquidity:{usd:1}},strictConfig,now(),now()),null);
});
test('same shared site pricing source with low-volume pool', {skip: process.env.BTV_TEST_SHARED_PRICE!=='1'&&!process.execArgv.some(a=>a.includes('tsx'))},async()=>{
 const oldFetch=globalThis.fetch,oldMint=process.env.TNJ_TOKEN_MINT_ADDRESS,oldRedisUrl=process.env.UPSTASH_REDIS_REST_URL,oldRedisToken=process.env.UPSTASH_REDIS_REST_TOKEN,oldNodeEnv=process.env.NODE_ENV;
 try{
  process.env.NODE_ENV='production';
  process.env.TNJ_TOKEN_MINT_ADDRESS=config.mint;
  delete process.env.UPSTASH_REDIS_REST_URL;delete process.env.UPSTASH_REDIS_REST_TOKEN;
  globalThis.fetch=async url=>{
   assert.equal(String(url),'https://api.dexscreener.com/latest/dex/tokens/'+config.mint);
   return new Response(JSON.stringify({pairs:[{...pair,priceUsd:'0.07',liquidity:{usd:1},txns:{m5:{buys:0,sells:0}}}]}));
  };
  const {quoteUsdCentsInTnj}=await import('../src/core/lib/tnjPricing.ts');
  for(const [action,cents] of [['half',150],['instant',300]]){
   const shop=await quoteUsdCentsInTnj(cents),boost=await quoteBoost(action,{config});
   assert.equal(boost.amountAtomic,String(BigInt(shop.tnjAmount)*1000000n));
   assert.equal(boost.priceUsd,String(shop.priceUsd));
  }
 }finally{
  globalThis.fetch=oldFetch;
  for(const [name,old] of [['NODE_ENV',oldNodeEnv],['TNJ_TOKEN_MINT_ADDRESS',oldMint],['UPSTASH_REDIS_REST_URL',oldRedisUrl],['UPSTASH_REDIS_REST_TOKEN',oldRedisToken]]){if(old===undefined)delete process.env[name];else process.env[name]=old;}
 }
});
test('configured gate is explicit; legacy paid feature cannot enable BTV',()=>{
 const env={TNJ_TOKEN_MINT_ADDRESS:config.mint,TREASURY_WALLET_ADDRESS:config.recipient,TNJ_DECIMALS:'6',SOLANA_RPC_PRIVATE:'configured',TANJO_PETS_PAID_SUMMON_ENABLED:'reviewed-v1'};
 assert.deepEqual(boostConfig(env),config);assert.equal(boostPaymentEnabled(env),false);
 assert.equal(boostPaymentEnabled({...env,BTV_BOOST_PAYMENTS_ENABLED:'reviewed-v1'}),true);
 assert.equal(boostPaymentEnabled({...env,BTV_BOOST_PAYMENTS_ENABLED:'reviewed-v1',TNJ_DECIMALS:'13'}),false);
});
test('exact finalized transfer and purpose reservation',async()=>{
 const tx=makeTx();
 assert.deepEqual(await verifyBoostProof(signature,base,proofOpts(tx)),{signature,amountAtomic:'50000000',blockTime:now()/1000});
 assert.equal(hasReservedPetsMemo(tx),true);
 assert.equal(verifyIntentTransaction(tx,signature,base,now()),null);
 await rejects(()=>verifyBoostProof(signature,base,proofOpts(tx,{kind:'reserved'})),'signature_used');
 await rejects(()=>verifyBoostProof(signature,base,proofOpts(null)),'payment_pending');
 for(const intent of [{...base,action:'instant'},{...base,recipient:key()},{...base,memo:'TANJO-PETS:'+id},{...base,expires_ms:base.expires_ms+1}])await rejects(()=>verifyBoostProof(signature,intent,proofOpts()),'invalid_intent');
});
test('reject failed, mismatched, late, replay-shaped, underpaid and extra instruction transactions',async()=>{
 const cases=[
  tx=>{tx.meta.err={InstructionError:[0,'failed']}},
  tx=>{tx.blockTime=(base.expires_ms/1000)+2},
  tx=>{tx.blockTime=(base.issued_ms/1000)-2},
  tx=>{tx.transaction.signatures[0]='4'.repeat(88)},
  tx=>{tx.transaction.message.accountKeys[0].signer=false},
  tx=>{tx.transaction.message.instructions[0].parsed.info.authority=key()},
  tx=>{tx.transaction.message.instructions[0].parsed.info.tokenAmount.amount='49999999'},
  tx=>{tx.transaction.message.instructions[0].parsed.info.destination=key()},
  tx=>{tx.transaction.message.instructions[1].parsed='BTV-BOOST:another'},
  tx=>{tx.transaction.message.instructions.push(tx.transaction.message.instructions[1])},
  tx=>{tx.meta.postTokenBalances[1].uiTokenAmount.amount='49999999'},
  tx=>{tx.meta.innerInstructions=[{instructions:[{}]}]}
 ];
 for(const alter of cases){const tx=makeTx();alter(tx);await rejects(()=>verifyBoostProof(signature,base,proofOpts(tx)),'payment_unverified');}
});

test('a finalized exact late transfer is recorded for review, never repriced or auto-applied',async()=>{const tx=makeTx();tx.blockTime=base.expires_ms/1000+2;const result=await verifyBoostProof(signature,base,{...proofOpts(tx),now:()=>tx.blockTime*1000+10000});assert.equal(result.late,true);assert.equal(result.amountAtomic,base.amount_atomic);tx.meta.postTokenBalances[1].uiTokenAmount.amount='49999999';await rejects(()=>verifyBoostProof(signature,base,{...proofOpts(tx),now:()=>tx.blockTime*1000+10000}),'payment_unverified');});
