-- What happens to a domain after it is bought. Nothing writes these until one
-- has been. Needs 029. Apply before deploying a Worker that reads them.

-- the proof last written to its DNS, so one record is added for each proof
ALTER TABLE domain_purchases ADD COLUMN dns_proof TEXT;
ALTER TABLE domain_purchases ADD COLUMN attached_at INTEGER;
-- its owner has to answer an email by this time or the registrar suspends it
ALTER TABLE domain_purchases ADD COLUMN confirm_by INTEGER;
ALTER TABLE domain_purchases ADD COLUMN confirmed_at INTEGER;
ALTER TABLE domain_purchases ADD COLUMN expires_at INTEGER;
-- when any of this was last looked at
ALTER TABLE domain_purchases ADD COLUMN looked_at INTEGER;
