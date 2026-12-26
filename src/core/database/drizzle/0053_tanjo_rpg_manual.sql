BEGIN;
CREATE TABLE tanjo_rpg_players (
 user_id uuid PRIMARY KEY REFERENCES users(id), revision bigint NOT NULL DEFAULT 0 CONSTRAINT tanjo_rpg_players_revision_check CHECK (revision BETWEEN 0 AND 9007199254740991),
 state jsonb NOT NULL CONSTRAINT tanjo_rpg_players_state_check CHECK (jsonb_typeof(state)='object' AND state ? 'schema' AND state->'schema'='1'::jsonb), created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE tanjo_rpg_operations (
 user_id uuid NOT NULL REFERENCES tanjo_rpg_players(user_id), operation_id uuid NOT NULL, request_hash varchar(64) NOT NULL CONSTRAINT tanjo_rpg_operations_hash_check CHECK(request_hash ~ '^[0-9a-f]{64}$'),
 revision bigint NOT NULL CONSTRAINT tanjo_rpg_operations_revision_check CHECK(revision BETWEEN 1 AND 9007199254740991), action_type varchar(32) NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(user_id,operation_id)
);
CREATE TABLE tanjo_rpg_mail (
 id uuid PRIMARY KEY,user_id uuid NOT NULL REFERENCES tanjo_rpg_players(user_id), event_key varchar(120) NOT NULL, kind varchar(32) NOT NULL,
 payload jsonb NOT NULL CONSTRAINT tanjo_rpg_mail_payload_check CHECK(jsonb_typeof(payload)='object'), claimed boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX tanjo_rpg_mail_once ON tanjo_rpg_mail(user_id,event_key);
CREATE INDEX tanjo_rpg_mail_owner ON tanjo_rpg_mail(user_id,created_at DESC,id DESC);
CREATE TABLE tanjo_rpg_market (
 id uuid PRIMARY KEY, seller_id uuid NOT NULL REFERENCES tanjo_rpg_players(user_id), buyer_id uuid REFERENCES tanjo_rpg_players(user_id),
 item varchar(32) NOT NULL CONSTRAINT tanjo_rpg_market_item_check CHECK(item ~ '^(xp_core|core:(fire|water|earth|air|light|shadow|lightning|arcane):[0-3])$'),
 qty integer NOT NULL CONSTRAINT tanjo_rpg_market_qty_check CHECK(qty BETWEEN 1 AND 100), price integer NOT NULL CONSTRAINT tanjo_rpg_market_price_check CHECK(price BETWEEN 1 AND 1000000),
 status varchar(12) NOT NULL DEFAULT 'open' CONSTRAINT tanjo_rpg_market_status_check CHECK(status IN ('open','sold','cancelled')), created_at timestamptz NOT NULL DEFAULT now(), settled_at timestamptz,
 CONSTRAINT tanjo_rpg_market_owner_check CHECK (buyer_id IS DISTINCT FROM seller_id), CONSTRAINT tanjo_rpg_market_sale_check CHECK ((status='sold')=(buyer_id IS NOT NULL)), CONSTRAINT tanjo_rpg_market_settled_check CHECK ((status='open')=(settled_at IS NULL))
);
CREATE INDEX tanjo_rpg_market_open ON tanjo_rpg_market(created_at DESC,id) WHERE status='open';
CREATE INDEX tanjo_rpg_market_seller ON tanjo_rpg_market(seller_id,status);
COMMIT;
