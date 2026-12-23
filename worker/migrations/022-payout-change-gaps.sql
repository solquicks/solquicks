-- Three gaps in the waiting-payout-change flow, all found by review of 021.

-- 1. One waiting change per site, enforced where it cannot be forgotten.
--
-- The check at /payee/start is a read followed by a write, so two requests
-- started together both pass it and both queue. Cancel then stops the
-- earliest and the other still goes through, which is the whole protection
-- defeated. A partial unique index makes the second insert fail instead.
CREATE UNIQUE INDEX IF NOT EXISTS idx_payout_changes_one_waiting
  ON payout_changes(site_slug) WHERE applied_at IS NULL AND cancelled_at IS NULL;

-- 2. A change held back for a person to look at.
--
-- Set when the wallet being paid has already cancelled a change the owner
-- asked for, and the owner asks again. Left pending rather than applied:
-- a thief holding the payout wallet could otherwise cancel every replacement
-- for ever and keep the income, and we cannot tell from here which of the two
-- wallets is the honest one. The release belongs to the recovery flow, which
-- is not built yet, so for now this state means "somebody has to decide".
ALTER TABLE payout_changes ADD COLUMN held_at INTEGER;

-- When the wallet being paid last cancelled a change its owner requested.
-- Null is the ordinary case and means no dispute has happened.
ALTER TABLE sites ADD COLUMN payee_refused_at INTEGER;

-- 3. An owner's own stop button.
--
-- Whatever is in dispute about where the money goes, an owner must be able to
-- stop more of it arriving somewhere they no longer trust. Only new orders are
-- refused: anything already quoted settles to the address it was shown, which
-- is the rule pay_to exists to keep.
ALTER TABLE sites ADD COLUMN payments_paused_at INTEGER;
