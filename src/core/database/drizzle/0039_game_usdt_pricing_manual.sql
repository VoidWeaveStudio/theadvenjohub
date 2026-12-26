ALTER TABLE "games" ADD COLUMN IF NOT EXISTS "price_currency" varchar(8) DEFAULT 'tnj' NOT NULL;
ALTER TABLE "games" ADD COLUMN IF NOT EXISTS "price_usd_cents" integer DEFAULT 0 NOT NULL;
