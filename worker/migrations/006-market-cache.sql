-- Step 6 (market data, 2026-12-07). NOT APPLIED. Run once, before the worker
-- build 'market-data-2026-12-07' is deployed:
--
--   cd worker && npx wrangler d1 execute solquicks-points --remote --yes --file migrations/006-market-cache.sql
--
-- Safe to run twice.
CREATE TABLE IF NOT EXISTS market_cache (k TEXT PRIMARY KEY, body TEXT NOT NULL, fetched_at INTEGER NOT NULL);
