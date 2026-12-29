BEGIN;
CREATE TABLE btv_accounts (
 id uuid PRIMARY KEY,
 credential_hash varchar(64) NOT NULL UNIQUE,
 gate_hash varchar(64) NOT NULL UNIQUE,
 version integer NOT NULL DEFAULT 0 CHECK(version>=0),
 snapshot jsonb NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE btv_events (
 id uuid PRIMARY KEY,
 account_id uuid NOT NULL REFERENCES btv_accounts(id),
 pet_id uuid,
 kind text NOT NULL,
 occurred_ms bigint NOT NULL,
 data jsonb NOT NULL
);
CREATE INDEX btv_events_account_time ON btv_events(account_id,occurred_ms);
CREATE TABLE btv_operations (
 id uuid PRIMARY KEY,
 account_id uuid NOT NULL REFERENCES btv_accounts(id),
 digest varchar(64) NOT NULL,
 status integer NOT NULL,
 error text,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX btv_operations_account ON btv_operations(account_id);
REVOKE ALL ON btv_accounts,btv_events,btv_operations FROM PUBLIC;
COMMIT;
