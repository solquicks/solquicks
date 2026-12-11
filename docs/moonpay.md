# Buy with card (MoonPay)

The "Buy USDC with a card" button under the swap and on a bookings invoice opens
MoonPay in a new tab with USDC on Solana going to the visitor's connected wallet.
MoonPay takes the card and does the identity checks; none of it touches this site.

The Worker signs each link (`/api/onramp/moonpay`) with the secret key, so a link
cannot be edited to pay a different wallet. Until both keys are set, the button
says card purchases are not switched on yet.

## What you do

1. Finish MoonPay's partner sign-up and business checks (KYB).
2. In the MoonPay dashboard:
   - add `solquicks.com` as an allowed domain for the widget;
   - make sure USDC on Solana (`usdc_sol`) and SOL are enabled.
3. Set the two keys as Worker secrets. You paste each one when asked; they
   never go in the repo:

   ```bash
   cd worker
   npx wrangler secret put MOONPAY_PUBLISHABLE_KEY
   npx wrangler secret put MOONPAY_SECRET_KEY
   ```

   A `pk_test_…` key opens MoonPay's sandbox (test cards, no real money). A
   `pk_live_…` key opens the real widget. Start with the test pair, try a
   purchase, then swap in the live pair.

## Coming back

MoonPay sends people back to `https://solquicks.com/?onramp=swap` (or `=book`).
The page opens that tab, shows "Your card purchase is on its way", and tidies
the address so a reload does not show it again.

Tests: `worker/test/onramp.test.mjs` (the signed link) and
`test/browser/next-onramp.test.mjs` (the button, in a real browser).
