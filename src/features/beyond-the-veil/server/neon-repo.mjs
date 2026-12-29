import {neon} from '@neondatabase/serverless';
import {fail} from './account-service.mjs';
export function storageConfigured(){return process.env.BTV_STORAGE_ENABLED==='1'&&typeof process.env.DATABASE_URL==='string'&&process.env.DATABASE_URL.length>0;}
export function neonRepo(){
 if(!storageConfigured())throw fail('unavailable',503);
 const sql=neon(process.env.DATABASE_URL);
 return {
 async create(id,credential,gateDigest,snapshot){const rows=await sql`INSERT INTO btv_accounts(id,credential_hash,gate_hash,version,snapshot) VALUES(${id}::uuid,${credential},${gateDigest},0,${JSON.stringify(snapshot)}::jsonb) ON CONFLICT DO NOTHING RETURNING id`;return rows.length===1;},
 async owner(credential){const rows=await sql`SELECT id FROM btv_accounts WHERE credential_hash=${credential}`;return rows[0]?.id??null;},
 async read(id){const rows=await sql`SELECT version,snapshot FROM btv_accounts WHERE id=${id}::uuid`;return rows[0]??null;},
 async operation(owner,id){const rows=await sql`SELECT digest,status,error FROM btv_operations WHERE account_id=${owner}::uuid AND id=${id}::uuid`;return rows[0]??null;},
 async commit(owner,version,snapshot,events,op){
 const rows=await sql`WITH moved AS (
   UPDATE btv_accounts SET snapshot=${JSON.stringify(snapshot)}::jsonb,version=version+1,updated_at=now() WHERE id=${owner}::uuid AND version=${version} RETURNING id
 ), journal AS (
   INSERT INTO btv_events(id,account_id,pet_id,kind,occurred_ms,data)
   SELECT e.id,m.id,e."petId",e.kind,e.at,e.data FROM moved m CROSS JOIN jsonb_to_recordset(${JSON.stringify(events)}::jsonb) AS e(id uuid,"petId" uuid,kind text,at bigint,data jsonb) RETURNING id
 ), operations AS (
   INSERT INTO btv_operations(id,account_id,digest,status,error)
   SELECT o.id,m.id,o.digest,o.status,o.error FROM moved m CROSS JOIN jsonb_to_recordset(${JSON.stringify(op?[op]:[])}::jsonb) AS o(id uuid,digest text,status integer,error text) RETURNING id
 ) SELECT id FROM moved`;return rows.length===1;}
 };
}
