-- Somebody buying an item off the community wishlist.
--
-- The order of events is the whole point: a buyer claims an item, the member
-- it belongs to is asked by email for a delivery address, SP3ND prices it for
-- real with that address, and only then is the buyer asked to pay. Nobody is
-- ever out of pocket for a parcel that cannot be delivered, and the site never
-- holds money it might have to give back.
--
-- No home address is stored here. The member's street address is posted
-- straight on to SP3ND in the same request it arrives in, and what comes back
-- is an order id. `pay_to` below is SP3ND's USDC wallet for this order - a
-- payment destination, not anybody's home.
CREATE TABLE IF NOT EXISTS wishlist_claims (
  id            TEXT PRIMARY KEY,
  item_id       TEXT NOT NULL,
  site_slug     TEXT,
  buyer_profile TEXT NOT NULL,
  buyer_wallet  TEXT,
  -- asking   - waiting on the member for a delivery address
  -- reviewing- SP3ND's team is quoting it by hand; a normal state, not a fault
  -- quoted   - SP3ND has priced it; the buyer owes this exact amount
  -- paid     - the buyer's payment landed and SP3ND was told
  -- lapsed   - the member never answered, so the item went back on the list
  -- cancelled- the buyer backed out
  -- failed   - SP3ND could not deliver to that address; nobody paid anything
  status        TEXT NOT NULL DEFAULT 'asking',
  ask_hash      TEXT,
  ask_expires   INTEGER,
  cart_id       TEXT,
  order_id      TEXT,
  order_number  TEXT,
  -- Cents, because SP3ND prices to the cent and a float would not survive the
  -- trip. The fee is this site's cut, worked out from the total SP3ND set.
  total_cents   INTEGER,
  fee_cents     INTEGER,
  currency      TEXT,
  pay_to        TEXT,
  memo          TEXT,
  signature     TEXT,
  failure       TEXT,
  created_at    INTEGER NOT NULL,
  updated_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS wishlist_claims_item ON wishlist_claims(item_id, status);
CREATE INDEX IF NOT EXISTS wishlist_claims_buyer ON wishlist_claims(buyer_profile, status);
-- One live claim per item, so two buyers cannot both be told it is theirs.
CREATE UNIQUE INDEX IF NOT EXISTS wishlist_claims_open ON wishlist_claims(item_id)
  WHERE status IN ('asking', 'reviewing', 'quoted');
