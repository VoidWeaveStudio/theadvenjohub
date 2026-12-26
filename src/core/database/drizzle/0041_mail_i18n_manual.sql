ALTER TABLE "mail_messages" ADD COLUMN IF NOT EXISTS "subject_key" varchar(80);
ALTER TABLE "mail_messages" ADD COLUMN IF NOT EXISTS "body_key" varchar(80);
ALTER TABLE "mail_messages" ADD COLUMN IF NOT EXISTS "body_vars" jsonb;
