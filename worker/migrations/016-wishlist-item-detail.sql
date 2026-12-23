-- What a wishlist row needs to be worth reading: a picture, a line saying what
-- the thing is, and roughly what it costs.
--
-- `note` already exists and already holds the member's reason for wanting it,
-- so it becomes the "why" with no migration and no rewrite. `summary` is the
-- "what" -- the quote only lands once you know what the object is.
--
-- `image` holds a small data URL, never a link to somebody else's server: the
-- worker will not fetch a URL a stranger chose, and a hotlinked product shot
-- would rot. `price_usd` is the member's own rough figure, shown as "~$99" and
-- never as a promise -- SP3ND's own reply stays the only thing that can
-- authorise a charge.
ALTER TABLE wishlist_items ADD COLUMN image TEXT;
ALTER TABLE wishlist_items ADD COLUMN summary TEXT;
ALTER TABLE wishlist_items ADD COLUMN price_usd REAL;
