import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Keypair,PublicKey} from '@solana/web3.js';
import {TOKEN_2022_PROGRAM_ID,getAssociatedTokenAddressSync} from '@solana/spl-token';
import {boostConfig,boostPaymentEnabled,boostMemo,quoteBoost,verifyBoostProof,BOOST_QUOTE_TTL_MS} from '../src/features/beyond-the-veil/server/boost-payments.mjs';
import {atomicTnjAmount,strictPairQuote,hasReservedPetsMemo,verifyIntentTransaction} from '../src/core/lib/tnjIntentPayment.mjs';
const key=()=>Keypair.generate().publicKey.toBase58();
const config={mint:key(),recipient:key(),pair:key(),quoteMint:key(),decimals:6},payer=key(),now=()=>1760000000000;
const id='44444444-4444-4444-8444-444444444444',signature='5'.repeat(88),priceUsd='0.03';
const pair={chainId:'solana',pairAddress:config.pair,baseToken:{address:config.mint},quoteToken:{address:config.quoteMint},liquidity:{usd:10000},txns:{m5:{buys:1,sells:0}},priceUsd};
const fake=(p=pair,headers={})=>async()=>new Response(JSON.stringify({pairs:[p]}),{headers});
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
 assert.equal(strictPairQuote(pair,config,now(),now(),150).amountAtomic,'50000000');
});
test('strict live pinned pool and quote age',async()=>{
 assert.equal((await quoteBoost('half',{config,now,fetcher:fake()})).amountAtomic,'50000000');
 assert.equal((await quoteBoost('instant',{config,now,fetcher:fake()})).amountAtomic,'100000000');
 await rejects(()=>quoteBoost('refund',{config,now,fetcher:fake()}),'invalid_boost');
 await rejects(()=>quoteBoost('half',{config:null,now}),'payment_disabled');
 for(const p of [{...pair,pairAddress:key()},{...pair,chainId:'ethereum'},{...pair,baseToken:{address:key()}},{...pair,quoteToken:{address:key()}},{...pair,txns:{m5:{buys:0,sells:0}}},{...pair,liquidity:{usd:4999}},{...pair,priceUsd:'0'}])assert.equal(await quoteBoost('half',{config,now,fetcher:fake(p)}),null);
 assert.equal(await quoteBoost('half',{config,now,fetcher:fake(pair,{age:'21'})}),null);
});
test('configured gate is explicit; legacy paid feature cannot enable BTV',()=>{
 const env={TNJ_TOKEN_MINT_ADDRESS:config.mint,TREASURY_WALLET_ADDRESS:config.recipient,BTV_TNJ_PAIR_ADDRESS:config.pair,BTV_TNJ_QUOTE_MINT:config.quoteMint,TNJ_DECIMALS:'6',SOLANA_RPC_PRIVATE:'configured',TANJO_PETS_PAID_SUMMON_ENABLED:'reviewed-v1'};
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
