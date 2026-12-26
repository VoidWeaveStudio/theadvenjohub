CREATE TABLE hub_orders (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES users(id),
 payer text NOT NULL,
 kind text NOT NULL CHECK (kind IN ('game','item')),
 target uuid NOT NULL,
 mint text NOT NULL,
 recipient text NOT NULL,
 decimals smallint NOT NULL CHECK (decimals BETWEEN 0 AND 12),
 price bigint NOT NULL CHECK (price>0),
 usd_cents bigint,
 amount_atomic numeric(20,0) NOT NULL CHECK (amount_atomic=price*power(10::numeric,decimals) AND amount_atomic<=18446744073709551615),
 issued_ms bigint NOT NULL,
 expires_ms bigint NOT NULL CHECK (expires_ms>issued_ms),
 status text NOT NULL DEFAULT 'quoted' CHECK (status IN ('quoted','submitted','expired','confirmed','refund_pending','refunded','failed')),
 signature text,
 delivered_id uuid,
 received_atomic numeric(20,0),
 fee_lamports bigint,
 block_time bigint,
 refund_signature text UNIQUE,
 updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK (status NOT IN ('confirmed','refund_pending','refunded') OR (signature IS NOT NULL AND received_atomic IS NOT NULL AND received_atomic=amount_atomic AND block_time IS NOT NULL)),
 CHECK (status<>'confirmed' OR delivered_id IS NOT NULL),
 CHECK (status<>'refunded' OR refund_signature IS NOT NULL)
);
CREATE UNIQUE INDEX hub_open_order ON hub_orders(user_id,kind,target) WHERE status IN ('quoted','submitted');
CREATE UNIQUE INDEX hub_settled_signature ON hub_orders(signature) WHERE received_atomic IS NOT NULL;
CREATE INDEX hub_orders_history ON hub_orders(user_id,issued_ms DESC);
CREATE TABLE hub_order_events (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 order_id uuid NOT NULL REFERENCES hub_orders(id),
 status text NOT NULL,
 recorded_at timestamptz NOT NULL DEFAULT now()
);
CREATE FUNCTION hub_record_event() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 INSERT INTO hub_order_events(order_id,status) VALUES(NEW.id,NEW.status);
 RETURN NEW;
END $$;
CREATE TRIGGER hub_order_event AFTER INSERT OR UPDATE OF status ON hub_orders FOR EACH ROW EXECUTE FUNCTION hub_record_event();
CREATE TABLE hub_receipts (
 signature text PRIMARY KEY,
 category text NOT NULL,
 source_id text NOT NULL,
 recorded_at timestamptz NOT NULL DEFAULT now()
);
CREATE FUNCTION hub_claim_receipt() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE sig text:=to_jsonb(NEW)->>TG_ARGV[0];
BEGIN
 IF sig IS NULL OR sig='' THEN RETURN NEW; END IF;
 IF TG_OP='UPDATE' AND (to_jsonb(OLD)->>TG_ARGV[0])=sig THEN RETURN NEW; END IF;
 INSERT INTO hub_receipts(signature,category,source_id) VALUES(sig,TG_TABLE_NAME||'.'||TG_ARGV[0],to_jsonb(NEW)->>TG_ARGV[1]);
 RETURN NEW;
