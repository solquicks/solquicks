# solquicks.com → Next.js — MIGRATION_PROGRESS.md

> **Finished 2026-12-22.** The old page (`index.html`, `js/`, `css/`) is gone. What it showed and sent is kept in
> `test/browser/reference/*.json`, which the browser tests compare the site with (see `test/browser/reference.mjs`).
> The rest of this file is the record of the move.

Task: `prompts/6-nextjs-website-migration.md` (in the moon-rangers-fps repo).
Branch: `nextjs-migration`, checked out as a **separate folder**: `~/Developer/solquicks.com-nextjs`
(a git worktree, so the other session working in `~/Developer/solquicks.com` on `main` is never disturbed).
To resume in a new session: "continue from MIGRATION_PROGRESS.md" → open this folder, pick up at the first step not ✅.

Last updated: 2026-12-09

## Steps

| Step | Status | Notes |
|------|--------|-------|
| 1 — Plan + inventory + before screenshots | ✅ DONE (approved 2026-10-17) | This file; `screenshots/before/` (28 full-page shots) |
| 2 — Foundation (Next.js, wallet, API client, layout, headers) | ✅ DONE | See "Step 2 — what was built" below |
| 3 — Migrate features (14, lowest risk first) | ✅ DONE | All 14 features done (2026-12-09; money/NFT transactions of F6, F9–F14 reviewed and approved); next: Step 4 |
| 4 — Full check (tests, independent review, browsers, Lighthouse) | ✅ DONE | See Step 4 below; Chromium, Firefox and WebKit |
| 5 — Preview deploy + hand-off (no go-live) | ✅ DONE (2026-12-10) | See "Hand-off" below. Not live until the PR is merged |

## Baseline (old site, before any change)

- Browser tests (`test/browser`, real Chromium, fake wallet, Worker/RPC stubbed): **505 / 507 pass**.
  The 2 failures are pre-existing and both come from the Games panel: `games: the page opens — got 0, wanted 1`,
  then `the run finished without an exception — locator.textContent: Timeout 30000ms`. Not caused by this work.
- Launch page tests (`test/browser/launch.test.mjs`): **170 / 170 pass** (on main and on this branch). Note: `npm test` in
  test/browser runs `site.test.mjs && launch.test.mjs`, so while site has its 2 pre-existing failures the launch suite is
  skipped — run `node launch.test.mjs` on its own.
- Worker tests (`worker/test`, node:sqlite harness): **all pass** — booking-api 260, booking-quote 70, bundle 207,
  collection 24, draw ✓, fee-derive 17, invite 78, launch 118, points-buy 48, reflect 80, swap-api 254, verify-invoice 9.
- The live site's `index.html` is byte-identical to `main` (11,319 lines).
- Pre-existing issues seen in the before screenshots (keep or fix only with approval):
  - Mobile: the "Powered by solquicks" corner badge covers the Moon Rangers "Connect Wallet" button.
  - Moon Rangers → Explore grid: Ranger images were still blank when the full-page shot was taken (lazy loading).
  - **Privy email/Google sign-in is broken on the live site**: `Privy.adopt()` calls `SDK.getEntropyDetailsFromUser`, which
    the vendored `vendor/privy.js` (built by tools/build-privy.sh) does not export. The code is accepted, then opening the
    wallet throws; returning email users can't reconnect either. Fixed by moving to the npm package (it exports it).

## Ground rules (from the prompt)

- Backend (Worker + D1) is not changed. Same endpoints, same request shapes, same auth.
- Old `index.html` stays untouched as the reference until everything passes.
- Packages from npm, pinned, `npm audit` clean. No secrets in code. No real transactions sent by me.
- Vercel **preview** deploys only.
- Money features (9–14) only marked done after showing the exact transaction built, old vs new.

## Decisions (approved 2026-10-17)

- **Tabs stay on the URL hash** (`/#swap`, `/#savings`, `?swap=SOL-BONK`) so every link already shared keeps working.
- **Wallet code is ported, not replaced** with wallet-adapter: same discovery (Wallet Standard + Solflare/Backpack/Glow/Jupiter
  + generic), same Privy flow, same localStorage keys (`fox_session`, `wallet_last`, `wm_oauth`) so people stay signed in.
- **Static export**: Next.js builds plain files into `out/`; Vercel serves them with the same `vercel.json` headers and
  rewrites; `tools/serve-out.mjs` serves `out/` locally applying `vercel.json` the same way (used by tests).
- **Stylesheet carried over verbatim** (`app/globals.css`); components use the old class names and ids, so the look is
  identical and the existing browser tests can target the same elements.

