import {PublicKey} from '@solana/web3.js';
import {BTV_BOOST_MEMO_PREFIX,verifyBoostTransaction} from '../../../core/lib/tnjIntentPayment.mjs';
import {fail} from './account-service.mjs';

export const BOOST_USD_CENTS=Object.freeze({half:150,instant:300});
export const BOOST_QUOTE_TTL_MS=120000;
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const validSignature=/^[1-9A-HJ-NP-Za-km-z]{64,88}$/;
const address=x=>{try{return typeof x==='string'&&x===new PublicKey(x).toBase58()?x:null;}catch{return null;}};
export function boostMemo(intentId){if(typeof intentId!=='string'||!uuid.test(intentId))throw fail('invalid_intent',400);return BTV_BOOST_MEMO_PREFIX+intentId;}
export function boostConfig(env=process.env){
 const mint=address(env.TNJ_TOKEN_MINT_ADDRESS),recipient=address(env.TREASURY_WALLET_ADDRESS);

 const raw=env.TNJ_DECIMALS;
 if(!raw||!/^\d{1,2}$/.test(raw)||!mint||!recipient||!env.SOLANA_RPC_PRIVATE)return null;
 const decimals=Number(raw);
 if(decimals>12)return null;
 return {mint,recipient,decimals};
}
export function boostPaymentEnabled(env=process.env){return env.BTV_BOOST_PAYMENTS_ENABLED==='reviewed-v1'&&!!boostConfig(env);}
export async function quoteBoost(action,{quoteProvider,now=Date.now,config=boostPaymentEnabled()?boostConfig():null}={}){
 const usdCents=Object.hasOwn(BOOST_USD_CENTS,action)?BOOST_USD_CENTS[action]:null;
 if(!usdCents)throw fail('invalid_boost',400);
 if(!config)throw fail('payment_disabled',403);
 try{
  if(!address(config.mint)||!address(config.recipient)||!Number.isInteger(config.decimals)||config.decimals<0||config.decimals>12)return null;
  if(!quoteProvider){const {quoteUsdCentsInTnj}=await import('../../../core/lib/tnjPricing.ts');quoteProvider=quoteUsdCentsInTnj;}
  const quote=await quoteProvider(usdCents),current=now();
  if(!quote||quote.usdCents!==usdCents||!Number.isFinite(quote.priceUsd)||quote.priceUsd<=0||!Number.isSafeInteger(quote.quotedAt)||quote.quotedAt>current+2000||current-quote.quotedAt>20000||!Number.isSafeInteger(quote.tnjAmount)||quote.tnjAmount<=0||quote.tnjAmount!==Math.ceil(usdCents/100/quote.priceUsd))return null;
  const amount=BigInt(quote.tnjAmount)*10n**BigInt(config.decimals);
  if(amount>18446744073709551615n)return null;
  return {usdCents,mint:config.mint,recipient:config.recipient,decimals:config.decimals,amountAtomic:String(amount),priceUsd:String(quote.priceUsd),observedAt:quote.quotedAt};
 }catch{return null;}
}
export async function verifyBoostProof(signature,intent,{now=Date.now,loadTransaction,findSignature,config=boostConfig()}={}){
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
 const current=now(),proof=verifyBoostTransaction(tx,signature,intent,current);
 if(proof)return proof;
 if(Number.isSafeInteger(tx.blockTime)&&tx.blockTime*1000>expires+1000&&tx.blockTime*1000<=current+30000){
  const late=verifyBoostTransaction(tx,signature,{...intent,expires_ms:tx.blockTime*1000},current);
  if(late)return {...late,late:true};
 }
 throw fail('payment_unverified',409);
}
