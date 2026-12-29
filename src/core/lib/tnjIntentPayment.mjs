import { PublicKey } from '@solana/web3.js';
import { TOKEN_2022_PROGRAM_ID, getAssociatedTokenAddressSync } from '@solana/spl-token';
export const PETS_MEMO_PREFIX='TANJO-PETS:';
export const BTV_BOOST_MEMO_PREFIX='BTV-BOOST:';
const MEMO='MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr';
const COMPUTE='ComputeBudget111111111111111111111111111111';
const U64=18446744073709551615n;
const address=v=>{try{return new PublicKey(v).toBase58();}catch{return null;}};
const key=v=>typeof v==='string'?v:v?.pubkey?.toString?.()??v?.toString?.();
const decimal=v=>typeof v==='string'&&/^(?:0|[1-9]\d*)(?:\.\d{1,36})?$/.test(v)&&v.length<=64?v:null;
export function atomicTnjAmount(usdCents,priceUsd,decimals){
 const s=decimal(priceUsd);
 if(!s||![150,300,1000].includes(usdCents)||!Number.isInteger(decimals)||decimals<0||decimals>12)return null;
 const [whole,fraction='']=s.split('.'),price=BigInt(whole+fraction);
 if(price<=0n)return null;
 const numerator=BigInt(usdCents)*10n**BigInt(decimals+fraction.length),denominator=100n*price;
 const amount=(numerator+denominator-1n)/denominator;
 return amount>0n&&amount<=U64?String(amount):null;
}
export function strictPairQuote(pair,config,observedAt,now=Date.now(),usdCents=1000){
 if(!pair||pair.chainId!=='solana'||pair.pairAddress!==config.pair||pair.baseToken?.address!==config.mint||pair.quoteToken?.address!==config.quoteMint||!address(config.mint)||!address(config.recipient)||!address(config.pair)||!address(config.quoteMint))return null;
 if(!Number.isSafeInteger(observedAt)||now-observedAt>20000||observedAt>now+2000||!Number.isFinite(pair.liquidity?.usd)||pair.liquidity.usd<5000)return null;
 const buys=pair.txns?.m5?.buys,sells=pair.txns?.m5?.sells;if(!Number.isSafeInteger(buys)||!Number.isSafeInteger(sells)||buys<0||sells<0||buys+sells<1)return null;
 const amount=atomicTnjAmount(usdCents,pair.priceUsd,config.decimals);
 if(!amount)return null;
 return {usdCents,mint:config.mint,recipient:config.recipient,decimals:config.decimals,amountAtomic:amount,priceUsd:pair.priceUsd,observedAt};
}
function memoValue(ix){
 if(ix?.programId?.toString?.()!==MEMO)return null;
 if(typeof ix.parsed==='string')return ix.parsed;
 if(typeof ix.parsed?.info?.memo==='string')return ix.parsed.info.memo;
 return null;
}
export function hasReservedPetsMemo(tx){
 const outer=tx?.transaction?.message?.instructions??[],inner=(tx?.meta?.innerInstructions??[]).flatMap(x=>x.instructions??[]);
 return [...outer,...inner].some(i=>memoValue(i)?.startsWith(PETS_MEMO_PREFIX)||memoValue(i)?.startsWith(BTV_BOOST_MEMO_PREFIX)||memoValue(i)?.startsWith("HUB:")||memoValue(i)?.startsWith("HUB-REFUND:"));
}
const amountOf=v=>{try{return typeof v==='string'&&/^\d{1,20}$/.test(v)?BigInt(v):null;}catch{return null;}};
export function verifyIntentTransaction(tx,signature,intent,now=Date.now()){
 return checkTransfer(tx,signature,intent,now,PETS_MEMO_PREFIX);
}
export function verifyBoostTransaction(tx,signature,intent,now=Date.now()){
 return checkTransfer(tx,signature,intent,now,BTV_BOOST_MEMO_PREFIX);
}
export function verifyCheckoutTransaction(tx,signature,order,now=Date.now()){
 const verified=checkTransfer(tx,signature,{...order,memo:"HUB:"+order.id,expires_ms:now+30000},now,"HUB:");
 if(!verified||!Number.isSafeInteger(tx.meta.fee)||tx.meta.fee<0)return null;
 return {...verified,fee:tx.meta.fee,late:verified.blockTime*1000>Number(order.expires_ms)+1000};
}
export function verifyRefundTransaction(tx,signature,row,now=Date.now()){
 return checkTransfer(tx,signature,{...row,payer:row.recipient,recipient:row.payer,memo:"HUB-REFUND:"+row.id,issued_ms:Number(row.block_time)*1000,expires_ms:now},now,"HUB-REFUND:");
}
function checkTransfer(tx,signature,intent,now,prefix){
 try{
 const expected=amountOf(String(intent.amount_atomic));if(expected===null||expected<=0n||expected>U64)return null;
 const payer=address(intent.payer),mint=address(intent.mint),recipient=address(intent.recipient),decimals=Number(intent.decimals);
 if(!payer||!mint||!recipient||!Number.isInteger(decimals)||decimals<0||decimals>12||typeof intent.memo!=='string'||intent.memo!==prefix+intent.id)return null;
 if(!tx?.meta||tx.meta.err!==null||!Number.isSafeInteger(tx.blockTime)||tx.blockTime*1000<Number(intent.issued_ms)-1000||tx.blockTime*1000>Number(intent.expires_ms)+1000||tx.blockTime*1000>now+30000||tx.transaction?.signatures?.[0]!==signature)return null;
 const message=tx.transaction.message,accounts=message.accountKeys;
 if(!Array.isArray(accounts)||key(accounts[0])!==payer||accounts[0]?.signer!==true)return null;
 const source=getAssociatedTokenAddressSync(new PublicKey(mint),new PublicKey(payer),false,TOKEN_2022_PROGRAM_ID).toBase58();
 const destination=getAssociatedTokenAddressSync(new PublicKey(mint),new PublicKey(recipient),true,TOKEN_2022_PROGRAM_ID).toBase58();
 if(source===destination)return null;
 const sourceIndex=accounts.findIndex(a=>key(a)===source),destIndex=accounts.findIndex(a=>key(a)===destination);if(sourceIndex<0||destIndex<0)return null;
 let memoCount=0,transferCount=0;
 if(!Array.isArray(message.instructions)||message.instructions.length>5||(tx.meta.innerInstructions??[]).some(i=>i.instructions?.length))return null;
 for(const ix of message.instructions){
  const program=ix.programId?.toString?.();
  if(program===MEMO){if(memoValue(ix)!==intent.memo)return null;memoCount++;continue;}
  if(program===COMPUTE)continue;
  if(program!==TOKEN_2022_PROGRAM_ID.toBase58())return null;
  const p=ix.parsed,info=p?.info;
  if(!info||!['transfer','transferChecked'].includes(p.type)||info.source!==source||info.destination!==destination||info.authority!==payer)return null;
  const ixAmount=p.type==='transfer'?amountOf(info.amount):amountOf(info.tokenAmount?.amount);
  if(ixAmount!==expected||p.type==='transferChecked'&&(info.mint!==mint||info.tokenAmount?.decimals!==decimals))return null;
  transferCount++;
 }
 if(memoCount!==1||transferCount!==1)return null;
 const balance=(list,index,owner)=>{const entries=list?.filter(b=>b.accountIndex===index);if(!entries||entries.length!==1)return null;const b=entries[0];if(b.owner!==owner||b.mint!==mint||b.uiTokenAmount?.decimals!==decimals)return null;return amountOf(b.uiTokenAmount.amount);};
 const sb=balance(tx.meta.preTokenBalances,sourceIndex,payer),sa=balance(tx.meta.postTokenBalances,sourceIndex,payer),db=balance(tx.meta.preTokenBalances,destIndex,recipient),da=balance(tx.meta.postTokenBalances,destIndex,recipient);
 if([sb,sa,db,da].some(x=>x===null)||sb-sa!==expected||da-db!==expected)return null;
 return {signature,amountAtomic:String(expected),blockTime:tx.blockTime};
 }catch{return null;}
}
