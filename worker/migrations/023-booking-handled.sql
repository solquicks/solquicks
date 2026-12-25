-- A creator marking a thing as dealt with. Without it, "Needs attention" is a
-- list nothing ever leaves: an enquiry and a piece of async work both sit at
-- their status for ever, so every one a creator had ever received would stay
-- on the list, and a list that cries wolf stops being read.
ALTER TABLE bookings ADD COLUMN handled_at INTEGER;
