-- Community takeover: which token votes on a site, and the takeovers that have
-- happened. Nothing writes these while TAKEOVER_LIVE is off. Apply before
-- deploying a Worker that reads them.

CREATE TABLE IF NOT EXISTS site_tokens (
  site_slug     TEXT PRIMARY KEY,
  mint          TEXT NOT NULL,
  symbol        TEXT,
  decimals      INTEGER NOT NULL,
  -- which rules the owner accepted, who they were and when
  rules_version TEXT NOT NULL,
  accepted_by   TEXT NOT NULL,
  accepted_at   INTEGER NOT NULL,
  -- proposals numbered below this were there before the rules were accepted
  first_index   INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS site_takeovers (
  site_slug   TEXT NOT NULL,
  proposal    TEXT NOT NULL,
  pass_number INTEGER NOT NULL,
  old_wallet  TEXT NOT NULL,
  new_wallet  TEXT NOT NULL,
  -- when the last owner got the site, by a sale or an earlier takeover: null
  -- if it was always theirs
  owned_since INTEGER,
  opened_at   INTEGER NOT NULL,
  passed_at   INTEGER NOT NULL,
  applied_at  INTEGER NOT NULL,
  PRIMARY KEY (site_slug, proposal)
);

-- The last pass applied, so each one happens once and in order.
ALTER TABLE sites ADD COLUMN takeover_pass INTEGER;
-- Bookings made before this belong to somebody else's customers.
ALTER TABLE sites ADD COLUMN taken_over_at INTEGER;
