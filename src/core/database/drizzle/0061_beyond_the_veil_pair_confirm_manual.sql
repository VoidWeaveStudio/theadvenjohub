BEGIN;
CREATE TABLE btv_link_requests (
 id uuid PRIMARY KEY,
 account_id uuid NOT NULL REFERENCES btv_accounts(id),
 pair_code_hash varchar(64) NOT NULL UNIQUE CHECK (pair_code_hash ~ '^[a-f0-9]{64}$'),
 site_user_id uuid NOT NULL REFERENCES users(id),
 wallet varchar(44) NOT NULL,
 match_code varchar(6) NOT NULL CHECK (match_code ~ '^[0-9]{6}$'),
 status varchar(12) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','rejected','claimed')),
 created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL CHECK (expires_at>created_at AND expires_at<=created_at+interval '10 minutes'),
 resolved_at timestamptz,
 claimed_at timestamptz
);
CREATE INDEX btv_link_requests_account ON btv_link_requests(account_id,expires_at);
REVOKE ALL ON btv_link_requests FROM PUBLIC;
COMMIT;
