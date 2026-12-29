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
 async requestLink(codeHash,siteUserId,wallet,requestId,matchCode,currentOwner=null){
  const rows=await sql`INSERT INTO btv_link_requests(id,account_id,pair_code_hash,site_user_id,wallet,match_code,expires_at)
    SELECT ${requestId}::uuid,p.account_id,p.code_hash,u.id,u.wallet,${matchCode},p.expires_at
    FROM btv_pair_codes p CROSS JOIN users u
    WHERE p.code_hash=${codeHash} AND p.consumed_at IS NULL AND p.expires_at>now()
     AND (${currentOwner}::uuid IS NULL OR p.account_id=${currentOwner}::uuid)
     AND u.id=${siteUserId}::uuid AND u.wallet=${wallet} AND u.is_banned=false
     AND NOT EXISTS(SELECT 1 FROM btv_wallet_links w WHERE (w.account_id=p.account_id AND w.site_user_id<>u.id) OR (w.site_user_id=u.id AND w.account_id<>p.account_id))
    ON CONFLICT DO NOTHING RETURNING id,match_code,wallet,expires_at`;
  return rows[0]??null;
 },
 async pendingLink(owner){
  const rows=await sql`SELECT r.id,r.match_code,r.wallet,r.expires_at FROM btv_link_requests r JOIN btv_pair_codes p ON r.account_id=p.account_id AND r.pair_code_hash=p.code_hash
    WHERE r.account_id=${owner}::uuid AND r.status='pending' AND r.expires_at>now() AND p.consumed_at IS NULL AND p.expires_at>now()`;
  return rows[0]??null;
 },
 async linkRequest(requestId,siteUserId,wallet){
  const rows=await sql`SELECT r.id,r.account_id,r.match_code,r.wallet,CASE WHEN r.status='pending' AND NOT EXISTS(SELECT 1 FROM btv_pair_codes p WHERE p.account_id=r.account_id AND p.code_hash=r.pair_code_hash AND p.consumed_at IS NULL AND p.expires_at>now()) THEN 'rejected' ELSE r.status END AS status,r.expires_at FROM btv_link_requests r JOIN users u ON u.id=r.site_user_id
    WHERE r.id=${requestId}::uuid AND r.site_user_id=${siteUserId}::uuid AND r.wallet=${wallet} AND u.wallet=r.wallet AND u.is_banned=false`;
  return rows[0]??null;
 },
 async confirmLink(owner,requestId,matchCode){
  const rows=await sql`WITH target AS (
    SELECT r.id,r.account_id,r.site_user_id,r.pair_code_hash FROM btv_link_requests r JOIN btv_pair_codes p ON p.account_id=r.account_id AND p.code_hash=r.pair_code_hash
    JOIN users u ON u.id=r.site_user_id AND u.wallet=r.wallet AND u.is_banned=false
    WHERE r.id=${requestId}::uuid AND r.account_id=${owner}::uuid AND r.match_code=${matchCode} AND r.status='pending' AND r.expires_at>now() AND p.expires_at>now() AND p.consumed_at IS NULL
    FOR UPDATE OF r,p FOR SHARE OF u
   ), linked AS (
    INSERT INTO btv_wallet_links(account_id,site_user_id) SELECT account_id,site_user_id FROM target ON CONFLICT DO NOTHING RETURNING account_id,site_user_id
   ), authorized AS (
    SELECT account_id,site_user_id FROM linked UNION SELECT t.account_id,t.site_user_id FROM target t JOIN btv_wallet_links w ON w.account_id=t.account_id AND w.site_user_id=t.site_user_id
   ), consumed AS (
    UPDATE btv_pair_codes p SET consumed_at=now() FROM target t JOIN authorized a ON a.account_id=t.account_id WHERE p.account_id=t.account_id AND p.code_hash=t.pair_code_hash AND p.consumed_at IS NULL RETURNING p.account_id
   ), confirmed AS (
    UPDATE btv_link_requests r SET status='confirmed',resolved_at=now() FROM target t JOIN consumed c ON c.account_id=t.account_id WHERE r.id=t.id RETURNING r.account_id
   ) SELECT account_id FROM confirmed`;
  return rows[0]?.account_id??null;
 },
 async rejectLink(owner,requestId){
  const rows=await sql`WITH rejected AS (
    UPDATE btv_link_requests r SET status='rejected',resolved_at=now() WHERE r.id=${requestId}::uuid AND r.account_id=${owner}::uuid AND r.status='pending' RETURNING account_id,pair_code_hash
   ), consumed AS (
    UPDATE btv_pair_codes p SET consumed_at=now() FROM rejected r WHERE p.account_id=r.account_id AND p.code_hash=r.pair_code_hash AND p.consumed_at IS NULL RETURNING p.account_id
   ) SELECT account_id FROM rejected`;
  return rows.length===1;
 },
 async finishLink(requestId,siteUserId,wallet,credential,currentOwner=null){
  const rows=await sql`WITH other AS (SELECT a.id,a.snapshot,EXISTS(SELECT 1 FROM btv_wallet_links w WHERE w.account_id=a.id) AS linked FROM btv_accounts a WHERE a.id=${currentOwner}::uuid FOR UPDATE OF a), target AS (
    SELECT r.id,r.account_id FROM btv_link_requests r JOIN btv_wallet_links w ON w.account_id=r.account_id AND w.site_user_id=r.site_user_id JOIN users u ON u.id=w.site_user_id AND u.wallet=r.wallet AND u.is_banned=false
    WHERE r.id=${requestId}::uuid AND r.site_user_id=${siteUserId}::uuid AND r.wallet=${wallet} AND r.status='confirmed' AND r.expires_at>now()
    AND (${currentOwner}::uuid IS NULL OR r.account_id=${currentOwner}::uuid OR EXISTS(SELECT 1 FROM other o WHERE NOT o.linked AND o.snapshot->>'firstPetId' IS NULL AND o.snapshot->>'activePetId' IS NULL AND jsonb_array_length(o.snapshot->'pets')=0 AND (o.snapshot->>'energy')::int=0 AND (o.snapshot->>'summonPoints')::int=0 AND (o.snapshot->>'freeAttempts')::int=0 AND jsonb_array_length(o.snapshot->'dailyDone')=0 AND o.snapshot->>'challenge' IS NULL AND o.snapshot->>'summonResult' IS NULL)) FOR UPDATE OF r
   ), device AS (
    INSERT INTO btv_device_credentials(credential_hash,account_id) SELECT ${credential},account_id FROM target RETURNING account_id
   ), claimed AS (
    UPDATE btv_link_requests r SET status='claimed',claimed_at=now() FROM target t JOIN device d ON d.account_id=t.account_id WHERE r.id=t.id RETURNING r.account_id
   ) SELECT account_id FROM claimed`;
  return rows[0]?.account_id??null;
 },
 async pendingBoost(owner){
  const rows=await sql`SELECT * FROM btv_boost_intents WHERE account_id=${owner}::uuid AND state='open' AND expires_ms>extract(epoch FROM now())*1000 ORDER BY created_at DESC LIMIT 1`;
  return rows[0]??null;
 },
 async issueCredential(owner,credential,expiresAtMs=null,replaceOwner=null){
  const rows=await sql`WITH other AS (SELECT a.id,a.snapshot,EXISTS(SELECT 1 FROM btv_wallet_links w WHERE w.account_id=a.id) AS linked FROM btv_accounts a WHERE a.id=${replaceOwner}::uuid FOR UPDATE OF a) INSERT INTO btv_device_credentials(credential_hash,account_id,expires_at)
    SELECT ${credential},id,coalesce(to_timestamp(${expiresAtMs}::double precision/1000),now()+interval '30 days') FROM btv_accounts WHERE id=${owner}::uuid AND (${replaceOwner}::uuid IS NULL OR ${replaceOwner}::uuid=id OR EXISTS(SELECT 1 FROM other o WHERE NOT o.linked AND o.snapshot->>'firstPetId' IS NULL AND o.snapshot->>'activePetId' IS NULL AND jsonb_array_length(o.snapshot->'pets')=0 AND (o.snapshot->>'energy')::int=0 AND (o.snapshot->>'summonPoints')::int=0 AND (o.snapshot->>'freeAttempts')::int=0 AND jsonb_array_length(o.snapshot->'dailyDone')=0 AND o.snapshot->>'challenge' IS NULL AND o.snapshot->>'summonResult' IS NULL))
    AND (${expiresAtMs}::double precision IS NULL OR (to_timestamp(${expiresAtMs}::double precision/1000)>now() AND to_timestamp(${expiresAtMs}::double precision/1000)<=now()+interval '30 days'))
    RETURNING account_id`;return rows.length===1;
 },
 async createBoostIntent(owner,i){
  const rows=await sql`WITH account AS (
    SELECT a.id FROM btv_accounts a WHERE a.id=${owner}::uuid AND a.snapshot->>'activePetId'=${i.pet_id}
    AND EXISTS(SELECT 1 FROM jsonb_array_elements(a.snapshot->'pets') p WHERE p->>'id'=${i.pet_id}
      AND p->'state'->'activity'->>'id'=${i.activity_id} AND p->'state'->'activity'->>'idleRule'='9'
      AND p->'state'->'activity'->>'boosted'='false' AND (p->'state'->'activity'->>'endsAt')::bigint>extract(epoch FROM now())*1000+150000)
    FOR UPDATE OF a
  ), expired AS (
    UPDATE btv_boost_intents SET state='expired' WHERE account_id=${owner}::uuid AND pet_id=${i.pet_id}::uuid AND activity_id=${i.activity_id}::uuid AND state='open' AND expires_ms<=extract(epoch FROM now())*1000 RETURNING id
  ), created AS (
    INSERT INTO btv_boost_intents(id,account_id,pet_id,activity_id,action,payer,mint,recipient,amount_atomic,decimals,usd_cents,price_usd,price_observed_ms,issued_ms,expires_ms,memo)
    SELECT ${i.id}::uuid,b.account_id,${i.pet_id}::uuid,${i.activity_id}::uuid,${i.action},${i.payer},${i.mint},${i.recipient},${i.amount_atomic}::numeric,${i.decimals},${i.usd_cents},${i.price_usd},${i.price_observed_ms},${i.issued_ms},${i.expires_ms},${i.memo}
    FROM account a JOIN btv_wallet_links b ON b.account_id=a.id JOIN users u ON u.id=b.site_user_id CROSS JOIN (SELECT count(*) FROM expired) e
    WHERE b.account_id=${owner}::uuid AND u.wallet=${i.payer} AND u.is_banned=false AND ${i.expires_ms}::bigint>extract(epoch FROM now())*1000
      AND NOT EXISTS(SELECT 1 FROM btv_boost_signings s JOIN btv_boost_intents old ON old.id=s.intent_id
        WHERE s.account_id=a.id AND old.activity_id=${i.activity_id}::uuid AND
          (s.state IN ('submitted','late_submitted') OR (s.state='signing' AND s.expires_at>now()))
          AND NOT EXISTS(SELECT 1 FROM btv_boost_receipts r WHERE r.intent_id=s.intent_id))
    ON CONFLICT DO NOTHING RETURNING account_id,id
  ), bumped AS (
    UPDATE btv_accounts a SET version=version+1,updated_at=now() FROM created c WHERE a.id=c.account_id RETURNING a.id
  ) SELECT c.id FROM created c JOIN bumped b ON b.id=c.account_id`;return rows.length===1;
 },
 async beginBoostSigning(owner,intentId,deviceHash,leaseId){
  if(!/^[a-f0-9]{64}$/.test(deviceHash??''))return null;
  try{
   const rows=await sql`WITH account AS (
     SELECT a.id FROM btv_accounts a JOIN btv_boost_intents i ON i.account_id=a.id
     JOIN btv_device_credentials d ON d.account_id=a.id AND d.credential_hash=${deviceHash} AND d.expires_at>now()
     JOIN btv_wallet_links w ON w.account_id=a.id JOIN users u ON u.id=w.site_user_id AND u.wallet=i.payer AND u.is_banned=false
     WHERE a.id=${owner}::uuid AND i.id=${intentId}::uuid AND i.state='open' AND i.expires_ms>extract(epoch FROM now())*1000
     AND a.snapshot->>'activePetId'=i.pet_id::text
     AND EXISTS(SELECT 1 FROM jsonb_array_elements(a.snapshot->'pets') p WHERE p->>'id'=i.pet_id::text
       AND p->'state'->'activity'->>'id'=i.activity_id::text AND p->'state'->'activity'->>'idleRule'='9'
       AND p->'state'->'activity'->>'boosted'='false' AND (p->'state'->'activity'->>'endsAt')::bigint>extract(epoch FROM now())*1000+30000)
     FOR UPDATE OF a
   ), expired AS (
     UPDATE btv_boost_signings s SET state='expired',updated_at=now() FROM account a
       WHERE s.account_id=a.id AND s.state='signing' AND s.signature IS NULL AND s.expires_at<=now() RETURNING s.intent_id
   ), created AS (
     INSERT INTO btv_boost_signings(intent_id,account_id,lease_id,device_hash,expires_at)
     SELECT ${intentId}::uuid,a.id,${leaseId}::uuid,${deviceHash},now()+interval '5 minutes' FROM account a CROSS JOIN (SELECT count(*) FROM expired) e
     WHERE NOT EXISTS(SELECT 1 FROM btv_boost_signings s WHERE s.account_id=a.id AND
       (s.state IN ('submitted','late_submitted') OR (s.state='signing' AND s.expires_at>now() AND s.intent_id<>${intentId}::uuid))
       AND NOT EXISTS(SELECT 1 FROM btv_boost_receipts r WHERE r.intent_id=s.intent_id))
     ON CONFLICT(intent_id) DO UPDATE SET lease_id=excluded.lease_id,device_hash=excluded.device_hash,state='signing',created_at=excluded.created_at,expires_at=excluded.expires_at,updated_at=now()
     WHERE btv_boost_signings.state IN ('cancelled','expired') AND btv_boost_signings.signature IS NULL
     RETURNING lease_id,expires_at
   ) SELECT lease_id,expires_at FROM created UNION ALL
     SELECT s.lease_id,s.expires_at FROM btv_boost_signings s JOIN account a ON a.id=s.account_id
     WHERE s.intent_id=${intentId}::uuid AND s.lease_id=${leaseId}::uuid AND s.device_hash=${deviceHash} AND s.state='signing' AND s.expires_at>now()
       AND NOT EXISTS(SELECT 1 FROM created)`;
   return rows[0]??null;
  }catch(e){if(e?.code==='23505')return null;throw e;}
 },
 async submitBoostSigning(owner,intentId,deviceHash,leaseId,signature){
  if(!/^[a-f0-9]{64}$/.test(deviceHash??'')||!/^[1-9A-HJ-NP-Za-km-z]{80,88}$/.test(signature??''))return false;
  try{
   const rows=await sql`WITH submitted AS (
     UPDATE btv_boost_signings s SET signature=${signature},state=CASE WHEN s.state='expired' OR s.expires_at<=now() THEN 'late_submitted' ELSE 'submitted' END,submitted_at=now(),updated_at=now()
     WHERE s.account_id=${owner}::uuid AND s.intent_id=${intentId}::uuid AND s.device_hash=${deviceHash} AND s.lease_id=${leaseId}::uuid
       AND s.state IN ('signing','expired') AND s.signature IS NULL
       AND NOT EXISTS(SELECT 1 FROM btv_boost_receipts r WHERE r.intent_id=s.intent_id)
     RETURNING intent_id
   ) SELECT intent_id FROM submitted UNION ALL
     SELECT intent_id FROM btv_boost_signings WHERE account_id=${owner}::uuid AND intent_id=${intentId}::uuid AND device_hash=${deviceHash} AND lease_id=${leaseId}::uuid AND signature=${signature} AND state IN ('submitted','late_submitted','resolved') AND NOT EXISTS(SELECT 1 FROM submitted)`;
    return rows.length===1;
  }catch(e){if(e?.code==='23505')return false;throw e;}
 },
 async cancelBoostSigning(owner,intentId,deviceHash,leaseId){
  if(!/^[a-f0-9]{64}$/.test(deviceHash??''))return false;
  const rows=await sql`UPDATE btv_boost_signings SET state='cancelled',updated_at=now()
   WHERE account_id=${owner}::uuid AND intent_id=${intentId}::uuid AND device_hash=${deviceHash} AND lease_id=${leaseId}::uuid AND state IN ('signing','cancelled') AND signature IS NULL RETURNING intent_id`;
  return rows.length===1;
 },
 async pendingBoostSubmission(owner){
  const rows=await sql`SELECT s.intent_id,s.signature FROM btv_boost_signings s WHERE s.account_id=${owner}::uuid
    AND s.state IN ('submitted','late_submitted') AND NOT EXISTS(SELECT 1 FROM btv_boost_receipts r WHERE r.intent_id=s.intent_id)
    ORDER BY s.submitted_at ASC LIMIT 1`;return rows[0]??null;
 },
 async pendingBoostSigning(owner){
  const rows=await sql`SELECT 1 FROM btv_boost_signings s WHERE s.account_id=${owner}::uuid AND s.state='signing' AND s.expires_at>now() AND NOT EXISTS(SELECT 1 FROM btv_boost_receipts r WHERE r.intent_id=s.intent_id)`;return rows.length>0;
 },
 async boostBlocksActivity(owner,activityId){
  const rows=await sql`SELECT 1 FROM btv_boost_intents i LEFT JOIN btv_boost_signings s ON s.intent_id=i.id
    WHERE i.account_id=${owner}::uuid AND i.activity_id=${activityId}::uuid AND NOT EXISTS(SELECT 1 FROM btv_boost_receipts r WHERE r.intent_id=i.id)
    AND ((i.state='open' AND i.expires_ms>extract(epoch FROM now())*1000) OR s.state IN ('submitted','late_submitted') OR (s.state='signing' AND s.expires_at>now()))`;return rows.length>0;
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
  ), resolved AS (
      UPDATE btv_boost_signings s SET state='resolved',updated_at=now() FROM receipt r WHERE s.intent_id=r.intent_id RETURNING s.intent_id
    ) SELECT r.intent_id FROM receipt r LEFT JOIN resolved s ON s.intent_id=r.intent_id`;return rows.length===1;
 },
 async read(id){const rows=await sql`SELECT version,snapshot FROM btv_accounts WHERE id=${id}::uuid`;return rows[0]??null;},
 async operation(owner,id){const rows=await sql`SELECT digest,status,error FROM btv_operations WHERE account_id=${owner}::uuid AND id=${id}::uuid`;return rows[0]??null;},
 async commit(owner,version,snapshot,events,op){
 const rows=await sql`WITH moved AS (
   UPDATE btv_accounts SET snapshot=${JSON.stringify(snapshot)}::jsonb,version=version+1,updated_at=now() WHERE id=${owner}::uuid AND version=${version}
    AND (${op?.guardActivityId??null}::uuid IS NULL OR NOT EXISTS(
      SELECT 1 FROM btv_boost_intents i LEFT JOIN btv_boost_signings s ON s.intent_id=i.id
      WHERE i.account_id=${owner}::uuid AND i.activity_id=${op?.guardActivityId??null}::uuid
      AND NOT EXISTS(SELECT 1 FROM btv_boost_receipts r WHERE r.intent_id=i.id)
      AND ((i.state='open' AND i.expires_ms>extract(epoch FROM now())*1000) OR s.state IN ('submitted','late_submitted') OR (s.state='signing' AND s.expires_at>now()))
    )) RETURNING id
 ), journal AS (
   INSERT INTO btv_events(id,account_id,pet_id,kind,occurred_ms,data)
   SELECT e.id,m.id,e."petId",e.kind,e.at,e.data FROM moved m CROSS JOIN jsonb_to_recordset(${JSON.stringify(events)}::jsonb) AS e(id uuid,"petId" uuid,kind text,at bigint,data jsonb) RETURNING id
 ), operations AS (
   INSERT INTO btv_operations(id,account_id,digest,status,error)
   SELECT o.id,m.id,o.digest,o.status,o.error FROM moved m CROSS JOIN jsonb_to_recordset(${JSON.stringify(op?[op]:[])}::jsonb) AS o(id uuid,digest text,status integer,error text) RETURNING id
 ) SELECT id FROM moved`;return rows.length===1;}
 };
}
