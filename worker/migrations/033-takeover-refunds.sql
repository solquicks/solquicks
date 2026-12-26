-- What the last owner of a site owes customers whose orders a takeover
-- cancelled. Apply before deploying a Worker that reads it.

CREATE TABLE IF NOT EXISTS takeover_refunds (
  ref          TEXT PRIMARY KEY,
  kind         TEXT NOT NULL,
  site_slug    TEXT NOT NULL,
  -- who ran the site when the order was paid, and the wallet it was paid to
  owner_wallet TEXT NOT NULL,
  paid_to      TEXT NOT NULL,
  buyer        TEXT NOT NULL,
  -- micro-USDC, without our share: that part is in refunds_owed
  usdc         INTEGER NOT NULL,
  created_at   INTEGER NOT NULL,
  returned_at  INTEGER,
  returned_signature TEXT
);
CREATE INDEX IF NOT EXISTS takeover_refunds_owner ON takeover_refunds (owner_wallet, returned_at);
-- One transaction closes one debt.
CREATE UNIQUE INDEX IF NOT EXISTS takeover_refunds_sig
  ON takeover_refunds (returned_signature) WHERE returned_signature IS NOT NULL;
CREATE INDEX IF NOT EXISTS bookings_site ON bookings (site_slug, created_at);
