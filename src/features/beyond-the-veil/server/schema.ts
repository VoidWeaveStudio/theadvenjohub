import {pgTable,uuid,varchar,integer,jsonb,timestamp,bigint,text,index,check,numeric,unique,uniqueIndex,foreignKey} from 'drizzle-orm/pg-core';
import {sql} from 'drizzle-orm';
import {users} from '../../../core/database/schema';
export const btvAccounts=pgTable('btv_accounts',{
 id:uuid('id').primaryKey(),
 credentialHash:varchar('credential_hash',{length:64}).notNull().unique(),
 gateHash:varchar('gate_hash',{length:64}).notNull().unique(),
 version:integer('version').notNull().default(0),
 snapshot:jsonb('snapshot').notNull(),
 createdAt:timestamp('created_at',{withTimezone:true}).notNull().defaultNow(),
 updatedAt:timestamp('updated_at',{withTimezone:true}).notNull().defaultNow(),
},t=>[check('btv_version_nonnegative',sql`${t.version}>=0`)]);
export const btvEvents=pgTable('btv_events',{
 id:uuid('id').primaryKey(),accountId:uuid('account_id').notNull().references(()=>btvAccounts.id),
 petId:uuid('pet_id'),kind:text('kind').notNull(),occurredMs:bigint('occurred_ms',{mode:'number'}).notNull(),data:jsonb('data').notNull()
},t=>[index('btv_events_account_time').on(t.accountId,t.occurredMs)]);
export const btvOperations=pgTable('btv_operations',{
 id:uuid('id').primaryKey(),accountId:uuid('account_id').notNull().references(()=>btvAccounts.id),
 digest:varchar('digest',{length:64}).notNull(),status:integer('status').notNull(),error:text('error'),createdAt:timestamp('created_at',{withTimezone:true}).notNull().defaultNow()
},t=>[index('btv_operations_account').on(t.accountId)]);
export const btvDeviceCredentials=pgTable('btv_device_credentials',{
 credentialHash:varchar('credential_hash',{length:64}).primaryKey(),
 accountId:uuid('account_id').notNull().references(()=>btvAccounts.id),
 createdAt:timestamp('created_at',{withTimezone:true}).notNull().defaultNow(),
 expiresAt:timestamp('expires_at',{withTimezone:true}).notNull().default(sql`now()+interval '30 days'`)
},t=>[index('btv_device_account').on(t.accountId),check('btv_device_credentials_credential_hash_check',sql`${t.credentialHash} ~ '^[a-f0-9]{64}$'`)]);
export const btvWalletLinks=pgTable('btv_wallet_links',{
 accountId:uuid('account_id').primaryKey().references(()=>btvAccounts.id),
 siteUserId:uuid('site_user_id').notNull().unique().references(()=>users.id),
 linkedAt:timestamp('linked_at',{withTimezone:true}).notNull().defaultNow()
});
export const btvPairCodes=pgTable('btv_pair_codes',{
 accountId:uuid('account_id').primaryKey().references(()=>btvAccounts.id),
 codeHash:varchar('code_hash',{length:64}).notNull().unique(),
 createdAt:timestamp('created_at',{withTimezone:true}).notNull().defaultNow(),
 expiresAt:timestamp('expires_at',{withTimezone:true}).notNull(),
 consumedAt:timestamp('consumed_at',{withTimezone:true})
},t=>[check('btv_pair_codes_code_hash_check',sql`${t.codeHash} ~ '^[a-f0-9]{64}$'`),check('btv_pair_codes_check',sql`${t.expiresAt}>${t.createdAt} AND ${t.expiresAt}<=${t.createdAt}+interval '10 minutes'`)]);
export const btvBoostIntents=pgTable('btv_boost_intents',{
 id:uuid('id').primaryKey(),accountId:uuid('account_id').notNull().references(()=>btvAccounts.id),
 petId:uuid('pet_id').notNull(),activityId:uuid('activity_id').notNull(),action:varchar('action',{length:8}).notNull(),
 payer:varchar('payer',{length:44}).notNull(),mint:varchar('mint',{length:44}).notNull(),recipient:varchar('recipient',{length:44}).notNull(),
 amountAtomic:numeric('amount_atomic',{precision:20,scale:0}).notNull(),decimals:integer('decimals').notNull(),usdCents:integer('usd_cents').notNull(),
 priceUsd:text('price_usd').notNull(),priceObservedMs:bigint('price_observed_ms',{mode:'number'}).notNull(),issuedMs:bigint('issued_ms',{mode:'number'}).notNull(),expiresMs:bigint('expires_ms',{mode:'number'}).notNull(),
 memo:varchar('memo',{length:100}).notNull().unique(),state:varchar('state',{length:20}).notNull().default('open'),createdAt:timestamp('created_at',{withTimezone:true}).notNull().defaultNow()
},t=>[
 unique('btv_boost_intents_account_id_id_key').on(t.accountId,t.id),
 uniqueIndex('btv_boost_one_open').on(t.accountId,t.petId,t.activityId).where(sql`${t.state}='open'`),
 index('btv_boost_account_time').on(t.accountId,t.createdAt),
 check('btv_boost_intents_action_check',sql`${t.action} IN ('half','instant')`),
 check('btv_boost_intents_amount_atomic_check',sql`${t.amountAtomic}>0 AND ${t.amountAtomic}<=18446744073709551615`),
 check('btv_boost_intents_decimals_check',sql`${t.decimals} BETWEEN 0 AND 12`),
 check('btv_boost_intents_check',sql`(${t.action}='half' AND ${t.usdCents}=150) OR (${t.action}='instant' AND ${t.usdCents}=300)`),
 check('btv_boost_intents_price_usd_check',sql`char_length(${t.priceUsd}) BETWEEN 1 AND 64`),
 check('btv_boost_intents_price_observed_ms_check',sql`${t.priceObservedMs}>0`),
 check('btv_boost_intents_check1',sql`${t.issuedMs}>=${t.priceObservedMs}`),
 check('btv_boost_intents_check2',sql`${t.expiresMs}>${t.issuedMs} AND ${t.expiresMs}-${t.issuedMs}<=120000`),
 check('btv_boost_intents_memo_check',sql`${t.memo}='BTV-BOOST:'||${t.id}::text`),
 check('btv_boost_intents_state_check',sql`${t.state} IN ('open','expired','applied','review_required')`)
]);
export const btvBoostReceipts=pgTable('btv_boost_receipts',{
 signature:varchar('signature',{length:88}).primaryKey(),accountId:uuid('account_id').notNull(),intentId:uuid('intent_id').notNull().unique(),
 amountAtomic:numeric('amount_atomic',{precision:20,scale:0}).notNull(),blockTime:bigint('block_time',{mode:'number'}).notNull(),status:varchar('status',{length:20}).notNull(),
 verifiedAt:timestamp('verified_at',{withTimezone:true}).notNull().defaultNow()
},t=>[
 foreignKey({name:'btv_boost_receipts_account_id_intent_id_fkey',columns:[t.accountId,t.intentId],foreignColumns:[btvBoostIntents.accountId,btvBoostIntents.id]}),
 check('btv_boost_receipts_signature_check',sql`${t.signature} ~ '^[1-9A-HJ-NP-Za-km-z]{80,88}$'`),
 check('btv_boost_receipts_amount_atomic_check',sql`${t.amountAtomic}>0 AND ${t.amountAtomic}<=18446744073709551615`),
 check('btv_boost_receipts_block_time_check',sql`${t.blockTime}>0`),
 check('btv_boost_receipts_status_check',sql`${t.status} IN ('applied','review_required')`)
]);
