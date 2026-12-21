-- Moon Rangers shop and ranked (2026-12-16). NOT APPLIED. Run once, before the
-- worker build that adds /api/game/shop/* and /api/game/ranked/* is deployed:
--
--   cd worker && npx wrangler d1 execute solquicks-points --remote --yes --file migrations/008-game-shop-and-ranked.sql
--
-- New tables only, all IF NOT EXISTS: safe to run twice, touches no existing data.

-- Moon Rangers shop (migrations/008). One row per skin a wallet owns; the
-- primary key is what stops a skin being bought twice.
CREATE TABLE IF NOT EXISTS game_shop_owned (
  wallet TEXT NOT NULL,
  item_id TEXT NOT NULL,
  price INTEGER NOT NULL,
  bought_at INTEGER NOT NULL,
  PRIMARY KEY (wallet, item_id));

-- Moon Rangers ranked (migrations/008). Elo rating per wallet; every result
-- row is keyed on (match, wallet) so a replayed report never counts twice.
CREATE TABLE IF NOT EXISTS game_ranked (
  wallet TEXT PRIMARY KEY,
  rating INTEGER NOT NULL DEFAULT 1000,
  wins INTEGER NOT NULL DEFAULT 0,
  losses INTEGER NOT NULL DEFAULT 0,
  matches INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS game_ranked_rating ON game_ranked(rating DESC);
CREATE TABLE IF NOT EXISTS game_ranked_results (
  match_id TEXT NOT NULL,
  wallet TEXT NOT NULL,
  team TEXT NOT NULL,
  won INTEGER NOT NULL,
  delta INTEGER NOT NULL,
  rating_after INTEGER NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (match_id, wallet));
