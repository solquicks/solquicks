-- What we take from an order, fixed when the price is quoted.
--
-- Stored on the row rather than worked out at settlement, because the rate
-- and our wallet could both change between the two, and the customer must be
-- checked against the terms they were shown. NULL means an order quoted
-- before this existed: the whole total goes to pay_to, as it always did.
--
-- fee_usdc  our share, in micro-USDC (six decimals), already floored
-- fee_to    the wallet it goes to, written down so settlement never re-reads
--           TREASURY_WALLET
-- fee_taken what actually arrived: the amount for a split that was paid in
--           full, 0 where the creator was paid the whole total and we took
--           nothing. NULL until the order settles.
ALTER TABLE bookings ADD COLUMN fee_usdc INTEGER;
ALTER TABLE bookings ADD COLUMN fee_to TEXT;
ALTER TABLE bookings ADD COLUMN fee_taken INTEGER;

ALTER TABLE bundles ADD COLUMN fee_usdc INTEGER;
ALTER TABLE bundles ADD COLUMN fee_to TEXT;
ALTER TABLE bundles ADD COLUMN fee_taken INTEGER;

ALTER TABLE banner_bookings ADD COLUMN fee_usdc INTEGER;
ALTER TABLE banner_bookings ADD COLUMN fee_to TEXT;
ALTER TABLE banner_bookings ADD COLUMN fee_taken INTEGER;

ALTER TABLE cart_groups ADD COLUMN fee_usdc INTEGER;
ALTER TABLE cart_groups ADD COLUMN fee_to TEXT;
ALTER TABLE cart_groups ADD COLUMN fee_taken INTEGER;

-- What we owe a buyer back.
--
-- A payment that lands after its hold ended, for a slot already given away,
-- is refunded. With a split, two wallets hold that money: the creator returns
-- their 99% and we return the share we actually received. The worker holds no
-- key and sends nothing -- this is the list of what is owed, so it can be
-- sent by hand and marked returned only once it is on chain.
CREATE TABLE IF NOT EXISTS refunds_owed (
  ref TEXT PRIMARY KEY,          -- the order's ref: one debt per order, ever
  kind TEXT NOT NULL,            -- booking | cart | bundle | banner
  site_slug TEXT,
  buyer TEXT NOT NULL,           -- the wallet that paid, and is owed it back
  reference TEXT,                -- the order's reference key, for finding the payment
  usdc INTEGER NOT NULL,         -- micro-USDC we received and owe back
  signature TEXT,                -- the payment that created the debt
  created_at INTEGER NOT NULL,
  returned_at INTEGER,
  returned_signature TEXT
);
CREATE INDEX IF NOT EXISTS refunds_owed_open ON refunds_owed (returned_at, created_at);
