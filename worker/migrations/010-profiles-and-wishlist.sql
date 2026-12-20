-- Profiles, so somebody can join the community with an email and no wallet,
-- and the community wishlist that hangs off them.
--
-- A profile may carry a wallet, an email, or both. Nobody is forced to give an
-- email, but a wishlist item cannot work without one: the only way to ask a
-- member for a delivery address at the moment somebody buys for them is to
-- write to them. So an email, verified, is what a wishlist needs - not what a
-- profile needs.
CREATE TABLE IF NOT EXISTS profiles (
  id          TEXT PRIMARY KEY,
  wallet      TEXT,
  email       TEXT,
  email_ok    INTEGER NOT NULL DEFAULT 0,
  handle      TEXT,
  display     TEXT,
  bio         TEXT,
  site_slug   TEXT,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL
);
-- Partial, so many profiles may have no wallet and no email, but no two
-- profiles can share one. Without this, a second sign-in makes a second person.
CREATE UNIQUE INDEX IF NOT EXISTS profiles_wallet ON profiles(wallet) WHERE wallet IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS profiles_email  ON profiles(email)  WHERE email  IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS profiles_handle ON profiles(handle) WHERE handle IS NOT NULL;

-- Sign-in by email, kept apart from the wallet `sessions` table on purpose.
-- An email session proves an inbox, not a key, so it must never be able to
-- reach anything that moves money. Keeping the two tables separate means a
-- money path that asks getSession() can never be satisfied by an email login.
CREATE TABLE IF NOT EXISTS profile_sessions (
  token      TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL,
  expires    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS profile_sessions_profile ON profile_sessions(profile_id);

-- One-time codes for proving an address. The code itself is never stored, only
-- its hash, so a reader of this table cannot sign in as anybody.
CREATE TABLE IF NOT EXISTS email_codes (
  id         TEXT PRIMARY KEY,
  email      TEXT NOT NULL,
  code_hash  TEXT NOT NULL,
  profile_id TEXT,
  tries      INTEGER NOT NULL DEFAULT 0,
  used       INTEGER NOT NULL DEFAULT 0,
  expires    INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS email_codes_email ON email_codes(email, created_at);

-- An item someone would like bought for them. Only a country and a postal code
-- live here: that is all SP3ND needs to price a product and say whether it can
-- be delivered at all, and a postal code is not a home. The street address is
-- asked for by email at the moment of purchase, used once, and not kept.
CREATE TABLE IF NOT EXISTS wishlist_items (
  id          TEXT PRIMARY KEY,
  profile_id  TEXT NOT NULL,
  site_slug   TEXT,
  kind        TEXT NOT NULL DEFAULT 'community',
  url         TEXT NOT NULL,
  title       TEXT,
  note        TEXT,
  country     TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'open',
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS wishlist_items_site ON wishlist_items(site_slug, kind, status, created_at);
CREATE INDEX IF NOT EXISTS wishlist_items_profile ON wishlist_items(profile_id, status);
