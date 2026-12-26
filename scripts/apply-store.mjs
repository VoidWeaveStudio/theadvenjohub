import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import postgres from 'postgres';
import {inspectProvenance} from './apply-last-summoners-provenance.mjs';

export async function deployStore(tx,apply=false){
 const q=async(s,v=[])=>Array.from(await tx.unsafe(s,v));
 if(!apply)await q('SET TRANSACTION READ ONLY');
 await q("SET LOCAL statement_timeout='18000ms'");
 await q("SET LOCAL lock_timeout='2500ms'");
 await q('SET LOCAL search_path=public,pg_catalog');
 if(apply)await q('SELECT pg_advisory_xact_lock(65232057)');
 const base=new URL('../src/core/database/drizzle/',import.meta.url);
 const files=(await readdir(base)).filter(x=>/^\d{4}_.*_manual\.sql$/.test(x)).sort();
 const current='0057_checkout_manual.sql';
 if(files.at(-1)!==current||files.filter(f=>f.startsWith('0057_')).length!==1)throw Error('migration_sequence');
 if((await inspectProvenance(q)).state!=='ready')throw Error('missing_provenance');
 const existing=(await q("SELECT to_regclass('public.hub_migrations') IS NOT NULL AS known"))[0].known;
 const history=existing?await q('SELECT name,digest FROM hub_migrations'):[];
 if(history.some(h=>!files.includes(h.name)))throw Error('unrecognized_revision');
 const columns=await q("SELECT table_name,column_name FROM information_schema.columns WHERE table_schema='public'");
 const catalog=new Set(columns.flatMap(c=>[c.table_name,c.table_name+'.'+c.column_name]));
 const revisions=[];
 for(const name of files){
  const body=(await readFile(new URL(name,base),'utf8')).replace(/\r\n/g,'\n');
  const digest=createHash('sha256').update(body).digest('hex');
  const prior=history.find(h=>h.name===name);
  if(prior&&prior.digest!==digest)throw Error('revision_changed');
  if(name!==current){
   const targets=[...body.matchAll(/create table (?:if not exists )?"?(\w+)/ig)].map(m=>m[1]);
   for(const m of body.matchAll(/alter table "?(\w+)"?\s+add column (?:if not exists )?"?(\w+)/ig))targets.push(m[1]+'.'+m[2]);
   if(name.startsWith('0051_'))targets.push('game_descriptions.full_description','game_descriptions.language');
   if(!targets.length||targets.some(c=>!catalog.has(c)))throw Error('missing_'+name.slice(0,4));
  }
  if(!prior)revisions.push({name,body,digest});
 }
 const pending=revisions.some(r=>r.name===current);
 if(pending===catalog.has('hub_orders'))throw Error('unexpected_schema');
 if(pending){
  const duplicates=await q("SELECT 1 FROM (SELECT tx_signature AS sig FROM game_licenses UNION ALL SELECT tx_signature AS sig FROM marketplace_purchases UNION ALL SELECT tx_signature AS sig FROM marketplace_transactions UNION ALL SELECT promo_code_purchase_tx AS sig FROM factions UNION ALL SELECT purchase_tx AS sig FROM faction_gates UNION ALL SELECT tx_signature AS sig FROM trades UNION ALL SELECT tx_signature AS sig FROM shop_purchases UNION ALL SELECT tx AS sig FROM influence_entries UNION ALL SELECT signature AS sig FROM tanjo_pet_payment_receipts UNION ALL SELECT creation_tx AS sig FROM factions) r WHERE sig IS NOT NULL AND sig<>'' GROUP BY sig HAVING count(*)>1 LIMIT 1");
  if(duplicates.length)throw Error('conflicting_receipts');
 }
 if(apply&&revisions.length){
  if(!existing)await q('CREATE TABLE hub_migrations(name text PRIMARY KEY,digest text NOT NULL,mode text NOT NULL,recorded_at timestamptz NOT NULL DEFAULT now())');
  for(const {name,body,digest} of revisions){
   if(name===current)await tx.unsafe(body).simple();
   await q("INSERT INTO hub_migrations(name,digest,mode) VALUES($1,$2,$3)",[name,digest,name===current?'applied':'baseline']);
  }
 }
 if(!pending||apply){
  const [audit]=await q("SELECT count(*)::int AS triggers FROM pg_trigger WHERE tgfoid='hub_claim_receipt'::regproc AND tgenabled='O'");
  if(audit.triggers!==11)throw Error('receipt_protection');
  await q("SELECT o.received_atomic,o.refund_signature,e.order_id,r.signature FROM hub_orders o JOIN hub_order_events e ON o.id=e.order_id JOIN hub_receipts r ON o.signature=r.signature LIMIT 0");
 }
 return {files:files.length,pending,changed:apply&&pending};
}
async function run(){
 const sql=postgres(process.env.DATABASE_URL,{ssl:'verify-full',prepare:false,max:1,onnotice:()=>{}});
 try{console.log(await sql.begin(tx=>deployStore(tx,process.argv[2]==='--apply')));}
 finally{await sql.end({timeout:2});}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)run().catch(()=>{console.error('Schema check failed');process.exitCode=1;});
