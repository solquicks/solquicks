-- A creator's own rate card.
--
-- Until a site has rows here it sells no services at all: /api/booking/types
-- answers with an empty card rather than falling back to solquicks's own. A
-- creator who has not set their prices must never be quietly selling mine at
-- my prices into their wallet.
--
-- `ref` is what the page and a hold use to name a service, and it is unique
-- per site rather than globally, so two creators may both have a "space".
CREATE TABLE IF NOT EXISTS site_services (
  id TEXT PRIMARY KEY,
  site_slug TEXT NOT NULL,
  ref TEXT NOT NULL,
  name TEXT NOT NULL,
  -- 'slot' picks a time, 'async' is agreed afterwards, 'enquiry' takes no money
  mode TEXT NOT NULL,
  minutes INTEGER NOT NULL DEFAULT 60,
  price_usd REAL NOT NULL,
  blurb TEXT,
  includes TEXT NOT NULL DEFAULT '[]',
  active INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_site_services_ref ON site_services(site_slug, ref);
CREATE INDEX IF NOT EXISTS idx_site_services_site ON site_services(site_slug, active, sort);
