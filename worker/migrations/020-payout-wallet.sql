-- Remember who a payment was quoted to, and let a creator change it.
--
-- settlePayment used to resolve a site's wallet again when the money landed,
-- rather than using the one the customer was shown. That is harmless only
-- while a site's wallet can never change. The moment it can, a customer who
-- holds a booking, is shown an address, and pays it would have their payment
-- checked against a different address and refused -- their money gone, and no
-- booking to show for it. So the payee is written when the price is locked and
-- the settle reads that.
--
-- Null means a row quoted before this column existed. Those fall back to the
-- site's current wallet, which is correct for them precisely because it has
-- never changed; a payout change is refused while any such row is still
-- unpaid.
ALTER TABLE bookings ADD COLUMN pay_to TEXT;
ALTER TABLE cart_groups ADD COLUMN pay_to TEXT;
ALTER TABLE bundles ADD COLUMN pay_to TEXT;
ALTER TABLE banner_bookings ADD COLUMN pay_to TEXT;

-- One pending change at a time, naming both wallets, so neither signature can
-- be lifted onto a different site or a different destination.
CREATE TABLE IF NOT EXISTS payout_nonces (
  nonce      TEXT PRIMARY KEY,
  site_slug  TEXT NOT NULL,
  old_wallet TEXT NOT NULL,
  new_wallet TEXT NOT NULL,
  expires    INTEGER NOT NULL,
  used_at    INTEGER
);
CREATE INDEX IF NOT EXISTS idx_payout_nonces_site ON payout_nonces(site_slug, expires);
