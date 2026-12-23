-- A creator's own merch.
--
-- This site's shop is one product read from store.fun's public feed, and the
-- buying happens over there. A creator's is the same idea: they list what they
-- sell and where it is bought. We do not take the payment, for them or for
-- ourselves, so this is a catalogue rather than a checkout.
--
-- The point of the table is that /api/store?site=... must never answer with
-- solquicks's plushie. A creator who has listed nothing has an empty shop.
CREATE TABLE IF NOT EXISTS site_products (
  id TEXT PRIMARY KEY,
  site_slug TEXT NOT NULL,
  ref TEXT NOT NULL,
  name TEXT NOT NULL,
  price_usdc REAL NOT NULL,
  -- where it is actually bought; null means "ask me"
  url TEXT,
  image TEXT,
  -- null means they do not count stock
  quantity INTEGER,
  sold INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_site_products_ref ON site_products(site_slug, ref);
CREATE INDEX IF NOT EXISTS idx_site_products_site ON site_products(site_slug, active, sort);