END $$;
CREATE TRIGGER hub_tx_signature AFTER INSERT OR UPDATE OF tx_signature ON game_licenses FOR EACH ROW EXECUTE FUNCTION hub_claim_receipt('tx_signature','id');
INSERT INTO hub_receipts(signature,category,source_id) SELECT tx_signature,'game_licenses.tx_signature',id::text FROM game_licenses WHERE tx_signature IS NOT NULL AND tx_signature<>'';
CREATE TRIGGER hub_tx_signature AFTER INSERT OR UPDATE OF tx_signature ON marketplace_purchases FOR EACH ROW EXECUTE FUNCTION hub_claim_receipt('tx_signature','id');
INSERT INTO hub_receipts(signature,category,source_id) SELECT tx_signature,'marketplace_purchases.tx_signature',id::text FROM marketplace_purchases WHERE tx_signature IS NOT NULL AND tx_signature<>'';
CREATE TRIGGER hub_tx_signature AFTER INSERT OR UPDATE OF tx_signature ON marketplace_transactions FOR EACH ROW EXECUTE FUNCTION hub_claim_receipt('tx_signature','id');
INSERT INTO hub_receipts(signature,category,source_id) SELECT tx_signature,'marketplace_transactions.tx_signature',id::text FROM marketplace_transactions WHERE tx_signature IS NOT NULL AND tx_signature<>'';
CREATE TRIGGER hub_promo_code_purchase_tx AFTER INSERT OR UPDATE OF promo_code_purchase_tx ON factions FOR EACH ROW EXECUTE FUNCTION hub_claim_receipt('promo_code_purchase_tx','id');
INSERT INTO hub_receipts(signature,category,source_id) SELECT promo_code_purchase_tx,'factions.promo_code_purchase_tx',id::text FROM factions WHERE promo_code_purchase_tx IS NOT NULL AND promo_code_purchase_tx<>'';
CREATE TRIGGER hub_purchase_tx AFTER INSERT OR UPDATE OF purchase_tx ON faction_gates FOR EACH ROW EXECUTE FUNCTION hub_claim_receipt('purchase_tx','id');
INSERT INTO hub_receipts(signature,category,source_id) SELECT purchase_tx,'faction_gates.purchase_tx',id::text FROM faction_gates WHERE purchase_tx IS NOT NULL AND purchase_tx<>'';
CREATE TRIGGER hub_tx_signature AFTER INSERT OR UPDATE OF tx_signature ON trades FOR EACH ROW EXECUTE FUNCTION hub_claim_receipt('tx_signature','id');
INSERT INTO hub_receipts(signature,category,source_id) SELECT tx_signature,'trades.tx_signature',id::text FROM trades WHERE tx_signature IS NOT NULL AND tx_signature<>'';
CREATE TRIGGER hub_tx_signature AFTER INSERT OR UPDATE OF tx_signature ON shop_purchases FOR EACH ROW EXECUTE FUNCTION hub_claim_receipt('tx_signature','id');
INSERT INTO hub_receipts(signature,category,source_id) SELECT tx_signature,'shop_purchases.tx_signature',id::text FROM shop_purchases WHERE tx_signature IS NOT NULL AND tx_signature<>'';
CREATE TRIGGER hub_tx AFTER INSERT OR UPDATE OF tx ON influence_entries FOR EACH ROW EXECUTE FUNCTION hub_claim_receipt('tx','id');
INSERT INTO hub_receipts(signature,category,source_id) SELECT tx,'influence_entries.tx',id::text FROM influence_entries WHERE tx IS NOT NULL AND tx<>'';
CREATE TRIGGER hub_signature AFTER INSERT OR UPDATE OF signature ON tanjo_pet_payment_receipts FOR EACH ROW EXECUTE FUNCTION hub_claim_receipt('signature','intent_id');
INSERT INTO hub_receipts(signature,category,source_id) SELECT signature,'tanjo_pet_payment_receipts.signature',intent_id::text FROM tanjo_pet_payment_receipts WHERE signature IS NOT NULL AND signature<>'';
CREATE TRIGGER hub_creation_tx AFTER INSERT OR UPDATE OF creation_tx ON factions FOR EACH ROW EXECUTE FUNCTION hub_claim_receipt('creation_tx','id');
INSERT INTO hub_receipts(signature,category,source_id) SELECT creation_tx,'factions.creation_tx',id::text FROM factions WHERE creation_tx IS NOT NULL AND creation_tx<>'';
CREATE TRIGGER hub_refund AFTER UPDATE OF refund_signature ON hub_orders FOR EACH ROW EXECUTE FUNCTION hub_claim_receipt('refund_signature','id');
ALTER TABLE tanjo_rpg_identities ALTER COLUMN created_as_guest DROP NOT NULL;
UPDATE tanjo_rpg_identities SET created_as_guest=true WHERE site_user_id IS NULL AND created_as_guest=false;
UPDATE tanjo_rpg_identities SET created_as_guest=NULL WHERE site_user_id IS NOT NULL AND created_as_guest=false AND linked_at IS DISTINCT FROM created_at;
