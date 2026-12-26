import { PublicKey } from '@solana/web3.js';
import { strictPairQuote, verifyIntentTransaction } from '../../../core/lib/tnjIntentPayment.mjs';
import { GameError } from './protocol.mjs';
const address=x=>{try{return typeof x==='string'&&x===new PublicKey(x).toBase58()?x:null;}catch{return null;}};
function config(){
 const mint=address(process.env.TNJ_TOKEN_MINT_ADDRESS),recipient=address(process.env.TREASURY_WALLET_ADDRESS),pair=address(process.env.TANJO_PETS_TNJ_PAIR_ADDRESS),quoteMint=address(process.env.TANJO_PETS_TNJ_QUOTE_MINT);
 const raw=process.env.TNJ_DECIMALS;if(!raw||!/^\d{1,2}$/.test(raw))return null;
 const decimals=Number(raw);
 if(!mint||!recipient||!pair||!quoteMint||decimals>12||!process.env.SOLANA_RPC_PRIVATE)return null;
 return {mint,recipient,pair,quoteMint,decimals};
}
export function paidEnabled(){return process.env.TANJO_PETS_PAID_SUMMON_ENABLED==='reviewed-v1'&&!!config();}
export async function quoteProvider(){
 if(!paidEnabled())throw new GameError('paid_disabled',403);
 const c=config();
 try{
  const res=await fetch('https://api.dexscreener.com/latest/dex/pairs/solana/'+c.pair,{cache:'no-store',signal:AbortSignal.timeout(6000)});
  const observedAt=Date.now(),age=Number(res.headers.get('age')??'0');
  if(!res.ok||!Number.isFinite(age)||age<0||age>20)return null;
  const size=Number(res.headers.get('content-length')||0);if(size>128*1024)return null;
  const text=await res.text();if(text.length>128*1024)return null;
  const o=JSON.parse(text),pair=(Array.isArray(o.pairs)?o.pairs:[]).find(x=>x?.pairAddress===c.pair&&x?.chainId==='solana');
  return strictPairQuote(pair,c,observedAt,Date.now());
 }catch{return null;}
}
export async function verifyProvider(signature,intent){
 if(!paidEnabled())throw new GameError('paid_disabled',403);
 const {loadTnjParsedTransaction,findExistingSignatureUse}=await import('../../../core/lib/tnjPayment.ts');
 if(await findExistingSignatureUse(signature))throw new GameError('signature_used',409);
 const tx=await loadTnjParsedTransaction(signature,'finalized');
 if(!tx)throw new GameError('payment_pending',409);
 const result=verifyIntentTransaction(tx,signature,intent);
 if(!result)throw new GameError('payment_unverified',409);
 return result;
}
