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

-- group_ref  the basket this debt belongs to, NULL for an order bought on its
--            own. A single order that ends as 'refund' is already left out of
--            the sums a creator's figure is built from, so taking its debt off
--            as well charged them the refund twice. Only basket lines belong
--            in that subtraction, because a basket settles as paid even when a
--            line inside it could not be honoured.
ALTER TABLE refunds_owed ADD COLUMN group_ref TEXT;
CREATE INDEX IF NOT EXISTS refunds_owed_group ON refunds_owed (group_ref);

CREATE UNIQUE INDEX IF NOT EXISTS refunds_owed_returned_sig
  ON refunds_owed (returned_signature) WHERE returned_signature IS NOT NULL;