## Step 2 — what was built

| Piece | File(s) | Proof |
|---|---|---|
| Next.js 16.3.8 + React 19.3.0 + TypeScript 5.9.3, pinned | `package.json`, `next.config.ts`, `tsconfig.json` | `npm run build` clean, `tsc --noEmit` clean |
| Static files moved, same URLs | `public/` (launch.html, fees.html, stake-init.html, games/, stor-trek/, img/, icons/, json, manifest, robots, sitemap, vendor/privy.js for launch.html) | all URLs 200 via serve-out; `/games/moon-rangers/play` → game; `/c/<slug>` → site |
| Headers + rewrites | `vercel.json` (+ framework/build/output) | all 6 security headers + `/img` cache header present locally |
| Page head (title, OG, icons, manifest, theme, fonts, CSP, JSON-LD, creator hold script) | `app/layout.tsx` | CSP blocked nothing; jsDelivr removed from CSP (web3.js from npm) |
| Shared state | `src/lib/store.ts` | |
| Worker API client + session (same `fox_session`) | `src/lib/api.ts` | |
| Wallet: discovery, connect, disconnect, account-change, silent reconnect, OAuth return | `src/lib/wallet/wallet.ts` | modal lists wallets / empty state; Escape closes |
| Fox Points sign-in (nonce → signMessage → session) | `src/lib/wallet/signin.ts` | (exercised with the fake wallet in Step 3 tests) |
| Privy (npm, lazy-loaded) | `src/lib/wallet/privy.ts` | sheet loads Privy from npm, reads app config (email + Google on), frame created |
| Chain helpers (rpc via proxy, poll-confirm, b58) | `src/lib/solana.ts` | used from Step 3 |
| Tabs, menu order, hashes, coming-soon pages | `src/lib/tabs.ts`, `Nav.tsx`, `Chrome.tsx` (Soon) | menu = same 11 entries, same order; #savings → Savings; ?swap= → Swap; hashchange works |
| Creator sites (`/c/<slug>`, subdomains) | `src/lib/site.ts`, `SiteApp.tsx`, `Profile.tsx` | filtering + no-site cover ported (live check with a real slug in Step 3/4) |
| Layout: particles, nav, sponsor frame, profile, footer, badge | `src/components/*` | screenshots compared below |
| Local server applying vercel.json | `tools/serve-out.mjs` | |
| Tests find moved files; CI paths | `test/browser/*.mjs` (`siteFile()`), `.github/workflows/ci.yml` | site 505/507 (identical to baseline), launch 170/170 |

Screenshots (new build): `screenshots/after/step2-*` — Gacha page matches the old one exactly; nav, menu, profile,
wallet sheet, mobile bar ("Book", label hidden) match. Unmigrated tabs show a "Moving over" note on this branch only.

**Dependencies / audit:** `@solana/web3.js` bumped 1.98.0 → **1.99.0** (2026-09-08) because 1.98's sub-dependencies
had 2 high + 3 moderate advisories; 1.99 replaces `bigint-buffer` and does not change how transactions are built (proved
per money feature in Step 3). `uuid` inside `jayson` overridden to 11.1.1 (verified working). One moderate advisory left:
`stream-json` inside `jayson`'s **server-only** stream parser — never bundled for the browser (checked: absent from
`out/_next`); its fix (stream-json 3) breaks jayson. Privy stays at 0.77.0, exactly as today.

**For Step 5:** Privy only runs on allowlisted domains (it refuses localhost), so the Vercel preview domain must be added
in the Privy dashboard to test email/Google sign-in there.

---

## Step 4 — full check (2026-12-10)

- **Tests:** every old-vs-new suite, `site.test.mjs` on both targets, `csp.test.mjs`, `launch.test.mjs` and all Worker tests pass.
- **Independent review** (separate reviewer, money/NFT paths and security first) found one regression: Disconnect no longer ended
  the Fox Points session on the server (`/api/logout`, security fix L6). Fixed in `src/lib/wallet/wallet.ts`; `next-logout.test.mjs`
  fails without the fix and passes with it. Everything else in the money paths matched the old page.
- **Also fixed:** the duplicate page CSP (above); the menu button's hidden "Menu:" label for screen readers (accessibility 89 → 95);
  the Games menu note ("Play for free, earn Fox Points", changed on main after the port); the `nav-referrals` id; the `data-creator`
  marker on creator sites.
