-- A creator can be paid somewhere other than the wallet they sign in with.
--
-- sites.wallet stays the OWNER: it signs in, edits the site and moderates its
-- lists. payout_wallet is only ever a destination for money. Null is the
-- ordinary case and means the owner is paid, so every existing row keeps
-- behaving exactly as it did.
ALTER TABLE sites ADD COLUMN payout_wallet TEXT;

-- When ownership last moved. A stolen owner wallet must not be able to
-- redirect the money the same minute, so a payout change waits after an
-- ownership change even when no separate payout wallet is set.
ALTER TABLE sites ADD COLUMN owner_changed_at INTEGER;

-- A payout change that is waiting out its 24 hours.
--
-- Replacing a payout wallet that already exists is the dangerous direction:
-- whoever holds the current one may be about to lose their income, so they
-- get a day to notice and stop it. new_wallet null means going back to being
-- paid at the owner wallet.
CREATE TABLE IF NOT EXISTS payout_changes (
  id            TEXT PRIMARY KEY,
  site_slug     TEXT NOT NULL,
  new_wallet    TEXT,
  requested_by  TEXT NOT NULL,
  effective_at  INTEGER NOT NULL,
  applied_at    INTEGER,
  cancelled_at  INTEGER,
  created_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_payout_changes_due
  ON payout_changes(site_slug, applied_at, cancelled_at, effective_at);

-- Requests to change where the money goes get their own table, apart from the
-- ones that hand a whole site over.
--
-- Not a flag on payout_nonces, and not a prefix on the id. Two tables mean a
-- request raised for one of these can never be found by the endpoint for the
-- other -- the separation is in the shape of the data rather than in a string
-- comparison somebody can forget. new_wallet is nullable here because going
-- back to being paid at the owner wallet names nobody new.
CREATE TABLE IF NOT EXISTS payee_nonces (
  nonce       TEXT PRIMARY KEY,
  site_slug   TEXT NOT NULL,
  owner       TEXT NOT NULL,
  new_wallet  TEXT,
  expires     INTEGER NOT NULL,
  used_at     INTEGER
);
CREATE INDEX IF NOT EXISTS idx_payee_nonces_site ON payee_nonces(site_slug, expires);
