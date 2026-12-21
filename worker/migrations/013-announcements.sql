-- The owner's line to their community (2026-12-21). NOT APPLIED. Run once,
-- before the worker build that reads these is deployed:
--
--   cd worker && npx wrangler d1 execute solquicks-points --remote --yes --file migrations/013-announcements.sql
--
-- News, deals and promos posted by whoever owns a site, read by its members
-- in their profile. This is the thing that links a creator to their community
-- without going through somebody else's timeline.

CREATE TABLE IF NOT EXISTS announcements (
  id         TEXT PRIMARY KEY,
  -- Which storefront this was posted to. '' is the main site, so one index
  -- serves both and a creator's post can never leak onto another's page.
  site       TEXT NOT NULL DEFAULT '',
  -- 'news', 'deal' or 'promo'. Shown as a label, nothing more.
  kind       TEXT NOT NULL DEFAULT 'news',
  title      TEXT NOT NULL,
  body       TEXT NOT NULL,
  -- Whether it was also emailed, and how many it reached. Kept so the owner
  -- can see what actually went out rather than guessing.
  emailed    INTEGER NOT NULL DEFAULT 0,
  email_sent INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_announcements_site ON announcements(site, created_at DESC);

-- One timestamp per member rather than a row per message read. "Everything
-- before this is read" answers the unread count and the tinting in the list,
-- and costs one write when they open the tab instead of one per message.
ALTER TABLE profiles ADD COLUMN announcements_seen_at INTEGER;
