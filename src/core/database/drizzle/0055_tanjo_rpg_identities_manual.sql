BEGIN;
CREATE TABLE tanjo_rpg_identities (
 id uuid PRIMARY KEY,
 site_user_id uuid UNIQUE REFERENCES users(id),
 created_at timestamptz NOT NULL DEFAULT now(),
 linked_at timestamptz,
 CONSTRAINT tanjo_rpg_identity_link_check CHECK ((site_user_id IS NULL)=(linked_at IS NULL))
);
INSERT INTO tanjo_rpg_identities(id,site_user_id,created_at,linked_at)
 SELECT user_id,user_id,created_at,created_at FROM tanjo_rpg_players;
ALTER TABLE tanjo_rpg_players DROP CONSTRAINT tanjo_rpg_players_user_id_fkey;
ALTER TABLE tanjo_rpg_players ADD CONSTRAINT tanjo_rpg_players_identity_fkey FOREIGN KEY(user_id) REFERENCES tanjo_rpg_identities(id);
CREATE TABLE tanjo_rpg_guest_sessions (
 token_hash varchar(64) PRIMARY KEY CONSTRAINT tanjo_rpg_guest_token_check CHECK(token_hash ~ '^[a-f0-9]{64}$'),
 identity_id uuid NOT NULL UNIQUE REFERENCES tanjo_rpg_identities(id),
 created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL,
 CONSTRAINT tanjo_rpg_guest_expiry_check CHECK(expires_at>created_at)
);
COMMIT;
