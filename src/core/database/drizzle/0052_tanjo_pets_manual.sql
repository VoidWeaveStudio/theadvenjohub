BEGIN;
CREATE TABLE tanjo_pet_players (
 user_id uuid PRIMARY KEY REFERENCES users(id),
 revision bigint NOT NULL DEFAULT 0 CHECK (revision >= 0 AND revision <= 9007199254740991),
 active_companion_id uuid,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE tanjo_pet_companions (
 id uuid PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES tanjo_pet_players(user_id),
 species integer NOT NULL CHECK (species BETWEEN 1 AND 20),
 selection jsonb NOT NULL CHECK (jsonb_typeof(selection) = 'object'),
 name varchar(96),
 name_mode varchar(12),
 progress jsonb NOT NULL CHECK (jsonb_typeof(progress) = 'object' AND NOT (progress ? 'mail') AND NOT (progress ? 'dev')),
 level100_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT tanjo_pet_companion_owner UNIQUE (user_id,id),
 CONSTRAINT tanjo_pet_name_mode CHECK ((name IS NULL AND name_mode IS NULL) OR (name IS NOT NULL AND name_mode IN ('canonical','custom') AND char_length(name) BETWEEN 1 AND 24))
);
ALTER TABLE tanjo_pet_players ADD CONSTRAINT tanjo_pet_active_owned FOREIGN KEY (user_id,active_companion_id) REFERENCES tanjo_pet_companions(user_id,id);
CREATE INDEX tanjo_pet_companions_owner_time ON tanjo_pet_companions(user_id,created_at,id);
CREATE TABLE tanjo_pet_mail (
 id uuid PRIMARY KEY,
 user_id uuid NOT NULL,
 companion_id uuid NOT NULL,
 internal_id varchar(90) NOT NULL,
 message jsonb NOT NULL CHECK (jsonb_typeof(message) = 'object' AND NOT (message ? 'id')),
 read boolean NOT NULL DEFAULT false,
 claimed boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT tanjo_pet_mail_owner FOREIGN KEY (user_id,companion_id) REFERENCES tanjo_pet_companions(user_id,id),
 CONSTRAINT tanjo_pet_mail_once UNIQUE (companion_id,internal_id)
);
CREATE INDEX tanjo_pet_mail_order ON tanjo_pet_mail(user_id,companion_id,created_at DESC,id DESC);
CREATE TABLE tanjo_pet_summon_credits (
 companion_id uuid PRIMARY KEY,
 user_id uuid NOT NULL,
 earned_at timestamptz NOT NULL DEFAULT now(),
 consumed_at timestamptz,
 used_for_companion_id uuid UNIQUE,
 CONSTRAINT tanjo_pet_credit_source_owner FOREIGN KEY (user_id,companion_id) REFERENCES tanjo_pet_companions(user_id,id),
 CONSTRAINT tanjo_pet_credit_target_owner FOREIGN KEY (user_id,used_for_companion_id) REFERENCES tanjo_pet_companions(user_id,id),
 CONSTRAINT tanjo_pet_credit_consumption CHECK ((consumed_at IS NULL) = (used_for_companion_id IS NULL)),
 CONSTRAINT tanjo_pet_credit_distinct CHECK (used_for_companion_id IS DISTINCT FROM companion_id)
);
CREATE INDEX tanjo_pet_credits_open ON tanjo_pet_summon_credits(user_id,earned_at) WHERE consumed_at IS NULL;
CREATE TABLE tanjo_pet_operations (
 user_id uuid NOT NULL REFERENCES tanjo_pet_players(user_id),
 operation_id uuid NOT NULL,
 request_hash varchar(64) NOT NULL CHECK (request_hash ~ '^[0-9a-f]{64}$'),
 applied_revision bigint NOT NULL CHECK (applied_revision > 0 AND applied_revision <= 9007199254740991),
 action_type varchar(24) NOT NULL,
 event jsonb NOT NULL CHECK (jsonb_typeof(event) = 'object'),
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (user_id,operation_id)
);
CREATE INDEX tanjo_pet_operations_action ON tanjo_pet_operations(user_id,action_type,created_at DESC);
CREATE TABLE tanjo_pet_payment_intents (
 id uuid PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES tanjo_pet_players(user_id),
 payer varchar(44) NOT NULL,
 mint varchar(44) NOT NULL,
 recipient varchar(44) NOT NULL,
 amount_atomic numeric(20,0) NOT NULL CHECK (amount_atomic > 0 AND amount_atomic <= 18446744073709551615),
 decimals integer NOT NULL CHECK (decimals BETWEEN 0 AND 12),
 usd_cents integer NOT NULL CHECK (usd_cents = 1000),
 price_usd text NOT NULL CHECK (char_length(price_usd) BETWEEN 1 AND 64),
 price_observed_ms bigint NOT NULL CHECK (price_observed_ms > 0),
 issued_ms bigint NOT NULL CHECK (issued_ms >= price_observed_ms),
 expires_ms bigint NOT NULL CHECK (expires_ms > issued_ms AND expires_ms - issued_ms <= 180000),
 selection jsonb NOT NULL CHECK (jsonb_typeof(selection) = 'object'),
 memo varchar(100) NOT NULL UNIQUE,
 state varchar(12) NOT NULL DEFAULT 'open' CHECK (state IN ('open','verified','consumed')),
 used_for_companion_id uuid UNIQUE,
 created_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT tanjo_pet_payment_owner UNIQUE (user_id,id),
 CONSTRAINT tanjo_pet_payment_target_owner FOREIGN KEY (user_id,used_for_companion_id) REFERENCES tanjo_pet_companions(user_id,id),
 CONSTRAINT tanjo_pet_payment_consumption CHECK ((state = 'consumed') = (used_for_companion_id IS NOT NULL))
);
CREATE INDEX tanjo_pet_payments_owner_state ON tanjo_pet_payment_intents(user_id,state,created_at DESC);
CREATE TABLE tanjo_pet_payment_receipts (
 signature varchar(88) PRIMARY KEY CHECK (signature ~ '^[1-9A-HJ-NP-Za-km-z]{80,88}$'),
 user_id uuid NOT NULL,
 intent_id uuid NOT NULL UNIQUE,
 amount_atomic numeric(20,0) NOT NULL CHECK (amount_atomic > 0 AND amount_atomic <= 18446744073709551615),
 block_time bigint NOT NULL CHECK (block_time > 0),
 verified_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT tanjo_pet_receipt_owner FOREIGN KEY (user_id,intent_id) REFERENCES tanjo_pet_payment_intents(user_id,id)
);
COMMIT;
