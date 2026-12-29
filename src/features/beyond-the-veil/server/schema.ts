import {pgTable,uuid,varchar,integer,jsonb,timestamp,bigint,text,index,check} from 'drizzle-orm/pg-core';
import {sql} from 'drizzle-orm';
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
