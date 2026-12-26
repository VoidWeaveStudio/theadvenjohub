import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import postgres from 'postgres';
import {parse} from 'dotenv';
import {inspectSchema} from './apply-tanjo-schema.mjs';

const expected={tanjo_rpg_identities:['id','site_user_id','created_at','linked_at'],tanjo_rpg_guest_sessions:['token_hash','identity_id','created_at','expires_at']};
export async function identitySql(){const s=await readFile(new URL('../src/core/database/drizzle/0055_tanjo_rpg_identities_manual.sql',import.meta.url),'utf8');if(!/^BEGIN;\s*/i.test(s)||!/COMMIT;\s*$/i.test(s))throw Error('migration wrapper missing');return s.replace(/^BEGIN;\s*/i,'').replace(/COMMIT;\s*$/i,'');}
export async function inspectIdentitySchema(q){
 if((await inspectSchema(q)).state!=='ready')throw Error('base TANJO schema not ready');
 const cols=await q("SELECT table_name,column_name,data_type,is_nullable FROM information_schema.columns WHERE table_schema='public' AND table_name IN ('tanjo_rpg_identities','tanjo_rpg_guest_sessions') ORDER BY table_name,ordinal_position"),group=Object.groupBy(cols,c=>c.table_name),names=Object.keys(group);
 const fk=await q("SELECT c.conname,pg_get_constraintdef(c.oid) AS definition FROM pg_constraint c JOIN pg_class r ON r.oid=c.conrelid JOIN pg_namespace n ON n.oid=r.relnamespace WHERE n.nspname='public' AND r.relname='tanjo_rpg_players' AND c.contype='f'");
 if(names.length===0){if(fk.length!==1||fk[0].conname!=='tanjo_rpg_players_user_id_fkey'||!/^FOREIGN KEY \(user_id\) REFERENCES (?:public\.)?users\(id\)/i.test(fk[0].definition))throw Error('base FK mismatch');return {state:'absent',tables:0};}
 if(names.length!==2)throw Error('partial identity schema');
 const provenance=group.tanjo_rpg_identities?.find(c=>c.column_name==='created_as_guest');if(provenance&&(provenance.data_type!=='boolean'||!['YES','NO'].includes(provenance.is_nullable)))throw Error('identity provenance mismatch');for(const [n,columns] of Object.entries(expected)){const cols=n==='tanjo_rpg_identities'&&provenance?[...columns,'created_as_guest']:columns;if(JSON.stringify((group[n]??[]).map(x=>x.column_name).sort())!==JSON.stringify([...cols].sort()))throw Error('identity columns mismatch '+n);}
 if(fk.length!==1||fk[0].conname!=='tanjo_rpg_players_identity_fkey'||!/^FOREIGN KEY \(user_id\) REFERENCES (?:public\.)?tanjo_rpg_identities\(id\)/i.test(fk[0].definition))throw Error('game owner FK mismatch');
 const constraints=await q("SELECT r.relname AS table_name,c.conname,c.contype,pg_get_constraintdef(c.oid) AS definition FROM pg_constraint c JOIN pg_class r ON r.oid=c.conrelid JOIN pg_namespace n ON n.oid=r.relnamespace WHERE n.nspname='public' AND r.relname IN ('tanjo_rpg_identities','tanjo_rpg_guest_sessions')");
 for(const [table,type,pattern] of [['tanjo_rpg_identities','p',/PRIMARY KEY \(id\)/],['tanjo_rpg_identities','u',/UNIQUE \(site_user_id\)/],['tanjo_rpg_identities','f',/FOREIGN KEY \(site_user_id\) REFERENCES (?:public\.)?users\(id\)/],['tanjo_rpg_guest_sessions','p',/PRIMARY KEY \(token_hash\)/],['tanjo_rpg_guest_sessions','u',/UNIQUE \(identity_id\)/],['tanjo_rpg_guest_sessions','f',/FOREIGN KEY \(identity_id\) REFERENCES (?:public\.)?tanjo_rpg_identities\(id\)/]])if(!constraints.some(x=>x.table_name===table&&x.contype===type&&pattern.test(x.definition)))throw Error('missing identity constraint '+table+':'+type);
 for(const n of ['tanjo_rpg_identity_link_check','tanjo_rpg_guest_token_check','tanjo_rpg_guest_expiry_check'])if(!constraints.some(c=>c.conname===n&&c.contype==='c'))throw Error('missing check '+n);
 return {state:'ready',tables:2,newColumns:provenance?9:8,verifiedConstraints:9,ownerFk:'tanjo_rpg_players_identity_fkey'};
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
 try{const result=await sql.begin(async tx=>{
  if(!apply)await tx.unsafe('SET TRANSACTION READ ONLY');
  await tx.unsafe("SET LOCAL lock_timeout='2000ms'");await tx.unsafe("SET LOCAL statement_timeout='8000ms'");await tx.unsafe('SET LOCAL search_path=public,pg_catalog');
  if(apply)await tx.unsafe('SELECT pg_advisory_xact_lock(65232055)');
  const q=async text=>Array.from(await tx.unsafe(text)),before=await inspectIdentitySchema(q);
  if(before.state==='ready')return {before,after:before,changed:false};
  if(apply)await tx.unsafe('LOCK TABLE tanjo_rpg_players IN ACCESS EXCLUSIVE MODE');
  const empty=!(await q('SELECT EXISTS(SELECT 1 FROM tanjo_rpg_players LIMIT 1) AS present'))[0].present;
  if(!apply)return {before,newRpgTableEmpty:empty,changed:false};
  if(!empty)throw Error('RPG contains rows; stop before changing FK');
  const old=await oldMetadataHash(q);
  await tx.unsafe(await identitySql());
  const after=await inspectIdentitySchema(q);
  if(old!==await oldMetadataHash(q))throw Error('existing users or legacy metadata changed; rollback');
  return {before,after,newRpgTableEmpty:empty,existingMetadataUnchanged:true,changed:true};
 });console.log(JSON.stringify({hostSha,...result}));}
 finally{await sql.end({timeout:2});}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)main().catch(e=>{console.error('TANJO identities:',e.code??e.message);process.exitCode=1;});
