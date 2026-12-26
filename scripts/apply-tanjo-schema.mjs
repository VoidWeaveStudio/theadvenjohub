import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import postgres from 'postgres';
import { parse } from 'dotenv';

export const tables={
 tanjo_pet_players:['user_id','revision','active_companion_id','created_at','updated_at'],
 tanjo_pet_companions:['id','user_id','species','selection','name','name_mode','progress','level100_at','created_at','updated_at'],
 tanjo_pet_mail:['id','user_id','companion_id','internal_id','message','read','claimed','created_at'],
 tanjo_pet_summon_credits:['companion_id','user_id','earned_at','consumed_at','used_for_companion_id'],
 tanjo_pet_operations:['user_id','operation_id','request_hash','applied_revision','action_type','event','created_at'],
 tanjo_pet_payment_intents:['id','user_id','payer','mint','recipient','amount_atomic','decimals','usd_cents','price_usd','price_observed_ms','issued_ms','expires_ms','selection','memo','state','used_for_companion_id','created_at'],
 tanjo_pet_payment_receipts:['signature','user_id','intent_id','amount_atomic','block_time','verified_at'],
 tanjo_rpg_players:['user_id','revision','state','created_at','updated_at'],
 tanjo_rpg_operations:['user_id','operation_id','request_hash','revision','action_type','created_at'],
 tanjo_rpg_mail:['id','user_id','event_key','kind','payload','claimed','created_at','read'],
 tanjo_rpg_market:['id','seller_id','buyer_id','item','qty','price','status','created_at','settled_at']
};
const names=Object.keys(tables).sort(),ddlFiles=['0052_tanjo_pets_manual.sql','0053_tanjo_rpg_manual.sql','0054_tanjo_rpg_mail_read_manual.sql'];
export async function migrationSql(){
 const texts=await Promise.all(ddlFiles.map(f=>readFile(new URL('../src/core/database/drizzle/'+f,import.meta.url),'utf8')));
 return texts.map(s=>{if(!/^BEGIN;\s*/i.test(s)||!/COMMIT;\s*$/i.test(s))throw Error('invalid migration wrapper');return s.replace(/^BEGIN;\s*/i,'').replace(/COMMIT;\s*$/i,'')}).join('\n');
}
export async function inspectSchema(q){
 const userColumns=await q("SELECT column_name,data_type,is_nullable FROM information_schema.columns WHERE table_schema='public' AND table_name='users' AND column_name IN ('id','wallet','is_banned')");
 const uc=Object.fromEntries(userColumns.map(c=>[c.column_name,c]));
 if(uc.id?.data_type!=='uuid'||uc.id.is_nullable!=='NO'||!['text','character varying'].includes(uc.wallet?.data_type)||uc.wallet.is_nullable!=='NO'||uc.is_banned?.data_type!=='boolean'||uc.is_banned.is_nullable!=='NO')throw Error('incompatible users table');
 const rows=await q("SELECT table_name,column_name,data_type,is_nullable FROM information_schema.columns WHERE table_schema='public' AND (left(table_name,10)='tanjo_pet_' OR left(table_name,10)='tanjo_rpg_') ORDER BY table_name,ordinal_position");
 const actual=Object.groupBy(rows,r=>r.table_name);
 const known=names.filter(n=>Object.hasOwn(actual,n));
 if(known.length!==0&&known.length!==names.length)throw Error('partial TANJO schema; stop for review');
 if(known.length===0)return {state:'absent',tables:0};
 for(const n of names){const actualNames=actual[n].map(c=>c.column_name).sort(),expected=[...tables[n]].sort();if(JSON.stringify(actualNames)!==JSON.stringify(expected))throw Error('column mismatch '+n);}
 const keyRows=await q("SELECT table_name,constraint_type,count(*)::int AS n FROM information_schema.table_constraints WHERE table_schema='public' AND (left(table_name,10)='tanjo_pet_' OR left(table_name,10)='tanjo_rpg_') GROUP BY table_name,constraint_type");
 for(const n of names){if(!keyRows.some(r=>r.table_name===n&&r.constraint_type==='PRIMARY KEY'&&Number(r.n)===1)||!keyRows.some(r=>r.table_name===n&&r.constraint_type==='FOREIGN KEY'&&Number(r.n)>=1))throw Error('missing keys '+n);}
 const read=actual.tanjo_rpg_mail.find(r=>r.column_name==='read');if(read.data_type!=='boolean'||read.is_nullable!=='NO')throw Error('invalid mail read column');
 const indexes=await q("SELECT tablename,indexname,indexdef FROM pg_indexes WHERE schemaname='public' AND (left(tablename,10)='tanjo_pet_' OR left(tablename,10)='tanjo_rpg_')");
 for(const n of ['tanjo_pet_companions_owner_time','tanjo_pet_mail_order','tanjo_pet_credits_open','tanjo_pet_operations_action','tanjo_pet_payments_owner_state','tanjo_rpg_mail_once','tanjo_rpg_mail_owner','tanjo_rpg_market_open','tanjo_rpg_market_seller'])if(!indexes.some(r=>r.indexname===n))throw Error('missing index '+n);
 if(!indexes.find(r=>r.indexname==='tanjo_rpg_mail_once')?.indexdef.startsWith('CREATE UNIQUE INDEX'))throw Error('missing mail uniqueness');
 return {state:'ready',tables:known.length,columns:known.reduce((n,t)=>n+actual[t].length,0),constraints:keyRows.reduce((n,r)=>n+Number(r.n),0),namedIndexes:9};
}
async function main(){
 const args=process.argv.slice(2),apply=args.includes('--apply'),confirm=args.find(s=>s.startsWith('--confirm-host='))?.slice(15);
 if(args.some(s=>s!=='--apply'&&!s.startsWith('--confirm-host=')))throw Error('invalid arguments');
 const conf=parse(await readFile(new URL('../.env',import.meta.url))),override=parse(await readFile(new URL('../.env.local',import.meta.url)).catch(()=>Buffer.alloc(0)));
 const u=new URL(override.DATABASE_URL??conf.DATABASE_URL),site=new URL(override.NEXT_PUBLIC_SITE_URL??conf.NEXT_PUBLIC_SITE_URL);
 if(!u.hostname.endsWith('.neon.tech')||site.hostname!=='theadvenjo.online'||!['postgres:','postgresql:'].includes(u.protocol))throw Error('unverified target');
 const hostSha=createHash('sha256').update(u.hostname).digest('hex').slice(0,12);
 if(apply&&confirm!==hostSha)throw Error('explicit host fingerprint required');
 const sql=postgres(u.toString(),{ssl:'verify-full',max:1,prepare:false,connect_timeout:5,idle_timeout:3});
 try{
 const result=await sql.begin(async tx=>{
  if(!apply)await tx.unsafe('SET TRANSACTION READ ONLY');
  await tx.unsafe("SET LOCAL lock_timeout='2000ms'");await tx.unsafe("SET LOCAL statement_timeout='8000ms'");await tx.unsafe('SET LOCAL search_path=public,pg_catalog');
  if(apply)await tx.unsafe('SELECT pg_advisory_xact_lock(65232054)');
  const q=async(text)=>Array.from(await tx.unsafe(text)),before=await inspectSchema(q);
  if(!apply||before.state==='ready')return {before,after:before,changed:false};
  const target=(await q("SELECT has_schema_privilege(current_user,'public','CREATE') AS create,has_table_privilege(current_user,'public.users','REFERENCES') AS refs"))[0];
  if(!target.create||!target.refs)throw Error('insufficient schema permissions');
  await tx.unsafe(await migrationSql());
  return {before,after:await inspectSchema(q),changed:true};
 });
 console.log(JSON.stringify({hostSha,...result}));
 }finally{await sql.end({timeout:2})}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)main().catch(e=>{console.error('TANJO schema:',e.code??e.message);process.exitCode=1;});
