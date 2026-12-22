-- A creator's own look: four colours, a heading typeface, and whether their
-- picture is pixel art, as JSON checked by cleanBrand(). Null is the house look.
-- 014 belongs to the coin-flip change (bought points).
ALTER TABLE sites ADD COLUMN brand TEXT;
