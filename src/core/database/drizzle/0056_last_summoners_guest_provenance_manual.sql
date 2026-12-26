BEGIN;
ALTER TABLE tanjo_rpg_identities ADD COLUMN created_as_guest boolean NOT NULL DEFAULT false;
COMMIT;
