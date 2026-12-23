-- A creator's own opening hours.
--
-- Slots used to be generated from this site's hours and timezone for every
-- site, so a creator in Berlin was offering 7am-11pm New York. Until a
-- creator sets these, a service that needs a time offers none at all: an
-- empty list is honest, where somebody else's working day is not.
--
-- hours_days is a JSON array of weekday numbers, Sunday 0 to Saturday 6.
-- Null hours_tz means "not set up yet", which is what the empty list keys on.
ALTER TABLE sites ADD COLUMN hours_tz TEXT;
ALTER TABLE sites ADD COLUMN hours_open INTEGER;
ALTER TABLE sites ADD COLUMN hours_close INTEGER;
ALTER TABLE sites ADD COLUMN hours_days TEXT;
