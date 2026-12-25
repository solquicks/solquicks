-- Creator checkout: orders, codes, and what a paid order entitles somebody to.
-- Nothing reads or writes these until CHECKOUT_LIVE is "true".

CREATE TABLE IF NOT EXISTS plan_orders (
  ref TEXT PRIMARY KEY,
  account_wallet TEXT NOT NULL,
  plan TEXT NOT NULL,
  batch INTEGER NOT NULL,
  -- micro-USDC, fixed when the order was quoted
  list_units INTEGER NOT NULL,
  discount_units INTEGER NOT NULL DEFAULT 0,
  total_units INTEGER NOT NULL,
  code TEXT,
  reference TEXT NOT NULL UNIQUE,
  pay_to TEXT NOT NULL,
  -- held, paid, refunded, lapsed
  status TEXT NOT NULL,
  hold_until INTEGER NOT NULL,
  signature TEXT UNIQUE,
  -- the wallet the USDC left, which is who a refund goes to
  paid_from TEXT,
  agreement_version TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  paid_at INTEGER,
  checked_at INTEGER,
  -- the last payment carrying this reference that was read and dealt with
  read_to TEXT,
  -- 1 while there is more on it than we have read, which keeps it watched
  behind INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS plan_orders_wallet ON plan_orders (account_wallet, created_at);
CREATE INDEX IF NOT EXISTS plan_orders_status ON plan_orders (status, hold_until);
CREATE INDEX IF NOT EXISTS plan_orders_code ON plan_orders (code) WHERE code IS NOT NULL;
CREATE INDEX IF NOT EXISTS plan_orders_created ON plan_orders (created_at);

-- source_ref is UNIQUE: one order, or one burn, can never entitle twice.
CREATE TABLE IF NOT EXISTS entitlements (
  id TEXT PRIMARY KEY,
  wallet TEXT NOT NULL,
  plan TEXT NOT NULL,
  source TEXT NOT NULL,
  source_ref TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  spent_by_site TEXT,
  spent_at INTEGER,
  voided_at INTEGER,
  void_mark TEXT
);
CREATE INDEX IF NOT EXISTS entitlements_wallet ON entitlements (wallet);

-- plans is stored as ,pro,fox, so one plan's name can be matched whole.
CREATE TABLE IF NOT EXISTS checkout_codes (
  code TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  off_units INTEGER,
  plans TEXT NOT NULL,
  max_uses INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  disabled_at INTEGER,
  note TEXT,
  created_at INTEGER NOT NULL
);

-- A site's plan. swap_pct stays at 25 for everyone until that is changed on
-- purpose. Existing sites keep a NULL plan.
ALTER TABLE sites ADD COLUMN plan TEXT;
ALTER TABLE sites ADD COLUMN swap_pct INTEGER NOT NULL DEFAULT 25;
ALTER TABLE sites ADD COLUMN renewals_included_until INTEGER;
