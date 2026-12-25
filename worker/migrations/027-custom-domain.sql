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

-- When the proof was last LOOKED AT, which is not when it was last confirmed.
-- Keeping only the latter starves the queue: a lookup that fails leaves
-- domain_verified_at alone, so the same handful of unanswerable domains get
-- picked every single run and a domain whose record really is gone is never
-- reached. Every attempt writes this one, answer or no answer.
ALTER TABLE sites ADD COLUMN domain_checked_at INTEGER;
-- Consecutive looks that found no record. One missing answer is not enough to
-- take a live domain down; two in a row is.
ALTER TABLE sites ADD COLUMN domain_misses INTEGER NOT NULL DEFAULT 0;
-- When a run of lookups that could not be answered began. A domain whose
-- nameservers have died answers "could not tell" for ever, so this is how long
-- that has been going on, and it is cleared by any definite answer.
ALTER TABLE sites ADD COLUMN domain_unknown_since INTEGER;

-- The old index reserved a name on a claim alone. Only a proven domain gets to
-- be unique, so an unproven claim cannot squat on somebody else's name.
DROP INDEX IF EXISTS idx_sites_domain;
CREATE UNIQUE INDEX IF NOT EXISTS idx_sites_domain_verified
  ON sites(domain) WHERE domain IS NOT NULL AND domain_verified_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_sites_domain_any ON sites(domain) WHERE domain IS NOT NULL;
