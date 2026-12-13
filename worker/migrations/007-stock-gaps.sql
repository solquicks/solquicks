-- Step 7 (finance tools, 2026-12-11). NOT APPLIED. Run once, before the worker
-- build 'finance-tools-2026-12-11' is deployed:
--
--   cd worker && npx wrangler d1 execute solquicks-points --remote --yes --file migrations/007-stock-gaps.sql
--
-- Safe to run twice.
CREATE TABLE IF NOT EXISTS stock_gaps (ts INTEGER NOT NULL, mint TEXT NOT NULL, gap_bps REAL NOT NULL, token_price REAL NOT NULL, stock_price REAL NOT NULL, market_open INTEGER NOT NULL, PRIMARY KEY (mint, ts));
