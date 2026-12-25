-- Buying a creator's domain. Nothing writes these until DOMAINS_LIVE is "true".
-- Needs 028. Apply before deploying a Worker that reads them: a plan refund
-- looks here to see whether a domain was bought with it.

ALTER TABLE plan_orders ADD COLUMN domain_name TEXT;
-- what the creator pays for it, in micro-USDC, already inside total_units
ALTER TABLE plan_orders ADD COLUMN domain_units INTEGER NOT NULL DEFAULT 0;
ALTER TABLE plan_orders ADD COLUMN domain_renewal_cents INTEGER;

CREATE TABLE IF NOT EXISTS domain_purchases (
  id TEXT PRIMARY KEY,
  -- one purchase for each paid order
  plan_ref TEXT NOT NULL UNIQUE,
  account_wallet TEXT NOT NULL,
  name TEXT NOT NULL,
  -- US cents, as quoted to the creator
  price_cents INTEGER NOT NULL,
  renewal_cents INTEGER NOT NULL,
  -- waiting, approved, buying, bought, refused, failed, unknown, returned, cancelled
  state TEXT NOT NULL,
  approved_until INTEGER,
  buying_at INTEGER,
  order_id TEXT,
  -- a short code only. Never a message: an error can repeat what was typed.
  error_code TEXT,
  bought_at INTEGER,
  checked_at INTEGER,
  created_at INTEGER NOT NULL
);
-- One live purchase of a name, whoever asked for it.
CREATE UNIQUE INDEX IF NOT EXISTS domain_purchases_name
  ON domain_purchases (name) WHERE state IN ('buying', 'unknown', 'bought');
CREATE INDEX IF NOT EXISTS domain_purchases_state ON domain_purchases (state, created_at);
CREATE INDEX IF NOT EXISTS domain_purchases_wallet ON domain_purchases (account_wallet, created_at);
CREATE INDEX IF NOT EXISTS domain_purchases_spent ON domain_purchases (buying_at);
