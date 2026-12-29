import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import postgres from 'postgres';
import {parse} from 'dotenv';
import {PGlite} from '@electric-sql/pglite';
const phases=[
 ['0058_beyond_the_veil_manual.sql',['btv_accounts','btv_events','btv_operations']],
 ['0059_beyond_the_veil_identity_manual.sql',['btv_device_credentials','btv_wallet_links','btv_pair_codes']],
 ['0060_beyond_the_veil_boost_manual.sql',['btv_boost_intents','btv_boost_receipts']],
 ['0061_beyond_the_veil_pair_confirm_manual.sql',['btv_link_requests']],
 ['0062_beyond_the_veil_signing_manual.sql',['btv_boost_signings']]
];
const names=phases.flatMap(p=>p[1]),inTables=names.map(n=>"'"+n+"'").join(',');
const queries={
 cols:"SELECT table_name,column_name,data_type,character_maximum_length,numeric_precision,numeric_scale,is_nullable,column_default FROM information_schema.columns WHERE table_schema='public' AND table_name IN ("+inTables+") ORDER BY table_name,ordinal_position",
 constraints:"SELECT r.relname AS table_name,c.conname,c.contype,pg_get_constraintdef(c.oid) AS definition FROM pg_constraint c JOIN pg_class r ON r.oid=c.conrelid JOIN pg_namespace n ON n.oid=r.relnamespace WHERE n.nspname='public' AND r.relname IN ("+inTables+") ORDER BY r.relname,c.conname",
 indexes:"SELECT tablename AS table_name,indexname,indexdef FROM pg_indexes WHERE schemaname='public' AND tablename IN ("+inTables+") ORDER BY tablename,indexname",
 triggers:"SELECT r.relname AS table_name,t.tgname,pg_get_triggerdef(t.oid) AS definition FROM pg_trigger t JOIN pg_class r ON r.oid=t.tgrelid JOIN pg_namespace n ON n.oid=r.relnamespace WHERE n.nspname='public' AND NOT t.tgisinternal AND r.relname IN ("+inTables+") ORDER BY r.relname,t.tgname"
};
const normalize=x=>JSON.stringify(x).replaceAll('public.','');
const metadata=async q=>Object.fromEntries(await Promise.all(Object.entries(queries).map(async ([k,v])=>[k,await q(v)])));
const migration=async name=>{const s=await readFile(new URL('../src/core/database/drizzle/'+name,import.meta.url),'utf8');if(!/^BEGIN;\s*/i.test(s)||!/COMMIT;\s*$/i.test(s))throw Error('migration wrapper mismatch');return s.replace(/^BEGIN;\s*/i,'').replace(/COMMIT;\s*$/i,'');};
const phaseState=(actual,reference,tables)=>{
 const present=tables.filter(t=>actual.cols.some(c=>c.table_name===t));
 if(!present.length)return 'absent';
 if(present.length!==tables.length)throw Error('partial schema: '+tables[0]);
 for(const k of Object.keys(queries)){const a=actual[k].filter(r=>tables.includes(r.table_name)),b=reference[k].filter(r=>tables.includes(r.table_name));if(normalize(a)!==normalize(b))throw Error('schema mismatch: '+tables[0]+':'+k);}
 return 'ready';
};
async function referenceSchema(){
 const db=new PGlite();
 try{
  await db.exec("CREATE TABLE users(id uuid PRIMARY KEY,wallet varchar(44) NOT NULL UNIQUE,is_banned boolean NOT NULL); CREATE FUNCTION hub_claim_receipt() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RETURN NEW; END $$;");
  for(const [name] of phases)await db.exec(await migration(name));
  return await metadata(async t=>(await db.query(t)).rows);
 }finally{await db.close();}
}
async function checkDependencies(q){
 const users=await q("SELECT column_name,data_type,is_nullable FROM information_schema.columns WHERE table_schema='public' AND table_name='users' AND column_name IN ('id','wallet','is_banned')");
 const u=Object.fromEntries(users.map(x=>[x.column_name,x]));if(u.id?.data_type!=='uuid'||u.id.is_nullable!=='NO'||!['text','character varying'].includes(u.wallet?.data_type)||u.wallet.is_nullable!=='NO'||u.is_banned?.data_type!=='boolean'||u.is_banned.is_nullable!=='NO')throw Error('users identity schema mismatch');
 const signature=await q("SELECT pg_get_constraintdef(c.oid) AS def FROM pg_constraint c JOIN pg_class r ON r.oid=c.conrelid JOIN pg_namespace n ON n.oid=r.relnamespace WHERE n.nspname='public' AND r.relname='hub_receipts' AND c.contype='p'");
 if(signature.length!==1||signature[0].def!=='PRIMARY KEY (signature)')throw Error('global receipt uniqueness missing');
 const func=await q("SELECT pg_get_functiondef(p.oid) AS def FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname='hub_claim_receipt' AND p.pronargs=0");
 if(func.length!==1||!func[0].def.includes("INSERT INTO hub_receipts(signature,category,source_id)")||!func[0].def.includes("TG_TABLE_NAME||'.'||TG_ARGV[0]")||!func[0].def.includes("to_jsonb(NEW)->>TG_ARGV[1]"))throw Error('global receipt trigger contract mismatch');
}
export async function inspectBtvSchema(q,reference){await checkDependencies(q);const actual=await metadata(q),states=phases.map(([n,t])=>({migration:n,state:phaseState(actual,reference,t)}));for(let i=1;i<states.length;i++)if(states[i].state==='ready'&&states[i-1].state!=='ready')throw Error('non-contiguous schema');return states;}
async function main(){
 const args=process.argv.slice(2),apply=args.includes('--apply'),confirm=args.find(s=>s.startsWith('--confirm-host='))?.slice(15);
 if(args.some(s=>s!=='--apply'&&!s.startsWith('--confirm-host=')))throw Error('invalid arguments');
 const file=parse(await readFile(new URL('../.env',import.meta.url)).catch(()=>Buffer.alloc(0))),override=parse(await readFile(new URL('../.env.local',import.meta.url)).catch(()=>Buffer.alloc(0)));
 const u=new URL(process.env.DATABASE_URL??override.DATABASE_URL??file.DATABASE_URL),site=new URL(process.env.NEXT_PUBLIC_SITE_URL??override.NEXT_PUBLIC_SITE_URL??file.NEXT_PUBLIC_SITE_URL);
 const hostSha=createHash('sha256').update(u.hostname).digest('hex').slice(0,12);
 if(!u.hostname.endsWith('.neon.tech')||site.hostname!=='theadvenjo.online'||!['postgres:','postgresql:'].includes(u.protocol)||(apply&&confirm!==hostSha))throw Error('unverified Neon target');
 const refs=await referenceSchema(),sql=postgres(u.toString(),{ssl:'verify-full',max:1,prepare:false,connect_timeout:5,idle_timeout:3});
 try{
  const result=await sql.begin(async tx=>{
   if(!apply)await tx.unsafe('SET TRANSACTION READ ONLY');
   await tx.unsafe("SET LOCAL lock_timeout='2000ms'");await tx.unsafe("SET LOCAL statement_timeout='12000ms'");await tx.unsafe('SET LOCAL search_path=public,pg_catalog');
   if(apply)await tx.unsafe('SELECT pg_advisory_xact_lock(65232058)');
   const q=async text=>Array.from(await tx.unsafe(text)),before=await inspectBtvSchema(q,refs);
   if(!apply)return {before,changed:false};
   for(const {migration:name,state} of before)if(state==='absent')await tx.unsafe(await migration(name));
   const after=await inspectBtvSchema(q,refs);
   if(after.some(x=>x.state!=='ready'))throw Error('post-migration schema mismatch');
   return {before,after,changed:before.some(x=>x.state==='absent')};
  });console.log(JSON.stringify({hostSha,...result}));
 }finally{await sql.end({timeout:2});}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)main().catch(e=>{console.error('BTV schema:',e.code??(e.message.startsWith('Invalid URL')?'configuration unavailable':e.message));process.exitCode=1;});
