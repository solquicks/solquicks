# solquicks.com — the list

Written 2026-12-22 from the user's own walk-through. This is the single source
of truth for what is left. A session is tracking it; keep it current as things
land, and do not re-derive it from memory.

The September list is archived at [docs/todo-archive-2026-09-09.md](docs/todo-archive-2026-09-09.md)
— almost all of it shipped.

---

## 0 — Needed from the user

Nothing below this line can finish without these. They are first because they
are the only items Claude cannot do.

| | What | Why it blocks | How |
|---|---|---|---|
| **0.1** | **Resend API key** | No mail sends **at all**. Blocks sign-up codes, "someone bought your item", and the wishlist delivery-address request — the entire community side. | Free account at resend.com, paste the key. Claude sets `RESEND_API_KEY` as a Worker secret and verifies end to end. Safe to set now: nothing is gated on it, so it switches nothing on for members. See 0.9. |
| **0.9** | **Domain verification in Resend — DEFERRED, not refused (2026-12-23)** | Asked and answered "Not now". Until the GoDaddy DNS records are added, `EMAIL_FROM_VERIFIED` stays `"false"` and mail goes from `onboarding@resend.dev`, which only delivers to the Resend account owner. So the owner's own mail works — enough for a booking's calendar invite — and **no customer can be emailed at all**. Nothing may be built that depends on reaching a customer by mail; a paid booking has to confirm on its own page, with a reference. Do not report customer notifications as done while this is open. | The user's call, whenever they want it. Nothing is blocked on it except customer mail. |
| **0.2** | **Titan API keys** | User said they were getting these. | Paste them. |
| **0.3** | **Homepage direction** | See §3. Needs the user's eye before building. | Pick a direction, or react to the FTO iterations. |
| **0.4** | **moon-stake mainnet deploy** | Rebuilt as sBPFv3, 36 tests pass, merged in #47. Needs **~0.8 SOL** and an explicit "deploy it". Never deploy without that. | Fund the deployer, then say so. (The old "1.8 SOL" figure is stale: PR #88 brought the program's rent down to 0.6221 SOL on 2026-12-18.) |
| **0.5** | **MoonPay live keys** | Built and merged, running on sandbox. Goes live on a `pk_live_` key after KYB. | Finish partner signup. |
| **0.6** | **Doma account + registrar terms** | §4.4 cannot register a domain without it. | See §4.4 — Claude to research what Doma actually requires first. |
| **0.7** | **Collector Crypt** | *Possibly already solved.* SP3ND agent status reports `collector_crypt_enabled: true`, so gacha stock may be reachable through the SP3ND key already held. | Claude to check before the user chases a separate key. |

---

## 1 — Creator swap revenue  ← **building now**

**Decided:** creator-favoured **75/25**, split inside the swap, atomically.

**Mostly already built** — PR #101 (`0c7cd98`, 2026-12-21). The creator's three
quarters are paid by transfers in the swapper's own transaction,
`swapCreatorWallet()` resolves the payout wallet from the storefront slug on
the server, and `swap` is already `live: true` in `LAUNCH_FEATURES`. 23
assertions in `worker/test/swap-api.test.mjs` cover it.

`feeAccountFor()` keying on mint alone is **correct, not a bug**: creator
storefronts skip the Jupiter fee account entirely and pay by transfer instead.

### What is actually left

- [ ] **A creator cannot see what they earned.** `/api/swap/earned` reads our
      own `SWAP_FEE_ACCOUNTS` only. A creator's share lands straight in their
      wallet, so nothing in our system records it and nothing on their site
      reports it. They are paid and never told.
- [ ] `games` and `referrals` are still `live: false` — work out what each
      needs before it can be promised to a creator.

---

## 2 — Swap page design, again

