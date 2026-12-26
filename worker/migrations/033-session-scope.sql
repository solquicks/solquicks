-- A session now records where it was made, because one origin has become two.
--
-- `sessions` was (token, wallet, expires): any token opened any route. That was
-- right while solquicks.com was the only page, and wrong the moment a
-- creator's own domain could serve a shop. A token minted on theirs.com must
-- not open the solquicks.com account, and a solquicks.com token must not be
-- usable from a domain we do not control.
--
-- Rows written before this have origin NULL, which is read as solquicks.com
-- ONLY. The migration therefore widens nothing: every existing session keeps
-- exactly the reach it had, and the new, narrower kind is the one that has to
-- name itself.
ALTER TABLE sessions ADD COLUMN origin TEXT;
-- The site a creator-domain session belongs to. NULL means solquicks.com.
-- Checked against the live proof on every request rather than trusted from
-- here, so a domain that stops being proved stops opening its sessions even
-- if a row outlives it.
ALTER TABLE sessions ADD COLUMN site_slug TEXT;

-- The same two on nonces, so a nonce is spendable only from the origin it was
-- issued for. Without this, a sign-in started on solquicks.com could be
-- finished from a creator's domain, or the reverse, and the scope a session
-- gets would be chosen after the user signed rather than before.
ALTER TABLE nonces ADD COLUMN origin TEXT;
ALTER TABLE nonces ADD COLUMN site_slug TEXT;

-- Ending a proof deletes that domain's sessions in the same write (section 6).
CREATE INDEX IF NOT EXISTS idx_sessions_site ON sessions (site_slug) WHERE site_slug IS NOT NULL;
