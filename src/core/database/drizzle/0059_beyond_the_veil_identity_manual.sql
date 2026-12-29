BEGIN;
CREATE TABLE btv_device_credentials (
 credential_hash varchar(64) PRIMARY KEY CHECK (credential_hash ~ '^[a-f0-9]{64}$'),
 account_id uuid NOT NULL REFERENCES btv_accounts(id),
 created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL DEFAULT (now()+interval '30 days')
);
CREATE INDEX btv_device_account ON btv_device_credentials(account_id);
INSERT INTO btv_device_credentials(credential_hash,account_id) SELECT credential_hash,id FROM btv_accounts;
CREATE TABLE btv_wallet_links (
 account_id uuid PRIMARY KEY REFERENCES btv_accounts(id),
 site_user_id uuid NOT NULL UNIQUE REFERENCES users(id),
 linked_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE btv_pair_codes (
 account_id uuid PRIMARY KEY REFERENCES btv_accounts(id),
 code_hash varchar(64) NOT NULL UNIQUE CHECK (code_hash ~ '^[a-f0-9]{64}$'),
 created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL,
 consumed_at timestamptz,
 CHECK (expires_at > created_at AND expires_at <= created_at+interval '10 minutes')
);
REVOKE ALL ON btv_device_credentials,btv_wallet_links,btv_pair_codes FROM PUBLIC;
COMMIT;