The redesign (#111) moved the panel beside the card and fixed the USDC warning,
but **on a desktop browser it is unaligned, mismatched and not symmetrical.**
The user's words. Look at it in a real browser at desktop width before touching
anything — the bug is visual, not structural.

- [ ] Audit the live page at several widths, screenshot each
- [ ] Fix alignment, matching and symmetry
- [ ] Show the user before merging

---

## 3 — Homepage

Today the homepage is the contact page. It should be a **scrollable,
interactive page that connects you to every top feature.**

The user's vision, in their order:

1. **Top bar** — the dropdown menu, the 3 main revenue streams, and the
   login/profile button, with the **ad beneath it**
2. **A business card** — click it and it **flips over** to show all the socials
3. **Scroll down** — each featured revenue stream in turn

Design: start from the house design, and use the **FTO design service** to
produce iterations rather than inventing from scratch.

Earlier mockups exist at `docs/mockups/homepage.html` but were made without
this brief — treat them as scrap, not a starting point.

---

## 4 — FTO: the creator onboarding flow  ← **the main revenue source**

Build it out properly **and use it ourselves.** The flow and its design need
tightening; this is what the business sells.

The order the user wants:

### 4.1 Brand kit from their own picture
Creator uploads their **pfp / brand image** and gets a branding kit applied
across the whole site, laid over our core design — so every client site is
recognisably theirs but unmistakably ours underneath.

*Partly built:* #112 landed colours and a heading font picked at setup. This
extends it to deriving a kit from an uploaded image.

### 4.2 Everything we need from them
- Contact information
- Payment information
- Business information
- **Legal agreements** — identify what we actually need here; may need advice

### 4.3 They pick their features
Choose from the list of features their site will carry. This is also the
answer to the twelve-menu-rows problem: a photographer taking bookings and a
token project running a swap want different front doors.

### 4.4 They choose a domain
Registered **through Doma**, with **our markup on top**.

All domains are held in **our main account**, so the referrals come to us —
we become the **.sol and domain launchpad for Doma**, for creators and projects.

- [ ] Research what Doma's registrar programme actually requires (see 0.6)
- [ ] Markup model and pricing
- [ ] Domain held by us, used by them — and what happens if they leave

### 4.5 Token — **deliberately not in the initial flow**
Set up **after** the site is built. They then choose to launch it **before the
site goes live**, or later. Never a step they have to pass through to get a
site.

### 4.6 Which brings up: a liquidity pool, live on the site
If creators launch tokens, the site needs a pool feature. Scope not yet set.

---

## 5 — Wishlist redesign (page and profile)

Both the Wishlist page and the Wishlist panel in the Profile are poor: **no
picture, no user, no information.**

Each item should show:
- [ ] The item's **picture**
- [ ] The item's **name**
- [ ] A quick line on **what it is**
- [ ] **Why the user needs it**
- [ ] Who asked for it

Needs doing in both places — the menu row (for someone browsing and buying) and
the Profile panel (where a member edits their own listings).

---

## 6 — Open PRs

| PR | State |
|---|---|
| [#113](https://github.com/solquicks/solquicks/pull/113) | Remove the old page — another session's, waiting its turn |
| [#68](https://github.com/solquicks/solquicks/pull/68) | Branded dollar via Reflect — draft, switched off, conflicting. Needs Reflect to whitelist the user before reviving. |

---

## Standing rules for whoever picks this up

- **Ship it.** The user does not want to be asked to merge, or to confirm each
  step. Build, test, open the PR, enable auto-merge.
- **Look at the live page** before claiming a visual thing is fixed. Two
  separate USDC warning boxes shipped green tests while the page contradicted
  itself — the second was only caught by looking.
- **A deploy is not live.** Vercel can report READY while solquicks.com still
  serves the previous build; the domain moves only once **main's** CI goes
  green. Wait for it before judging.
- **Build order for browser tests:** `npm run build:static` for every suite
  except `next-csp` and `next-proxy`, which need `npm run build` to have run
  last. Wrong order gives 500s that look like real failures.
- **Migrations are not applied by the deploy.** Apply by hand:
  `cd worker && npx wrangler d1 execute solquicks-points --remote --yes --file migrations/<name>.sql`
- Bump `BUILD` in `worker/src/index.js` whenever that file changes; CI enforces it.
