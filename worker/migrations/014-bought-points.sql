-- Bought Fox Points, counted apart from earned ones (2026-12-22). NOT APPLIED.
-- Run once, BEFORE the worker build that reads it is deployed:
--
--   cd worker && npx wrangler d1 execute solquicks-points --remote --yes --file migrations/014-bought-points.sql
--
-- The owner decided the points flip takes earned points only. `bought` is the
-- part of `points` that was paid for and not yet spent.

ALTER TABLE players ADD COLUMN bought INTEGER NOT NULL DEFAULT 0;

-- Anyone who had already bought points: count what they bought, up to what
-- they still hold.
UPDATE players SET bought = MIN(points,
  (SELECT COALESCE(SUM(p.points), 0) FROM point_purchases p WHERE p.wallet = players.wallet AND p.status = 'paid'))
WHERE wallet IN (SELECT wallet FROM point_purchases WHERE status = 'paid');
