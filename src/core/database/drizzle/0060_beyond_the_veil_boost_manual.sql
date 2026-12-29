BEGIN;
CREATE TABLE btv_boost_intents (
 id uuid PRIMARY KEY,
 account_id uuid NOT NULL REFERENCES btv_accounts(id),
 pet_id uuid NOT NULL,
 activity_id uuid NOT NULL,
 action varchar(8) NOT NULL CHECK (action IN ('half','instant')),
 payer varchar(44) NOT NULL,
 mint varchar(44) NOT NULL,
 recipient varchar(44) NOT NULL,
 amount_atomic numeric(20,0) NOT NULL CHECK (amount_atomic > 0 AND amount_atomic <= 18446744073709551615),
 decimals integer NOT NULL CHECK (decimals BETWEEN 0 AND 12),
 usd_cents integer NOT NULL CHECK ((action='half' AND usd_cents=150) OR (action='instant' AND usd_cents=300)),
 price_usd text NOT NULL CHECK (char_length(price_usd) BETWEEN 1 AND 64),
 price_observed_ms bigint NOT NULL CHECK (price_observed_ms > 0),
 issued_ms bigint NOT NULL CHECK (issued_ms >= price_observed_ms),
 expires_ms bigint NOT NULL CHECK (expires_ms > issued_ms AND expires_ms-issued_ms <= 120000),
 memo varchar(100) NOT NULL UNIQUE CHECK (memo='BTV-BOOST:'||id::text),
 state varchar(20) NOT NULL DEFAULT 'open' CHECK (state IN ('open','expired','applied','review_required')),
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (account_id,id)
);
CREATE UNIQUE INDEX btv_boost_one_open ON btv_boost_intents(account_id,pet_id,activity_id) WHERE state='open';
CREATE INDEX btv_boost_account_time ON btv_boost_intents(account_id,created_at);
CREATE TABLE btv_boost_receipts (
 signature varchar(88) PRIMARY KEY CHECK (signature ~ '^[1-9A-HJ-NP-Za-km-z]{80,88}$'),
 account_id uuid NOT NULL,
 intent_id uuid NOT NULL UNIQUE,
 amount_atomic numeric(20,0) NOT NULL CHECK (amount_atomic > 0 AND amount_atomic <= 18446744073709551615),
 block_time bigint NOT NULL CHECK (block_time > 0),
 status varchar(20) NOT NULL CHECK (status IN ('applied','review_required')),
 verified_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY (account_id,intent_id) REFERENCES btv_boost_intents(account_id,id)
);
CREATE TRIGGER hub_signature AFTER INSERT OR UPDATE OF signature ON btv_boost_receipts FOR EACH ROW EXECUTE FUNCTION hub_claim_receipt('signature','intent_id');
REVOKE ALL ON btv_boost_intents,btv_boost_receipts FROM PUBLIC;
COMMIT;
