import {neon} from '@neondatabase/serverless';
import {fail} from './account-service.mjs';
export function storageConfigured(){return process.env.BTV_STORAGE_ENABLED==='1'&&typeof process.env.DATABASE_URL==='string'&&process.env.DATABASE_URL.length>0;}
export function neonRepo(){
 if(!storageConfigured())throw fail('unavailable',503);
 return createNeonRepo(neon(process.env.DATABASE_URL));
}
export function createNeonRepo(sql){
 return {
 async create(id,credential,gateDigest,snapshot){const rows=await sql`WITH created AS (
   INSERT INTO btv_accounts(id,credential_hash,gate_hash,version,snapshot) VALUES(${id}::uuid,${credential},${gateDigest},0,${JSON.stringify(snapshot)}::jsonb) ON CONFLICT DO NOTHING RETURNING id
 ), device AS (
   INSERT INTO btv_device_credentials(credential_hash,account_id) SELECT ${credential},id FROM created RETURNING account_id
 ) SELECT account_id FROM device`;return rows.length===1;},
 async owner(credential){const rows=await sql`SELECT account_id FROM btv_device_credentials WHERE credential_hash=${credential} AND expires_at>now()`;return rows[0]?.account_id??null;},
 async walletOwner(siteUserId,wallet){const rows=await sql`SELECT b.account_id FROM btv_wallet_links b JOIN users u ON u.id=b.site_user_id WHERE u.id=${siteUserId}::uuid AND u.wallet=${wallet} AND u.is_banned=false`;return rows[0]?.account_id??null;},
 async walletFor(owner){const rows=await sql`SELECT b.site_user_id,u.wallet FROM btv_wallet_links b JOIN users u ON u.id=b.site_user_id WHERE b.account_id=${owner}::uuid AND u.is_banned=false`;return rows[0]??null;},
 async createLink(owner,codeHash,expiresAt){
  const rows=await sql`INSERT INTO btv_pair_codes(account_id,code_hash,expires_at)
    SELECT id,${codeHash},to_timestamp(${expiresAt}::double precision/1000) FROM btv_accounts
    WHERE id=${owner}::uuid AND to_timestamp(${expiresAt}::double precision/1000)>now() AND to_timestamp(${expiresAt}::double precision/1000)<=now()+interval '10 minutes'
    ON CONFLICT (account_id) DO UPDATE SET code_hash=excluded.code_hash,created_at=excluded.created_at,expires_at=excluded.expires_at,consumed_at=NULL
    RETURNING account_id`;return rows.length===1;
 },
 async claimLink(codeHash,siteUserId,wallet,newCredential,currentOwner=null){
  const rows=await sql`WITH target AS (
    SELECT p.account_id,u.id AS site_user_id FROM btv_pair_codes p CROSS JOIN users u
    WHERE p.code_hash=${codeHash} AND p.consumed_at IS NULL AND p.expires_at>now()
      AND (${currentOwner}::uuid IS NULL OR p.account_id=${currentOwner}::uuid)
      AND u.id=${siteUserId}::uuid AND u.wallet=${wallet} AND u.is_banned=false
    FOR UPDATE OF p FOR SHARE OF u
  ), linked AS (
    INSERT INTO btv_wallet_links(account_id,site_user_id)
    SELECT account_id,site_user_id FROM target ON CONFLICT DO NOTHING RETURNING account_id,site_user_id
  ), authorized AS (
    SELECT account_id FROM linked UNION
    SELECT t.account_id FROM target t JOIN btv_wallet_links w ON w.account_id=t.account_id AND w.site_user_id=t.site_user_id
  ), consumed AS (
    UPDATE btv_pair_codes p SET consumed_at=now() FROM authorized a WHERE p.account_id=a.account_id
      AND p.code_hash=${codeHash} AND p.consumed_at IS NULL RETURNING p.account_id
  ), device AS (
    INSERT INTO btv_device_credentials(credential_hash,account_id) SELECT ${newCredential},account_id FROM consumed RETURNING account_id
  ) SELECT account_id FROM device`;return rows[0]?.account_id??null;
 },
 async issueCredential(owner,credential,expiresAtMs=null){
  const rows=await sql`INSERT INTO btv_device_credentials(credential_hash,account_id,expires_at)
    SELECT ${credential},id,coalesce(to_timestamp(${expiresAtMs}::double precision/1000),now()+interval '30 days') FROM btv_accounts WHERE id=${owner}::uuid
    AND (${expiresAtMs}::double precision IS NULL OR (to_timestamp(${expiresAtMs}::double precision/1000)>now() AND to_timestamp(${expiresAtMs}::double precision/1000)<=now()+interval '30 days'))
    RETURNING account_id`;return rows.length===1;
 },
 async createBoostIntent(owner,i){
  const rows=await sql`WITH expired AS (
    UPDATE btv_boost_intents SET state='expired' WHERE account_id=${owner}::uuid AND pet_id=${i.pet_id}::uuid AND activity_id=${i.activity_id}::uuid AND state='open' AND expires_ms<=extract(epoch FROM now())*1000 RETURNING id
  ), created AS (
    INSERT INTO btv_boost_intents(id,account_id,pet_id,activity_id,action,payer,mint,recipient,amount_atomic,decimals,usd_cents,price_usd,price_observed_ms,issued_ms,expires_ms,memo)
    SELECT ${i.id}::uuid,b.account_id,${i.pet_id}::uuid,${i.activity_id}::uuid,${i.action},${i.payer},${i.mint},${i.recipient},${i.amount_atomic}::numeric,${i.decimals},${i.usd_cents},${i.price_usd},${i.price_observed_ms},${i.issued_ms},${i.expires_ms},${i.memo}
    FROM btv_wallet_links b JOIN users u ON u.id=b.site_user_id CROSS JOIN (SELECT count(*) FROM expired) e
    WHERE b.account_id=${owner}::uuid AND u.wallet=${i.payer} AND u.is_banned=false AND ${i.expires_ms}::bigint>extract(epoch FROM now())*1000
    ON CONFLICT DO NOTHING RETURNING id
  ) SELECT id FROM created`;return rows.length===1;
 },
 async boostIntent(owner,id){const rows=await sql`SELECT * FROM btv_boost_intents WHERE account_id=${owner}::uuid AND id=${id}::uuid`;return rows[0]??null;},
 async openBoostIntent(owner,petId,activityId){const rows=await sql`SELECT * FROM btv_boost_intents WHERE account_id=${owner}::uuid AND pet_id=${petId}::uuid AND activity_id=${activityId}::uuid AND state='open' AND expires_ms>extract(epoch FROM now())*1000`;return rows[0]??null;},
 async boostReceipt(owner,id){const rows=await sql`SELECT * FROM btv_boost_receipts WHERE account_id=${owner}::uuid AND intent_id=${id}::uuid`;return rows[0]??null;},
 async commitBoost(owner,version,snapshot,events,intentId,proof,status='applied'){
  if(!['applied','review_required'].includes(status))throw fail('invalid_request',400);
  const rows=await sql`WITH eligible AS (
    SELECT id FROM btv_boost_intents WHERE id=${intentId}::uuid AND account_id=${owner}::uuid AND state IN ('open','expired') AND amount_atomic=${proof.amountAtomic}::numeric FOR UPDATE
  ), moved AS (
    UPDATE btv_accounts SET snapshot=${JSON.stringify(snapshot)}::jsonb,version=version+1,updated_at=now() WHERE id=${owner}::uuid AND version=${version} AND EXISTS(SELECT 1 FROM eligible) RETURNING id
  ), journal AS (
    INSERT INTO btv_events(id,account_id,pet_id,kind,occurred_ms,data) SELECT e.id,m.id,e."petId",e.kind,e.at,e.data FROM moved m CROSS JOIN jsonb_to_recordset(${JSON.stringify(events)}::jsonb) AS e(id uuid,"petId" uuid,kind text,at bigint,data jsonb) RETURNING id
  ), consumed AS (
    UPDATE btv_boost_intents i SET state=${status} FROM moved m,eligible e WHERE i.id=e.id AND i.account_id=m.id RETURNING i.account_id,i.id
  ), receipt AS (
    INSERT INTO btv_boost_receipts(signature,account_id,intent_id,amount_atomic,block_time,status)
    SELECT ${proof.signature},account_id,id,${proof.amountAtomic}::numeric,${proof.blockTime}::bigint,${status} FROM consumed RETURNING intent_id
  ) SELECT intent_id FROM receipt`;return rows.length===1;
 },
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
