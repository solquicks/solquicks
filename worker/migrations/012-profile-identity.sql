-- The profile becomes the member hub (2026-12-21). NOT APPLIED. Run once,
-- before the worker build that reads these columns is deployed:
--
--   cd worker && npx wrangler d1 execute solquicks-points --remote --yes --file migrations/012-profile-identity.sql
--
-- New columns only, all with defaults, so every existing profile stays valid
-- and nothing has to be backfilled.
--
-- `display` is deliberately left in place and stops being written. A member
-- needs one name, not two - the handle is it - but dropping a column in D1
-- means rebuilding the table, which is not worth the risk for a field that
-- costs nothing to ignore.

-- Where the picture comes from. `kind` is 'nft' or 'upload', and tells the
-- daily job which pictures are worth re-checking: an uploaded photo cannot
-- stop being theirs, an NFT can be sold the minute after they set it.
ALTER TABLE profiles ADD COLUMN avatar TEXT;
ALTER TABLE profiles ADD COLUMN avatar_kind TEXT;
-- The mint behind an NFT picture, kept so holding can be re-verified. Without
-- it the Moon Ranger bonus would keep paying after the Ranger was sold.
ALTER TABLE profiles ADD COLUMN avatar_mint TEXT;

-- Their own links. Stored as what they are rather than as a URL built from
-- them, so the page decides how to render a handle and we are not storing
-- somebody's typo as a link.
ALTER TABLE profiles ADD COLUMN x_handle TEXT;
ALTER TABLE profiles ADD COLUMN website TEXT;

-- Consent to be emailed, captured with the address itself rather than asked
-- for later. 0 until they tick the box; nothing bulk may be sent to a 0.
ALTER TABLE profiles ADD COLUMN newsletter INTEGER NOT NULL DEFAULT 0;
-- When they said yes, so a complaint can be answered with a date.
ALTER TABLE profiles ADD COLUMN newsletter_at INTEGER;

-- Rewarding a Moon Ranger used as a picture, 10 points a day on top of the
-- 100 a staked Ranger already earns. One row per profile per day, so a job
-- that runs twice cannot pay twice.
CREATE TABLE IF NOT EXISTS avatar_bonus_days (
  profile_id TEXT NOT NULL,
  day        TEXT NOT NULL,
  mint       TEXT NOT NULL,
  points     INTEGER NOT NULL,
  at         INTEGER NOT NULL,
  PRIMARY KEY (profile_id, day));