- **Lighthouse** (mobile, local, same server for both, 3 runs each): old page performance 56–71, LCP 8.0 s, 1,713 KB;
  new build 59–74, LCP 7.9–8.1 s, 1,857 KB; accessibility 95 on both (the 14 colour-contrast items are the old site's own).
  The Vercel preview cannot be compared fairly: it adds Vercel's feedback toolbar (~400 KB) and the Worker refuses its origin.
- **Browsers:** every old-vs-new suite passes in Chromium, Firefox and WebKit (Safari's engine): `BROWSER=firefox node next-….test.mjs`.
  Firefox showed three Swap-test differences, all test timing or the browser's own error format, not the site; the test was fixed.
  WebKit found one real difference: the old page can leave a holder's "You have one ✓"
  mint button switched on (its card load re-enables it, then stops early while the wallet is still unknown). The new page
  keeps it off; `next-feature14.test.mjs` now checks that instead of copying the old behaviour.

## Hand-off (Step 5, 2026-12-10)

**State:** branch `nextjs-migration`, every check green, Vercel preview builds from each push (signed-in Vercel accounts only).
Nothing is live: solquicks.com still serves `main`.

**Found on the preview, fixed:** creator pages (`/c/<name>`) returned 404. The rewrite pointed at `/index.html`, which Vercel's
Next.js routing does not serve; it now points at `/`. Local tests could not catch it (the local server serves plain files).
Also removed duplicate charset/viewport tags. Headers on the preview match main: one CSP, HSTS, frame-ancestors none.

**Before going live (owner's call):**
1. D3 DNA routing: kept, now in `proxy.ts` (see the checklist below). Confirm on production after merge that pages carry
   `x-d3-edge: pass`.
2. Optional: let the Worker accept the preview's address, so the preview can be tried end to end with a wallet. Today the Worker
   refuses it, so points, swaps and bookings can only be tried locally (`npm run build:static && node tools/serve-out.mjs`).
3. Merge the pull request. Vercel then deploys `main` to production.

**Rollback:** in Vercel → Deployments, promote the last `main` deployment from before the merge (see ROLLBACK.md, step 1).
The Worker and database are unchanged by this branch, so nothing else needs rolling back.

**Unrelated, found during Step 5:** Solana's SIMD-0500 (sBPFv3-only deploys) is active. The on-chain `moon-stake` and
`moon-draw` programs are built in the old format with Anchor 1.1.2; they keep running on devnet but must be rebuilt
(Anchor 1.2.0+) before any upgrade or mainnet deploy. Not part of this migration.

## Inventory checklist

Legend: `[ ]` not migrated · `[x]` migrated + compared + tested. Each item gets: component, side-by-side screenshot, tests, commit.

### Pages / URLs that must keep working

- [ ] `/` — the main single-page site (`index.html`), tabs selected by URL hash (`/#swap`, `/#moon`, …)
- [ ] `/c/:slug` — creator sites (rewrite to index; page reads `/api/site?slug=`)
- [x] `/launch.html` — Creator Launchpad (separate page, own tests: `test/browser/launch.test.mjs`, 78 checks)
- [x] `/fees.html` — swap fee accounts (noindex)
- [x] `/stake-init.html`
- [x] `/games/` and `/games/moon-rangers/*` (rewrite to `games/moon-rangers/index.html`) — reserved for browser games
- [x] `/stor-trek/` (static page + `nft/`)
- [x] Static files: `avatar.png/jpg`, `logo.png`, `img/**`, `icons/**`, `manifest.webmanifest`, `robots.txt`, `sitemap.xml`, `CNAME`,
      `banner.json`, `leaderboard.json`, `referrals.json`, `xstocks.json`

### Tabs (14) — menu, quick bar, hash routing

- [x] Contact (`links`) — landing tab
- [x] Fox Points (`leaderboard`)
- [x] Store (`store`) — quick-bar (points top-ups card = F10, mint button = F14)
- [x] Book The Fox (`book`) — quick-bar — `src/components/Book.tsx`
- [x] Referrals (`referrals`)
- [x] Games (`games`) — static card, moved with Feature 5
- [x] Savings (`defi`) — Reflect USDC
- [x] Cleanup (`cleanup`)
- [x] Swap (`swap`) — quick-bar
- [x] Moon Rangers (`moon`) — `src/components/Moon.tsx` (on-chain staking is Feature 9)
- [x] Coming-soon pages generated from `SOON_TABS`: Mine Bitcoin (`mine`), Gacha (`gacha`), Travel (`travel`), Wishlist (`wishlist`) — with partner credits
- [x] Nav: burger menu (Contact first, rest alphabetical), quick bar (Swap/Store/Book), current-tab label, wallet chip
- [x] "Powered by solquicks — Launch your own website" corner badge (`LAUNCHPAD` config)
- [x] Particle background canvas

### Shared / site-wide

- [x] Sponsored banner slot (display): `/api/banner/live`, `banner.json` override, `/api/banner/event` (views/clicks),
      unsold slot → "Book this space" → Book tab. Booking an ad (`rates`/`hold`/`creative`/`confirm`/`watch`) moves with Feature 6.
- [x] Profile header (avatar, @handle, tagline, Telegram, Email)
- [x] Footer (SOLQUICKS LLC · @solquicks)
- [ ] Visit tracking `/api/visit`; analytics `/api/analytics`, `/api/analytics/wallet`
- [ ] Creator config `/api/site?slug=` (multi-creator template)
- [x] Fonts Baloo 2 + Nunito (Google Fonts), colours, layout, light background, card style
- [ ] Image proxy `/api/img?mint=`
- [x] localStorage keys kept identical: `fox_session…`, `wallet_last…`, `wm_oauth…`, `sq…`, `fox…` (so people stay signed in)

### Wallet + sign-in

- [x] Wallet discovery: Wallet Standard (`wallet-standard:register-wallet` / `app-ready`) + injected Solflare, Backpack, Glow, Jupiter, generic `window.solana` (de-duplicated by object)
- [x] Privy login (app id `cmumeogp100bs0djspgu988bc`, `@privy-io/js-sdk-core@0.77.0`, currently vendored as `vendor/privy.js` via `tools/build-privy.sh`) → move to npm, same pinned version
- [x] Sign-in: `/api/nonce` → wallet `signMessage` → `/api/session` (token stored in localStorage); `/api/me`
- [x] Remember last wallet, wallet chip label, disconnect
- [x] `@solana/web3.js@1.98.0` (now CDN with SRI hash) → npm, same version

### Feature 1 — Header, profile, social links, contact, sponsored slot
- [x] Social links: X, YouTube, TikTok, Twitch, Kick, Discord, GitHub (Calendly is no longer on the live page); Telegram + Email buttons;
      creator sites show their own links (https/mailto only) or their name + tagline when they have none — `src/components/Contact.tsx`
- [x] Sponsored slot (see Shared) — `SponsorSlot` in `src/components/Chrome.tsx`. One hardening: the ad's link must be https, else `#`.
- Proof: `test/browser/next-feature1.test.mjs` (40 checks, against `out/` via serve-out, Worker stubbed; in CI);
  `screenshots/after/step3-contact-{desktop,mobile}-{new,live}.png` — new and live identical.

### Feature 2 — Fox Points display, activity, how-to-earn, Top Foxes
- [x] Points balance + pending, recent activity list, "How to earn" list (incl. SOON chips)
- [x] Top Foxes leaderboard `/api/leaderboard` + `leaderboard.json` roster, opens at `BOARD_OPENS_AT`
- [x] Invite link + copy (`/api/invite`, `/api/invite/bind`, `/api/invite/claim`), "Got a code?" redeem, `?r=` code kept in
      `fox_invite_code` until a wallet exists (same key as before)
- [x] Moon Rangers game points card (`/api/game/pending`, `/claim`) — sits on this tab, so moved with it
- `src/components/FoxPoints.tsx`, `src/lib/invite.ts`. One behaviour kept on purpose: invite and game cards are only asked
  for once `/api/me` has answered, as before, so a session the Worker rejects never shows a wallet's earnings.
- Proof: `test/browser/next-feature2.test.mjs` (124 checks; loads the OLD page and the NEW build with the same stubbed Worker
  and compares what each part of the tab says, signed out / in / claimable / invited / small or empty board; plus copy,
  claims, code entry, `?r=` capture and bind, rejected session; in CI); `screenshots/after/step3-points-{desktop,mobile}-{new,live}.png`
  — identical apart from the daily-claim button (Feature 3).

### Feature 3 — Daily claim
- [x] Daily claim button → `POST /api/visit` (the old checklist said `/api/claim`; that is the staking claim, Feature 13).
      Signed out: disabled, "Connect a wallet to claim"; signed in: "Claim N daily points" (N = `dailyAmount`, default 10),
      "Claiming…" while asking, "Claimed today — back tomorrow" once `dailyAvailable` is false; a refused claim leaves it ready.
- Proof: daily-claim section of `test/browser/next-feature2.test.mjs` — the button compared old vs new in every case, and a
  slowed claim clicked on both pages with button, balance, activity and board compared before / during / after; one POST
  with the session token, same as the old page. Screenshots `step3-points-*` now identical to live, button included.

### Feature 4 — Coin flip (points only)
- [x] Heads/Tails pick, wagers 10–1,000 (over-balance ones disabled), Flip → `POST /api/flip {wager, call}`, 700 ms spin,
      win/lose/refusal messages; signed-in only. `PointsFlip` in `src/components/FoxPoints.tsx`.
- **One deliberate difference:** the old page left the button saying "Flip 10" after another wager was picked, while the
  flip it sent was for the new wager. The new button names the wager it will send. Kept as before (odd but harmless):
  a loss that leaves too little for the same wager replaces "you lost" with "Not enough points for that wager."
- Proof: flip section of `next-feature2.test.mjs` — the same 4 flips (win, loss, refusal, loss below the wager) on old and new,
  coin, outcome, button, wagers, sides and balance compared at 7 steps; identical requests.

### Feature 5 — Shop (plushie / store.fun) + soulbound mint display
- [x] Plushie: photos turning every 3.5 s + dots, stock from `GET /api/store` ("stock unavailable" when it can't be read,
      never the typed-in number), store.fun link. (`/api/cart/checkout` and `/api/cart/watch` belong to the Book tab's
      basket, so they move with Feature 6.)
- [x] Collectible card: count and progress from `GET /api/collectible[?wallet=]`, "You have one ✓" for a holder, fractions of a
      percent never rounded up. `src/components/Store.tsx` (+ `MINT` config in `src/lib/config.ts`). Mint button = Feature 14.
- [x] Games tab (`src/components/Games.tsx`).
- Proof: `test/browser/next-feature5.test.mjs` (118 checks; old vs new for 6 stock/mint states, a holder wallet connected
  through the sheet, the photo carousel, Games card text/size/background). New shared helper `test/browser/next-harness.mjs`.
  CI now runs every `next-feature*.test.mjs`.

### Feature 6 — Book The Fox
- [x] Booking types/slots/hold/brief/confirm/watch/lookup: `/api/booking/types`, `/api/booking/slots?type=`, `/api/booking/hold`,
      `/api/booking/brief`, `/api/booking/confirm`, `/api/booking/watch`, `/api/booking/lookup?ref=`
- [x] Bundles: `/api/bundle/types`, `/api/bundle/hold`, `/api/bundle/confirm`, `/api/bundle/watch`, `/api/bundle/lookup?ref=`, `/api/bundle/redeem`
- [x] Basket (`/api/cart/checkout`, `/api/cart/watch`), ad slot (`/api/banner/rates|hold|creative|watch|confirm`), Solana Pay QR (same vendored lib + hash)
- [x] Payments (USDC transfer built by `sendUsdc` → `sendInstructions`, now `src/lib/send.ts`) — **built; the transaction the wallet is asked to sign is
      byte for byte the old page's (TransferChecked, 262.50 USDC, Solana Pay reference). Reviewed and approved 2026-12-09.**
- Fixes kept on purpose: the basket now shows "That time has gone — taken out of your basket" (the old page wiped it as it set it) and the review
  screen drops a removed line (the old one kept it, with the old total); a service's meta line is shown as text, not HTML (creator-set).
- Proof: `test/browser/next-feature6.test.mjs` (94 checks: rate card ±discount, every lookup kind, slot → wallet payment, consult paid by scan,
  enquiry, basket incl. a line that went, both bundle timings, redeeming a credit, ad artwork, refund, a hold already over, sign-in-first).

### Feature 7 — Referrals / partner links
- [x] Referrals panel (`referrals.json`, read on every open; empty/missing → "Coming soon"; logo falls back to its letter;
      only http(s) links; `rel="noopener noreferrer sponsored"`) — `src/components/Referrals.tsx`.
- Proof: `test/browser/next-feature7.test.mjs` (33 checks; real file, empty, missing, awkward entries incl. javascript: URL and
  markup, re-read count same as old).

### Feature 8 — Moon Rangers: stats, floor, market, wallet lookup, missions
- [x] The Collection: holders, rangers, floor, avg held, distribution, on the market (Magic Eden), recent sales, floor & holders charts, taking part
      (`/api/analytics` every 5 min while open, `/api/collection/sales`)
- [x] Explore grid with trait filters + Show more + Ranger detail (`/api/collection`, fetched once — the old page fetched twice when opened on #moon); wallet lookup
- [x] Quarterly missions `/api/mission`, `/api/mission/claim`; perks list (buttons switch to Swap / Book)
- [x] Ranger picker + stake card (`/api/rangers`, DAS ranger count, `/api/stake`, `/api/unstake`, `/api/claim`). One old bug fixed: the stake button
      kept its first label, so after clearing the selection it read "Stake 2 more" while a click would unstake everything; it now says what it will do.
- Proof: `test/browser/next-feature8.test.mjs` (657 checks: seven analytics states, explore step by step, lookup answers, three connected states,
  a failed ranger check, picker clicks with the requests and alerts compared).

### Feature 9 — Moon Rangers staking — **moves NFTs: show tx old vs new**
- [x] Select Rangers / select all, Stake / Unstake (`chainStake`, `chainUnstake` → `sendChainTx`), `/api/stake`, `/api/unstake`
      — **built; on `?devnet=1` the stake and unstake transactions (2 Rangers each way) are byte for byte the old page's. Reviewed and approved 2026-12-09.**
- Fixes kept on purpose: the "devnet" note now shows on `?devnet=1` (the prerender hid it); when every transaction fails the status
  goes back to "Ready to stake" (the old page left "Staking 2 of 2…" up).
- Proof: `test/browser/next-feature9.test.mjs` (23 checks: stake → unstake, and a failing transaction).

### Feature 10 — Point top-ups (USDC) — **moves funds**
- [x] `/api/points/packs`, `/api/points/buy`, `/api/points/confirm`
      — **built (`Points` in `src/components/Store.tsx`, paid on the Book tab's payment screen); the USDC transaction is byte for byte the
      old page's (TransferChecked, 20 USDC, Solana Pay reference). Reviewed and approved 2026-12-09.**
- Fixes kept on purpose: "Connect a wallet first" now appears only once the wallet sheet is closed without connecting (the old page
  said it as the sheet opened); the packs are fetched once per visit to the tab (the old page fetched twice on landing); a rate card
  that cannot be drawn shows "Could not load" instead of breaking the page.
- Proof: `test/browser/next-feature10.test.mjs` (36 checks); `next-feature6` gained the bad-rate-card cases (98).

### Feature 11 — Wallet cleanup — **destructive (closes / burns)**
- [x] Scan `/api/cleanup/scan?wallet=`; Empty accounts → Close; Wrapped SOL → Unwrap and close; Tokens; NFTs; Locked elsewhere;
      Burn and close (selected) — `sendCleanupBatch` → `sendInstructions`; `/api/cleanup/award`
- [x] Rules kept: unpriced ≠ worthless, wSOL never burned, frozen excluded
      — **built (`src/components/Cleanup.tsx`); close (18 + 2, two signatures), unwrap and burn transactions are byte for byte the old
      page's, Token and Token-2022 accounts mixed. Reviewed and approved 2026-12-09.**
- Fixes kept on purpose: a scan that fails now says why (the old page wrote it into the hidden results); after a burn the button reads
  "Burn and close" again (the old one kept "Signing 1 of 1…" for the next selection).
- Proof: `test/browser/next-feature11.test.mjs` (67 checks).

### Feature 12 — USDC savings (Reflect) — **moves funds**
- [x] Deposit / Withdraw toggle, amount, `/api/reflect/apy`, `/api/reflect/quote`, `/api/reflect/deposit`, `/api/reflect/withdraw`,
      `/api/reflect/record`, `/api/reflect/history?wallet=`; tx via `sendBuiltTransaction`; "Your savings" history
      — **built (`src/components/Savings.tsx`, `sendBuiltTransaction` in `src/lib/send.ts`); the Worker-built deposit and withdraw
      transactions reach the wallet byte for byte as on the old page, with the same quoted floor (`minReceived`). Reviewed and approved 2026-12-09.**
- Proof: `test/browser/next-feature12.test.mjs` (58 checks: four rate states, typing rules, chips, every button reason, quote failure,
  build refused, deposit → receipt → withdraw, history, position and earnings).

### Feature 13 — Swap (Jupiter) — **moves funds**
- [x] Token pickers (`/api/swap/tokens`, `/api/swap/search?q=`, `/api/swap/token?mint=`, `/api/swap/prices?ids=`, `/api/swap/holdings?wallet=`)
- [x] Quote / refresh / slippage (auto + presets) `/api/swap/quote?in=`; build `/api/swap/build`
- [x] Send: `sendProtectedSwap` (Helius Sender with tip, `signOnlyFor`) / `sendVersionedTx`; `/api/swap/record`, `/api/swap/failed`,
      `/api/swap/pending`, `/api/swap/award`, `/api/swap/points`
- [x] Your swaps `/api/swap/history?wallet=` (+ show more), Top swappers this week `/api/swap/leaderboard`, Share this swap
- [x] Jupiter + Titan (SOON) attribution, token info card (market cap, liquidity, holders)
- Send path **built (`src/components/Swap.tsx`, `src/lib/swaptx.ts`) — reviewed and approved 2026-12-09.** The transaction the wallet
  signs matches the old page byte for byte with bot protection off (Jupiter's swap + 0.0003 SOL fee to the treasury), on (+ 5,000
  lamport Sender tip, re-packed through an address lookup table) and with the fee taken in the token (Jupiter's swap unchanged).
- Proof: `test/browser/next-feature13.test.mjs` (81 checks). Two old bugs fixed and asserted: stale "≈ $" lines under the emptied
  boxes after a swap; a shared `?swap=` link lost its pair on landing (two token loads raced and the second reset it to SOL → USDC).
- Also found: `app/globals.css` had not been re-synced after the main merge (missing the market-strip, `.sr-only`, no-site link and
  corner-tuck rules); copied from `css/site.css` again.

### Feature 14 — Soulbound mint (0.1 SOL) — **moves funds**
- [x] `mintCollectible` → `sendVersionedTx`; `/api/collectible/claim`; fixture `test/browser/mint-ix.fixture.json` must match
  — **built (`src/lib/mint.ts`, wired in `Store.tsx`) — reviewed and approved 2026-12-09.** With the same asset key on both pages the
  signed transaction is byte for byte the old one: compute limit 400,000 + Candy Guard `mint_v1` (data `9162c076b8937668 00000000 00`,
  same as the Metaplex SDK fixture, same 15 account flags), 0.1 SOL to `FndhEj…V37m`, signed by the asset.
- Proof: `test/browser/next-feature14.test.mjs` (26 checks: connect first, minted + claimed 250 points, refused by the guard, chain
  error "already has one", existing holder).

### Third-party services (all must keep working)

| Service | How it's reached today |
|---|---|
| solquicks Worker (`solquicks-points.solquicks-45c.workers.dev`) | direct fetch, 69 endpoints above |
| Solana RPC via Helius proxy (`solquicks-rpc-proxy.solquicks-45c.workers.dev`) | direct |
| Helius Sender (`sender.helius-rpc.com`) | swap sending with tip |
| Jupiter | through the Worker (`/api/swap/*`) |
| Reflect | through the Worker (`/api/reflect/*`) |
| Magic Eden | link out + data through the Worker |
| store.fun | link out / cart through the Worker |
| Privy (`auth.privy.io`) | SDK + iframe |
| Solflare (`solflare.com`) | connect-src allowed |
| Solscan | links |
| Google Fonts | CSS + font files |
| jsDelivr | web3.js today → replaced by npm bundle |

### Security headers + rewrites (vercel.json + page CSP)

- [x] `X-Frame-Options: DENY`
- [x] `Content-Security-Policy: frame-ancestors 'none'` (header)
- [x] `X-Content-Type-Options: nosniff`
- [x] `Referrer-Policy: strict-origin-when-cross-origin`
- [x] `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`
- [x] `Strict-Transport-Security: max-age=63072000; includeSubDomains`
- [x] `/img/*`: `Cache-Control: public, max-age=86400, stale-while-revalidate=604800`
- [x] Rewrite `/c/:slug` → index
- [x] Rewrite `/games/moon-rangers/(.*)` → `games/moon-rangers/index.html`
- [x] D3 DNA routing (main, #24/#26) — kept (owner's decision, 2026-12-10). Now `proxy.ts`, Next.js 16's own request hook,
      running D3's `@d3-inc/d3-dna-vercel-middleware` 0.11.1 (same version as main) with Next.js's continue/rewrite/waitUntil.
      Same matcher and fail-open behaviour as main. To allow it the Vercel build is no longer a static export: pages are still
      pre-built HTML, with the proxy in front. `npm run build:static` keeps the plain-file build for the browser tests.
      Configured only by `DNA_API_KEY` in Vercel, **production only**, so previews run it as "disabled" (`x-d3-edge: disabled`).
      `next-proxy.test.mjs` runs the production build against a stand-in decision service: pass, block (403), service down
      (fail-open), not configured, and assets skipped; it fails if `proxy.ts` is removed.
- [x] Page CSP — one policy, the `vercel.json` header, as on main. The Next.js layout had kept a copy of the old meta tag; a
      browser enforces both, so it silently re-blocked self-hosted fonts and blob: images (the bug main fixed). Removed in Step 4;
      `csp.test.mjs` now checks the built page too. Old note: (meta tag in index.html): `default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net;
      style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https:;
      connect-src 'self' https://solflare.com https://*.solflare.com https://api.mainnet-beta.solana.com https://api.devnet.solana.com
      https://*.workers.dev https://sender.helius-rpc.com https://auth.privy.io; frame-src https://auth.privy.io;`
      → becomes a response header; jsDelivr no longer needed once web3.js comes from npm.

### Tests to carry over

- [x] `test/browser/site.test.mjs` — runs against both: `node site.test.mjs` (old page, 735/735) and `TARGET=next node site.test.mjs`
      (Next.js build). Each section now runs on its own, so one failure no longer hides the rest. Sections that drive the old page
      through its own globals (`FoxPoints`, `quoteSwap`, `loadDefiBalances`…) are skipped on the Next.js build, each naming the
      old-vs-new test that covers it (`NEXT_COVERED` in the file). Three had no such test; `next-wallet.test.mjs` was written for them.
- [x] `test/browser/launch.test.mjs` — launch.html unchanged, passes (174/174)
- [x] `worker/test/*` — unchanged backend, all green; `game.test.mjs` now finds the game in `public/` (it read the old root path)

## Log

- 2026-12-10 — D3 DNA routing kept: ported to `proxy.ts`; Vercel build no longer a static export; `next-proxy.test.mjs` added.

- 2026-12-10 — Step 5: suites pass in Firefox and WebKit; preview checked; creator-page 404 on Vercel fixed; hand-off written.

- 2026-12-10 — Step 4: tests on both targets, independent review (logout regression fixed), duplicate CSP removed, Lighthouse level with the old page.

- 2026-12-09 — Money/NFT items of Features 6 and 9–14 reviewed and approved by the owner; ticked.

- 2026-12-09 — Feature 14: soulbound mint. Test 26/26; mint transaction matches old page and SDK fixture. Left unticked for review.

- 2026-12-09 — Feature 13: Swap. Test 81/81; three swap transactions match byte for byte. Send path left unticked for review. globals.css re-synced with css/site.css.

- 2026-12-09 — Feature 12: Savings (Reflect). Test 58/58; deposit and withdraw transactions match. Left unticked for review.

- 2026-12-09 — Feature 11: wallet cleanup. Test 67/67; close, unwrap and burn transactions match byte for byte. Left unticked for review.

- 2026-12-09 — Feature 10: Fox Points top-ups. Test 36/36; the USDC transaction matches byte for byte. Left unticked for review.

- 2026-12-09 — Feature 9: devnet on-chain staking compared. Test 23/23; four transactions match byte for byte. Left unticked for review.

- 2026-12-09 — Feature 6 migrated: Book The Fox (rate card, lookup, slots, basket, bundles, ad slot, Solana Pay). Test 94/94; the USDC
  payment transaction matches the old page byte for byte. Payment item left unticked for review.

- 2026-12-09 — Feature 8 migrated: Moon Rangers tab (stats, charts, explore, lookup, missions, picker, stake card). Test 657/657.
  Devnet on-chain staking code ported in `src/lib/stake.ts`; its transaction comparison is Feature 9.

- 2026-12-09 — Feature 7 migrated: Referrals. Test 33/33.

- 2026-12-09 — Feature 5 migrated: Store (plushie, collectible card) + Games tab. Test 118/118.
  `site.test.mjs` gained `TARGET=next` (serves out/); it needs the old page's globals, so wiring it up is Step 4.

- 2026-12-09 — Feature 4 migrated: Points Flip (one old bug fixed: the button now names the wager it sends). Points test 271/271.

- 2026-12-09 — Feature 3 migrated: daily claim. Points test now 183/183; feature 1 40/40; site 735/735, launch 174/174, CSP 51/51.

- 2026-12-09 — Feature 2 migrated: Fox Points tab (balance, game points, invite, code entry, Top Foxes, how to earn,
  activity). New test 124/124 compares old page and new build side by side; feature 1 40/40; site 735/735, launch 174/174, CSP 51/51.

- 2026-12-09 — Merged main (#22, #33, #34, #35; .vercelignore conflict: kept both lines). Feature 1 migrated:
  Contact tab + sponsored slot. New test 40/40; old suites unchanged (site 735/735, launch 174/174, CSP 51/51).
  CI now builds the Next.js site and runs the new test.

- 2026-12-08 — Merged main (39 commits). Vercel previews had never built: `outputDirectory: "out"`
  made Vercel's Next.js builder look for `out/routes-manifest.json`; removed, Vercel handles the static
  export itself. Main's `proxy` removed here too (see D3 DNA above); its bundle renamed from
  `middleware.js` so Next does not claim it. Tests: site 735/735, CSP 51/51, launch 174/174.

- 2026-10-17 — Step 2: foundation built (see table). Old site + launch tests unchanged (505/507, 170/170).

- 2026-10-17 — Step 1: worktree + branch created, inventory written, baseline tests run, 28 before screenshots (desktop 1280 + mobile 390, live site).
