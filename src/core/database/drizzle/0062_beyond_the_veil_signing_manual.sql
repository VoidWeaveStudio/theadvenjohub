BEGIN;
CREATE TABLE btv_boost_signings (
 intent_id uuid PRIMARY KEY,
 account_id uuid NOT NULL,
 lease_id uuid NOT NULL UNIQUE,
 device_hash varchar(64) NOT NULL CHECK (device_hash ~ '^[a-f0-9]{64}$'),
 signature varchar(88) UNIQUE CHECK (signature ~ '^[1-9A-HJ-NP-Za-km-z]{80,88}$'),
 state varchar(20) NOT NULL DEFAULT 'signing' CHECK (state IN ('signing','submitted','late_submitted','cancelled','expired','resolved')),
 created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL CHECK (expires_at=created_at+interval '5 minutes'),
 submitted_at timestamptz,
 updated_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(account_id,intent_id) REFERENCES btv_boost_intents(account_id,id),
 CHECK ((state IN ('submitted','late_submitted') AND signature IS NOT NULL AND submitted_at IS NOT NULL)
   OR (state IN ('signing','cancelled','expired') AND signature IS NULL AND submitted_at IS NULL)
   OR state='resolved')
);
CREATE UNIQUE INDEX btv_boost_one_signing ON btv_boost_signings(account_id) WHERE state IN ('signing','submitted');
CREATE INDEX btv_boost_signing_account_time ON btv_boost_signings(account_id,created_at);
REVOKE ALL ON btv_boost_signings FROM PUBLIC;
COMMIT;
