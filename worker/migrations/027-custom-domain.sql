-- A creator's own domain, and proof that it is theirs.
--
-- Until now `sites.domain` held a name that nothing ever read: a site resolves
-- only by <slug>.solquicks.com or /c/<slug>, so a domain typed at setup was
-- stored and ignored. Worse, the setup flow only accepted a domain that was
-- NOT registered, which is the one thing a creator's own domain never is.
--
-- A claim is not proof. Anyone could otherwise type a name they do not own,
-- and the unique index would then stop its real owner claiming it here. So the
-- claim is recorded unverified, routes nothing, and blocks nobody until a TXT
-- record on the domain proves control.
ALTER TABLE sites ADD COLUMN domain_proof TEXT;
ALTER TABLE sites ADD COLUMN domain_verified_at INTEGER;

-- The old index reserved a name on a claim alone. Only a proven domain gets to
-- be unique, so an unproven claim cannot squat on somebody else's name.
DROP INDEX IF EXISTS idx_sites_domain;
CREATE UNIQUE INDEX IF NOT EXISTS idx_sites_domain_verified
  ON sites(domain) WHERE domain IS NOT NULL AND domain_verified_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_sites_domain_any ON sites(domain) WHERE domain IS NOT NULL;
