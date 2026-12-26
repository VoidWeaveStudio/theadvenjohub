import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import postgres from 'postgres';
import {parse} from 'dotenv';
import {inspectIdentitySchema} from './apply-tanjo-identities.mjs';

const gameTables=['tanjo_rpg_identities','tanjo_rpg_guest_sessions','tanjo_rpg_players','tanjo_rpg_operations','tanjo_rpg_mail','tanjo_rpg_market'];
export async function provenanceSql(){const s=await readFile(new URL('../src/core/database/drizzle/0056_last_summoners_guest_provenance_manual.sql',import.meta.url),'utf8');if(!/^BEGIN;\s*/i.test(s)||!/COMMIT;\s*$/i.test(s))throw Error('migration wrapper missing');return s.replace(/^BEGIN;\s*/i,'').replace(/COMMIT;\s*$/i,'');}
export async function inspectProvenance(q){
 const identity=await inspectIdentitySchema(q);if(identity.state!=='ready')throw Error('game identities schema not ready');
 const rows=await q("SELECT column_name,data_type,is_nullable,column_default FROM information_schema.columns WHERE table_schema='public' AND table_name='tanjo_rpg_identities' AND column_name='created_as_guest'");
 if(rows.length===0)return {state:'absent'};
 if(rows.length!==1||rows[0].data_type!=='boolean'||!['YES','NO'].includes(rows[0].is_nullable)||rows[0].column_default!=='false')throw Error('guest provenance mismatch');
 return {state:'ready',column:'created_as_guest',type:'boolean',default:false};
}
async function oldMetadataHash(q){
 const cols=await q("SELECT table_name,column_name,data_type,is_nullable,column_default FROM information_schema.columns WHERE table_schema='public' AND (table_name='users' OR left(table_name,10)='tanjo_pet_') ORDER BY table_name,ordinal_position");
 const cons=await q("SELECT r.relname,c.conname,pg_get_constraintdef(c.oid) AS definition FROM pg_constraint c JOIN pg_class r ON r.oid=c.conrelid JOIN pg_namespace n ON n.oid=r.relnamespace WHERE n.nspname='public' AND (r.relname='users' OR left(r.relname,10)='tanjo_pet_') ORDER BY r.relname,c.conname");
 return createHash('sha256').update(JSON.stringify({cols,cons})).digest('hex');
}
async function main(){
 const args=process.argv.slice(2),apply=args.includes('--apply'),confirm=args.find(s=>s.startsWith('--confirm-host='))?.slice(15);
 if(args.some(s=>s!=='--apply'&&!s.startsWith('--confirm-host=')))throw Error('invalid arguments');
 const file=parse(await readFile(new URL('../.env',import.meta.url))),override=parse(await readFile(new URL('../.env.local',import.meta.url)).catch(()=>Buffer.alloc(0)));
 const u=new URL(override.DATABASE_URL??file.DATABASE_URL),site=new URL(override.NEXT_PUBLIC_SITE_URL??file.NEXT_PUBLIC_SITE_URL),hostSha=createHash('sha256').update(u.hostname).digest('hex').slice(0,12);
 if(!u.hostname.endsWith('.neon.tech')||site.hostname!=='theadvenjo.online'||(apply&&confirm!==hostSha))throw Error('unverified target');
 const sql=postgres(u.toString(),{ssl:'verify-full',max:1,prepare:false,connect_timeout:5,idle_timeout:3});
 try{
 const result=await sql.begin(async tx=>{
  if(!apply)await tx.unsafe('SET TRANSACTION READ ONLY');
  await tx.unsafe("SET LOCAL lock_timeout='2000ms'");await tx.unsafe("SET LOCAL statement_timeout='8000ms'");await tx.unsafe('SET LOCAL search_path=public,pg_catalog');
  if(apply)await tx.unsafe('SELECT pg_advisory_xact_lock(65232056)');
  const q=async text=>Array.from(await tx.unsafe(text)),before=await inspectProvenance(q);
  if(before.state==='ready')return {before,after:before,changed:false};
  if(apply)await tx.unsafe('LOCK TABLE tanjo_rpg_identities IN ACCESS EXCLUSIVE MODE');
  const empty={};for(const table of gameTables)empty[table]=!(await q('SELECT EXISTS(SELECT 1 FROM '+table+' LIMIT 1) AS present'))[0].present;
  if(!apply)return {before,newGameTablesEmpty:Object.values(empty).every(Boolean),empty,changed:false};
  if(!Object.values(empty).every(Boolean))throw Error('new game tables not empty; stop before changing schema');
  const old=await oldMetadataHash(q);await tx.unsafe(await provenanceSql());
  const after=await inspectProvenance(q);if(old!==await oldMetadataHash(q))throw Error('existing users or legacy metadata changed; rollback');
  return {before,after,newGameTablesEmpty:true,existingMetadataUnchanged:true,changed:true};
 });console.log(JSON.stringify({hostSha,...result}));}finally{await sql.end({timeout:2})}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)main().catch(e=>{console.error('Last Summoners provenance:',e.code??e.message);process.exitCode=1;});
