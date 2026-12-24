-- The refunds-owed ledger, hardened after review.
--
-- fee_to  the wallet OUR share actually went to, copied off the order. The
--         terms are fixed when a price is quoted, so the treasury address of
--         the day is not necessarily the one that received this money, and
--         closing the debt has to check the wallet it really left.
--
-- The UNIQUE index is the point of the change: one transaction may close one
-- debt, ever. Without it a single payment to a buyer who was owed twice
-- closed both, and we would have sent back half of what we owed.
ALTER TABLE refunds_owed ADD COLUMN fee_to TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS refunds_owed_returned_sig
  ON refunds_owed (returned_signature) WHERE returned_signature IS NOT NULL;
