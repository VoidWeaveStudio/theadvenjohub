import {PublicKey} from '@solana/web3.js';
import {BTV_BOOST_MEMO_PREFIX,strictPairQuote,verifyBoostTransaction} from '../../../core/lib/tnjIntentPayment.mjs';
import {fail} from './account-service.mjs';

export const BOOST_USD_CENTS=Object.freeze({half:150,instant:300});
export const BOOST_QUOTE_TTL_MS=120000;
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const validSignature=/^[1-9A-HJ-NP-Za-km-z]{64,88}$/;
const address=x=>{try{return typeof x==='string'&&x===new PublicKey(x).toBase58()?x:null;}catch{return null;}};
export function boostMemo(intentId){if(typeof intentId!=='string'||!uuid.test(intentId))throw fail('invalid_intent',400);return BTV_BOOST_MEMO_PREFIX+intentId;}
export function boostConfig(env=process.env){
 const mint=address(env.TNJ_TOKEN_MINT_ADDRESS),recipient=address(env.TREASURY_WALLET_ADDRESS);
 const pair=address(env.BTV_TNJ_PAIR_ADDRESS??env.TANJO_PETS_TNJ_PAIR_ADDRESS),quoteMint=address(env.BTV_TNJ_QUOTE_MINT??env.TANJO_PETS_TNJ_QUOTE_MINT);
 const raw=env.TNJ_DECIMALS;
 if(!raw||!/^\d{1,2}$/.test(raw)||!mint||!recipient||!pair||!quoteMint||!env.SOLANA_RPC_PRIVATE)return null;
 const decimals=Number(raw);
 if(decimals>12)return null;
 return {mint,recipient,pair,quoteMint,decimals};
}
export function boostPaymentEnabled(env=process.env){return env.BTV_BOOST_PAYMENTS_ENABLED==='reviewed-v1'&&!!boostConfig(env);}
export async function quoteBoost(action,{fetcher=fetch,now=Date.now,config=boostPaymentEnabled()?boostConfig():null}={}){
 const usdCents=Object.hasOwn(BOOST_USD_CENTS,action)?BOOST_USD_CENTS[action]:null;
 if(!usdCents)throw fail('invalid_boost',400);
 if(!config)throw fail('payment_disabled',403);
 try{
  const res=await fetcher('https://api.dexscreener.com/latest/dex/pairs/solana/'+config.pair,{cache:'no-store',signal:AbortSignal.timeout(6000)});
  const observedAt=now(),age=Number(res.headers.get('age')??'0');
  if(!res.ok||!Number.isFinite(age)||age<0||age>20)return null;
  const size=Number(res.headers.get('content-length')||0);if(!Number.isFinite(size)||size>128*1024)return null;
  const raw=await res.text();if(raw.length>128*1024)return null;
  const data=JSON.parse(raw),pair=(Array.isArray(data.pairs)?data.pairs:[]).find(x=>x?.pairAddress===config.pair&&x?.chainId==='solana');
  return strictPairQuote(pair,config,observedAt,now(),usdCents);
 }catch{return null;}
}
export async function verifyBoostProof(signature,intent,{now=Date.now,loadTransaction,findSignature,config=boostPaymentEnabled()?boostConfig():null}={}){
 if(!config)throw fail('payment_disabled',403);
 if(typeof signature!=='string'||!validSignature.test(signature))throw fail('invalid_signature',400);
 const action=intent?.action,usdCents=Object.hasOwn(BOOST_USD_CENTS,action)?BOOST_USD_CENTS[action]:null;
 const issued=Number(intent?.issued_ms),expires=Number(intent?.expires_ms);
 if(!usdCents||Number(intent.usd_cents)!==usdCents||intent.memo!==boostMemo(intent.id)||!address(intent.payer)||intent.mint!==config.mint||intent.recipient!==config.recipient||Number(intent.decimals)!==config.decimals||!Number.isSafeInteger(issued)||!Number.isSafeInteger(expires)||expires-issued!==BOOST_QUOTE_TTL_MS)throw fail('invalid_intent',400);
 if(!loadTransaction||!findSignature){
  const mod=await import('../../../core/lib/tnjPayment.ts');
  loadTransaction??=mod.loadTnjParsedTransaction;
  findSignature??=mod.findExistingSignatureUse;
 }
 if(await findSignature(signature))throw fail('signature_used',409);
 const tx=await loadTransaction(signature,'finalized');
 if(!tx)throw fail('payment_pending',409);
 const proof=verifyBoostTransaction(tx,signature,intent,now());
 if(!proof)throw fail('payment_unverified',409);
 return proof;
}
