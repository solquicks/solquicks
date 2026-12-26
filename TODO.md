# solquicks.com — the list

Written 2026-12-22 from the user's own walk-through. This is the single source
of truth for what is left. A session is tracking it; keep it current as things
land, and do not re-derive it from memory.

The September list is archived at [docs/todo-archive-2026-09-09.md](docs/todo-archive-2026-09-09.md)
— almost all of it shipped.

## Build order

Set by the user on 2026-12-23. This is the order the sections get built in,
whatever order they are numbered in below.

1. **Bookings** — §5b — read half shipped; write half waits on `CALENDLY_TOKEN`
2. **Wishlist redesign** — §5 — **shipped and live** (PR 125)
3. **Creator dashboard** — §5c — **building**; Edit my site API shipped (PR 126)
4. **Homepage** — §3 — **shipped and live 2026-12-23** (PR 138), with the
   orange bar, service arrows, wishlist, referrals and games sections and the
   X Space at $200 **shipped and live 2026-12-24** (PR 146)

**Order after the four, set by the user 2026-12-25** (their words: "once you
finish on everything in the working on now the next important feature to focus
on in the next is the domain buying. then we can do the other 4 under next
together"):

- **First: buying a domain through us** — §4.4b. Built against a stand-in, with
  **no real purchases**, until the open questions at the end of §4.4b are
  answered.
- **Then the remaining four together**, rather than one at a time.

Then, in this order, after all four are done:

5. ~~**Creator merch checkout**~~ — §5c.4 — **cancelled 2026-12-24**: merch is
   store.fun only, so there is no checkout of ours to build. A creator's merch
   links out to **Store.fun** (PR 154); we take nothing on it
6. **Brand kit tool** — §4.1b
7. **Swap and savings graphs, trending filters** — §2b and §5d —
   **shipped and live 2026-12-24** (PR 144): charts, What's moving, less text

The three design jobs — wishlist, dashboard, homepage — each get a mockup the
user approves **before** anything merges. §1 and §2 run alongside; they are
already in flight.

> Everything designed from 2026-12-23 onward uses the **approved homepage look**
> (§3), and is still shown to the user before it is built. That includes the
> swap and savings redesign (§2b, §5d).

> Where the brand kit ranks against the homepage has **not** been put to the
> user. It is listed after the four on the assumption that the four come
> first; if they want it sooner, it moves.

---

## 0 — Needed from the user

Nothing below this line can finish without these. They are first because they
are the only items Claude cannot do.

| | What | Why it blocks | How |
|---|---|---|---|
| **0.1** | **Resend API key** | No mail sends **at all**. Blocks sign-up codes, "someone bought your item", and the wishlist delivery-address request — the entire community side. | Free account at resend.com. The user sets it themselves with `cd worker && npx wrangler secret put RESEND_API_KEY` — **never paste a key into chat**. Claude and verifies end to end. Safe to set now: nothing is gated on it, so it switches nothing on for members. See 0.9. |
| **0.9** | **Domain verification in Resend — DEFERRED, not refused (2026-12-23)** | Asked and answered "Not now". Until the GoDaddy DNS records are added, `EMAIL_FROM_VERIFIED` stays `"false"` and mail goes from `onboarding@resend.dev`, which only delivers to the Resend account owner. So the owner's own mail works — enough for a booking's calendar invite — and **no customer can be emailed at all**. Nothing may be built that depends on reaching a customer by mail; a paid booking has to confirm on its own page, with a reference. Do not report customer notifications as done while this is open. | The user's call, whenever they want it. Nothing is blocked on it except customer mail. |
| **0.2** | **Titan API keys** | User said they were getting these. | Set each with `cd worker && npx wrangler secret put <NAME>` — **never paste a key into chat**. |
| **0.10** | **`CALENDLY_TOKEN`** | The booking work needs it. Scopes, all three ticked at creation: `event_types:read` (open times, and looking the event up so the name and slug are never hard-coded), `scheduled_events:write` (the booking itself), `users:read` (our own account URI). Calendly shows the token once only. | `cd worker && npx wrangler secret put CALENDLY_TOKEN` — **never paste it into chat**. Safe to set at any time: nothing reads it yet, so it cannot affect CI or anything live. |
| ~~**0.11**~~ | ~~**Does the MC price include travel?**~~ | **Answered 2026-12-24 (PR 154): it does not.** Flights and the hotel are paid separately, so the price on the card is the fee alone. The card's wording has to say so before the price goes live. | Done — nothing needed. |
| **0.4** | **moon-stake mainnet deploy** | Rebuilt as sBPFv3, 36 tests pass, merged in #47. Needs **~0.8 SOL** and an explicit "deploy it". Never deploy without that. | Fund the deployer, then say so. (The old "1.8 SOL" figure is stale: PR #88 brought the program's rent down to 0.6221 SOL on 2026-12-18.) |
| **0.5** | **MoonPay live keys** | Built and merged, running on sandbox. Goes live on a `pk_live_` key after KYB, and **KYB needs the LLC**, so the card button stays on test keys until the company exists. Nothing else waits on it: the button works, it just cannot take real money. | Form the LLC, then finish partner signup. |
| **0.6** | **Doma account + registrar terms** | §4.4 cannot register a domain without it. | See §4.4 — Claude to research what Doma actually requires first. |
| **0.7** | **Collector Crypt** | *Possibly already solved.* SP3ND agent status reports `collector_crypt_enabled: true`, so gacha stock may be reachable through the SP3ND key already held. | Claude to check before the user chases a separate key. |

---

## 1 — Creator swap revenue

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

### 2b — Too much data, and a trending list in no order

The user: *"the swapping page and the savings page needs some graphs or
something because its too much data and information. on the token swap page
the trending tokens are also in random order and thres no filter to view top
trading or down bad"*. The savings half is §5d.

**Why it reads as random:** `trendingFrom()` keeps GeckoTerminal's own trending
order and nothing on the page explains it. The live 1h list opens ZEC, SOLC,
Grinch — neither change nor volume in order. Each pool already carries change,
volume and liquidity, so the page has what it needs to sort.

- [ ] Filters: **Top traded** (volume, the default), **Top gainers**, **Down
      bad** — working with the existing 1h / 6h / 24h windows
- [ ] Pull a **wider set before sorting**. The list stops at 10 from one page of
      `trending_pools`, and sorting only those 10 gives a top-volume list that
      is not a top-volume list. Mind the CoinGecko Demo key's limits
- [ ] Keep the **$50k liquidity floor**
- [ ] Small price charts on rows, and a chart for the chosen token
- [ ] Cut the text on show; tuck details behind a tap. **Risk warnings stay
      visible** — they are the thing that must not be tucked away
- [ ] Show the user a design before building

---

## 3 — Homepage  ← **shipped and live 2026-12-23**

**Live.** Built to the approved design in PR 138: `src/components/Home.tsx`,
`app/home.css`, pictures in `public/img/home/`. The front page is the existing
`links` tab, so there is no new tab and no second place for the address to
mean; a creator storefront keeps its own contact page. The business card turns
over by mouse or keyboard, and the ad space wears a bandana until an ad is
booked.

**Two fixes on top of it**, because the page is a sales page and must not say
anything the site cannot do:

- The plushie's price was hard-coded at 40 USDC with no stock shown. It now
  reads both from `/api/store`, the same place the Merch tab reads, so the
  front page and the Merch tab can no longer drift apart.
  *Corrected 2026-12-24:* this entry used to claim the page therefore could not
  offer something that had stopped being for sale. It could, and it did. One
  source does not mean a true source — store.fun's feed has refused us since
  2026-10-17, so `/api/store` was answering from hand-kept numbers that said the
  run was open when it was closed (see the store entry below). Reading one place
  fixes drift between our own pages, nothing more.
- The Launch diagram's four earning streams include **Merch**, which still
  links out to our own store with no per-creator checkout (§5c.4). The user
  approved the page knowing this, so the tile stays; §5c.4 is what makes it
  true. Raised 2026-12-23 and decided: leave it.

The homepage's ad band stays on the front page only. Every other tab keeps the
shared `SponsorSlot` until that tab gets the new look in its own redesign.
Decided 2026-12-23.


Today the homepage is the contact page. It becomes a **scrollable, interactive
page that connects you to every top feature.**

The user approved a design built from the **FTO brand kit** run on their own
picture — "Yes, use this look". An earlier attempt built from the house style
(`docs/mockups/homepage-v2.html`) was rejected: "these look horrible it looks
exactly the same". Both that file and `docs/mockups/homepage.html` are scrap.

### The approved design

Source and screenshots live outside this repo, in
`/Users/solquicks/Developer/stor-trek/homepage-design/`:

| File | What it is |
|---|---|
| `2-homepage-desktop.png`, `3-homepage-phone.png` | the approved design |
| `4-…`, `5-…` | the business card flipped |
| `1-brand-kit.png` | the kit it came from |
| `home.html` (built by `build.py`) | working source — read it for exact sizes and colours, then **rebuild properly as components** |
| `fox.png`, `plush1.png`, `plush2.png` | cutouts from `public/avatar.png` and the plushie photos |

### Tokens

| Role | Colour |
|---|---|
| Fur | `#FE8F35` |
| Ink | `#2F014C` |
| Suit | `#523A5C` |
| Bandana | `#FEFEFE` |
| Stripe | `#FD8BB1` |
| Sky | `#D0DFE2` |

Typeface **Anybody** (Google Fonts, OFL). Headings weight 900 at width 150;
body weight 500 at width 100. **Self-host it the way the site's other fonts
are served, and check the CSP** before merging.

### Section order

Hero, **Launch your own website**, Book, Savings, Swap, Merch, Wallet Manager,
Moon Rangers, then Wishlist, Games, Referrals.

### Build rules

- **Real data only.** Booking names and prices from `/api/booking/types`;
  plushie price and stock from `/api/store`.
  *Corrected 2026-12-24:* "nothing hard-coded" was not true of the plushie and
  has not been since 2026-10-17. store.fun refuses server-to-server requests, so
  that part of `/api/store` is a hand-kept constant in the Worker. The rule
  still holds for everything else; the plushie is the documented exception, and
  the constant carries the date it was last checked against their page.
- **The ad band has two states, both approved** — the slim striped strip when
  nothing is sold, and the booked state below. Build both.
- **Text on Fur, Stripe and Sky is Ink, not white.** White on orange is too
  low contrast.
- **The card flip works by keyboard**, the hidden side is out of tab order,
  and reduced motion is respected.
- The fox cutout is from a 400px original. Keep it **swappable for a larger
  file**.
- The "yourname" sites under Launch are **made-up examples**. Keep them
  generic.
- **This look is solquicks.com's own.** Creator sites keep their own kit: no
  fox, no fur orange, no bandana on their pages.
- Warnings and payment panels **keep their current colours** for now.
- The user has **not** asked for the rest of the site to be restyled. Do not
  do it in the homepage PR.
- Before it merges, send desktop and phone screenshots of the **built** page
  for comparison against the approved design.

### The ad band — approved 2026-12-23

The user approved both states. Source: `home-ad.html`, images
`6-booked-ad-desktop.png` and `7-booked-ad-phone.png`, in
`/Users/solquicks/Developer/stor-trek/homepage-design/`.

**Unsold:** the slim striped strip from the approved homepage.

**Booked, desktop:** a **720x240 picture (3 / 1)** with a **340px Ink panel
beside it** holding the sponsor's name, the headline, the button and a
**"Paid ad"** label. Bandana stripes on both sides of the band, never over the
advertiser's picture.

**Booked, <=1100px:** the picture goes full width at 3 / 1, panel underneath.

**Booked, phone:** still **3 / 1** (about 390x130), so the whole picture shows.
Not the 2 / 1 crop - with `object-fit: cover` that cuts a third off a 3 / 1
image. The user was told the phone ad is shorter than today's and approved it.

Handle these when building it:

- a picture that is **not** 3 / 1 is shown whole, not cropped
- a long sponsor name or headline **must not overflow** the 240px panel
- a booked ad with **no picture** needs a sensible fallback
- Fizzwick Soda and `sponsor.svg` are **made up** - keep them off the live site
- the existing **review step and link handling for ads stay exactly as they
  are**

#### What the slot renders today, for comparison - checked on `main`, 2026-12-23

There is **no written size promise anywhere**: no pixel dimensions in the copy,
the booking flow or the creative upload. Today, in `app/globals.css`, the
canvas is **3 / 1 with a 150px floor** (about 640x213 at the 640px container),
with the headline, sponsor and CTA in a footer row **below** it; on phones
(<=480px) it becomes **2 / 1, min-height 130px**.

So the desktop picture gets **larger** (720x240), and the phone picture gets
**shorter but uncropped**. The user has seen and approved that trade. Leaving a
written size promise for advertisers is still **deferred**, not decided.

---

## 4 — FTO: the creator onboarding flow  ← **the main revenue source**

Build it out properly **and use it ourselves.** The flow and its design need
tightening; this is what the business sells.

### 4.0 What we charge — decided 2026-12-23

- **Setup fee, one off, no monthly:** **$299** for the first 100 customers,
  then **$499**. "First 100" counts **completed setup payments**, and has to be
  counted server-side — a client-side count is a client-side discount.
- **Yearly domain renewal fee:** a flat fee, with a higher one for premium
  names (four letters or fewer). **The figures are not settled** and wait on
  Doma's real pricing for the new extensions, so nothing is built or published
  with a number in it yet.
- **1% of every revenue transaction** on a creator's site, **except token
  swaps**.
- **Token swaps keep their own split on the PAID plans:** 25% of the swap fee
  to us, 75% to the creator (§1). The 1% does not apply on top. **Corrected
  2026-12-24:** this is not universal. Scout takes 50% of everything the site
  earns, swaps included, so the 75/25 split is a paid-plan rule only.

**Superseded in part on 2026-12-24 — see §4.0a.** The $299/$499 setup fee and
the single 1% rate above are replaced by a four-tier model. The swap split and
the "nothing charges anyone yet" rule below both still stand.

Still being settled with the user, so do not assume an answer: refunds, who
owns the domain, what happens on non-renewal or when a creator leaves, and
whether the 9 unused invite codes carry a discount.

### 4.0a Tiers — the user's words, 2026-12-24

Four tiers. **Scout** is free, **Pro**, **Fox** and **Founder** are paid, one
off, no monthly. The name of each is the user's own choice.

| | Batch 1 (100 each) | Batch 2 (300 each) | Batch 3 (open for good) |
|---|---|---|---|
| Pro | $100 | $150 | $200 |
| Fox | $200 | $400 | $500 |
| Founder | $500 | $1,000 | $1,200 |

- **Scout** — free. A free `solquicks.com/c/<name>` address (a
  `<name>.solquicks.com` one needs wildcard DNS that does not exist yet —
  §4.4a), **every feature**, and
  **we take 50% of everything the site earns**. The user confirmed
  "everything": swaps, bookings, merch and ads alike.
- **Pro** — own domain, **Swap free of charge** plus **any three** of the rest.
- **Fox** — own domain, every feature.
- **Founder** — every feature, plus **three years of domain renewal included
  in the price**; renewals start being charged again after those three years.

> **Do not hard-code how many features there are.** It is eleven today and the
> list grows as partner projects join, so "all nine" in an earlier draft of
> this section was already wrong. Count `LAUNCH_FEATURES`, and write the page
> copy so a new feature needs no edit to it. Pro's **three** is a real number
> and stays; the size of the set it is chosen from is not.
- **Paid tiers are 1% of revenue**, as §4.0 already said.
- Batch sizes are **per tier**: 100 of each at batch 1 prices, then 300 of each,
  then open. Counted server-side, like the "first 100" above, because a
  client-side count is a client-side discount.

> The user first said "increases by 50%" and then gave figures that do not
> follow that rule (Fox and Founder double at batch 2). The figures above are
> what they confirmed explicitly, including Fox at $500 for batch 3, which they
> corrected from $600. Use the table, not the rule.

**Invite codes — changed 2026-12-24.** Signing up needs **no code at all**.
Codes become **discounts entered at checkout**: either waiving the setup fee or
a few dollars off, handed out by QR at events. A code **never** discounts a
domain or a renewal, because those cost us real money. The code system itself
is designed later. Removing the requirement needs the safety work that goes
with it — limits per wallet and per IP, a takedown switch, a longer reserved
names list, and the chosen plan and revenue share written **server-side**, not
sent by the page. Agree with the tracking session who builds that.

**Decided 2026-12-24, all of it the user's own call:**

- **Scout's 50% includes swaps.** Paid plans keep 75% of the swap fee and pay
  1% on everything else. This is why §4.0 above carries a correction.
- **Setup fee refunds:** full refund **until the site goes live**, none after.
  **A domain already bought is never refundable**, on any plan — we have
  already paid for it and it cannot be unbought.
- **A domain bought through us is the creator's**, held in our account. Those
  are not opposites: a reseller account has a registrant field, so they are
  the legal owner while we handle renewals. See §4.4b.
- **Renewals cost our price plus $10 a year.** The user's words: *"make it
  only $10 instead of $15"*.
- **Founder's three included years cover names costing us up to $30 a year.**
  Above that the creator pays the difference, which has to be shown at the
  moment they pick the name, not billed later.
- **Checkout codes** waive the setup fee or take $5/$10 off. They **never**
  cover a domain or a renewal, because those cost us real money. An earlier
  note here said 50% off any tier; that is superseded.
- **Burning 2 Moon Rangers gives Founder free**, one burn per account. After
  the three years they pay renewals plus our fee like anybody else. A second
  Founder needs a second account and a second burn.
- **A closed site's personal details are deleted after 90 days**; payment
  records and signed agreements are kept **7 years**. *A lawyer still has to
  confirm this* — do not build to it as settled law.
- **Wallet sign-in is wanted before launch.** The user's words, relayed:
  *"work on the first 2 ( the page plans etc and wallet sign in). get those
  built and live first"*.

> ⚠️ **Two sessions report different things here, so treat it as open.** The
> tracking session says the user chose sign-in **on a creator's proved
> domain**; the security session says the user has **not yet answered** their
> question, which was whether sign-in should happen on the creator's domain at
> all or whether visitors should be sent to solquicks.com to sign in and pay.
> Those are different builds — the first needs a session model change, a
> migration, a signing change and a route-by-route audit; the second needs
> almost none of it. **Do not start either until the security session relays
> the answer.** `docs/plans/creator-domain-sign-in.md` has both designs.

**Handover — the user's words, 2026-12-24:**

- **Takeover:** *"everything goes to the profile of the account that made the
  proposal and they will get full control of the site and we would then
  communicate with them for their yearly renewal"*. The domain keeps working,
  so a proof must **not** be cleared by a takeover.
- **The domain itself is sold:** *"all holders will receive usdc for the
  tokens they old and then once the sale is complete the domain should switch
  off and the new owner has full control of the domain but will have to go
  through the sign up process with us"*. So this one **does** stop the site.
- **Moving a domain away from us:** offered *"for a small fee"*, amount not
  set.

> **A gap nobody has solved.** If a creator brought a domain they hold at
> their own registrar, a takeover cannot move it — we have no access to it.
> The new owner gets the site and not the address. This has to be in the
> agreement rather than discovered by the first person it happens to.

**Open, and blocking any code:**

- **Where a site's rate lives, and who may change it.** `sites.platform_pct` is
  written at launch and **only ever displayed** — the money is moved by the
  hard-coded `PLATFORM_CUT_PCT = 1`. So a tier that set `platform_pct = 50`
  would **show 50% and charge 1%**. A creator must never be able to set their
  own rate.
- **The rate has to be fixed on each order when it is quoted**, the way
  `fee_usdc` and `fee_to` already are, so a tier change cannot alter an order
  that is already open.
- **Rounding, refunds and refund debts at 50%.** Refund handling matters far
  more at half than at one per cent.
- **Downgrade and missed payment:** what happens, and that creators are told
  before their cut changes.
- **Does the swap 25/75 split survive the 50% tier**, or does Scout's 50% apply
  to swaps too? §4.0 gives swaps their own split; the user said 50% covers
  "everything the site earns". These two have to be reconciled.
- **§4.0 and `public/launch.html` must both match before anyone is charged.**

`PLATFORM_CUT_SITES` stays empty until all of the above is reviewed and the
user says yes.

**Nothing may charge a creator until §5c is live in full**, and
`public/launch.html` has to disclose the setup fee, the 1% and the swap share
**before** anyone is charged. It currently says the opposite — see §5c.

The order the user wants:

### 4.1 Brand kit from their own picture
Creator uploads their **pfp / brand image** and gets a branding kit applied
across the whole site, laid over our core design — so every client site is
recognisably theirs but unmistakably ours underneath.

*Partly built:* #112 landed colours and a heading font picked at setup. This
extends it to deriving a kit from an uploaded image.

### 4.1b Brand kit tool — a feature in its own right

Added 2026-12-23. The user: *"this needs to be an added feature and we should
test it out with my pfp to see what it gives us"*.

**One tool, two customers.** It serves creators at setup *and* solquicks.com
itself. Not two versions — our own site is the first thing it is pointed at,
which is also how it gets tested honestly: if the kit it gives us is one we
would not ship, it is not ready to sell.

- [ ] Derive from an uploaded picture: a palette, a heading typeface, and
      whether the picture is pixel art (the `pixel` flag #112 already stores)
- [ ] Feed `cleanBrand()` / `brandProblem()`, which already exist and already
      enforce a 7:1 contrast floor for text on the page and on a card. The
      generator must produce kits that *pass* those checks rather than new
      checks being added to let generated kits through
- [ ] **Preview only.** Colours, the heading font, and how home / book / swap
      would actually look. Nothing on the live site changes until the user says
- [ ] Warnings and payment panels keep house colours — the existing rule
- [ ] Test run on the user's own pfp. If it is not clear which image is current,
      ask rather than guess

**No paid service and no new key is needed.** Pulling a palette out of an image
is canvas work in the browser, the same place the avatar is already shrunk, and
the typeface is a pick from a fixed list. If that turns out to be wrong, say so
before using anything that costs money.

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

**Off hold 2026-12-24.** The user settled the shape: a creator may **bring a
domain they already own**, or **buy one through us and choose who holds it**.
Buying is not built — see §4.4a for what is, and what it would take.

Registered **through Doma**, with **our markup on top**.

**Who owns it — changed 2026-12-23. The creator owns the domain, not us.**

> ⚠️ This reverses what this section said before, which came from the user's own
> walk-through: *"control all the domains from our main account so we get all the
> referrals and basically act as the .sol and domain launchpad for doma."* The
> reversal is recorded as decided. What has **not** been worked through is the
> consequence: the launchpad idea rested on holding the domains, so whether the
> referrals still come to us when the creator is the owner is now an open
> question, and one for Doma rather than for us. Do not treat the launchpad
> ambition as still true without checking it.

### 4.4a Bringing your own domain — shipped 2026-12-25 (PR 148)

The setup flow **offered this and could not do it**. `checkDomain` accepted a
domain only when the registry said it was free — the one thing a creator's own
domain never is — so their own name read as "somebody already owns that one"
and Next stayed disabled. Separately, `sites.domain` was read by nothing: a
site resolves only by `/c/<slug>`, so a domain typed at setup was stored and
ignored.

Now: the address step offers **the free solquicks.com address** (where Scout
ends), **a domain they already own**, or **buy one through us**. The last two
are on the page and **switched off**, because neither would answer yet.

**The address every creator actually gets is `solquicks.com/c/<name>`** —
corrected 2026-12-25, after the page had promised `<name>.solquicks.com`.
Nothing resolves there. The wildcard `*.solquicks.com` is registered on the
hosting project, but **no DNS record exists for it** (`dig` against the
authoritative nameserver returns nothing), and `originAllowed` is an exact
allowlist, so the Worker would refuse the origin even if DNS existed.
Vercel reporting the wildcard as `verified: true` means only that Vercel
accepts the domain is ours — not that anything points at it.

So every address printed or linked is now the path form: the address step, the
preview, the Scout plan, the final page, the Worker's `host` field, and the
**wishlist email**, which had been sending buyers to a dead link. One function
in the Worker (`siteAddress`) and one on the launch page (`publicAddress`), so
when wildcard DNS and its certificate exist this changes in two places.

A creator's host whose site **fails to load** no longer falls back to the main
site. That rendered our own shop, our prices and our wallet at their address,
with nothing on screen looking wrong. It now says the site cannot load, in
different words from "no site at this address".

- A domain is **proved by a TXT record** at `_solquicks.<domain>`, with a fresh
  token per claim so a record left by a previous owner cannot prove it for the
  next. Until proved it **routes nothing and reserves nothing** — needed,
  because the old unique index let an unproved claim on `google.com` stop its
  real owner ever connecting it here. Migration **027** makes that index cover
  proved domains only.
- **A failed lookup is never "not yours."** It reads as unknown and changes
  nothing.
- **Proofs are re-checked weekly** (five oldest per sweep), so a domain that
  changes hands stops serving the previous creator's site. Only a definitely
  absent record un-proves one.
- **Our own hosts cannot be claimed**, and subdomains can be connected, which
  apex-only registration does not cover.

**Known and deliberate:** `originAllowed` is an exact allowlist, so a proved
domain is **not** a trusted origin — a site at a creator's own domain can be
browsed but **cannot make signed-in calls**. Safe default, real limitation,
and a product decision nobody has taken yet.

**Still open:** whether a proof should survive a **handover**. It does today;
the weekly re-check bounds that to a week. Clearing it automatically would
knock a legitimately sold site offline at the moment of sale, which may be
worse. The user has to pick which failure they prefer.

~~**Migration 027 has to run on the live database before the Worker that needs
it**, and that needs the user's own yes.~~ **Done 2026-12-25**, with the user's
yes and before the Worker went out. The five columns and both indexes are on
the live database. **Do not run it again** — its `ALTER`s would fail.

### 4.4b Buying a domain through us — **next**, not built

**Next: buying a domain through us. Design done, being built with purchases
switched off.** The user's order of 2026-12-25 (see Build order). It reuses the
`_solquicks` proof check and host handling that shipped in #148 rather than
copying them.

**Two things this depends on, carried over from #148. The first is only half
answered, and the design is built so that does not matter:**

- **A key that can buy domains can also delete every domain it can reach**, so
  it must be kept away from the key that serves the site. A Vercel token *can*
  be scoped to a single project — that part is confirmed from Vercel's own
  access-token page. What is **not** confirmed is whether a project-scoped
  token is allowed to buy at all, since registrar purchases are billed to the
  team rather than the project. So the design does not depend on the answer:
  the buying key lives behind its own small Worker with a fixed list of
  actions, whatever its scope turns out to be. A separate project on top of
  that is a bonus, not the safeguard.
- **`<name>.solquicks.com` does not work and must not be designed around.**
  There is no DNS record for the wildcard, a wildcard certificate needs
  delegation that nobody has set up, and the Worker's origin allowlist is an
  exact list that would refuse it. Everything addresses as
  `solquicks.com/c/<name>` (§4.4a).

**Registrar decided 2026-12-24: Vercel.** The user's word: *"Use Vercel"*.
Creators' domains are bought through and held in the user's **Vercel**
account, kept apart from their GoDaddy account. Doma can come later, once its
terms are known.

From Vercel's registrar API documentation, relayed and **not yet verified by
this session**: buying works by API with an access token, and there is an
endpoint for the contact details each ending requires. **The registrant can be
someone other than the account owner** — which is exactly what "the creator
owns it, we hold it" needs — **but if their email differs they have 15
calendar days to confirm it or the domain goes to `clientHold`.** So the flow
has to collect registrant details, warn the creator that the email is coming,
and notice when it has not been confirmed. A domain silently suspended on day
16 is the worst version of this feature.

**Check before designing the buy step** (none of these are known yet):
transferring a domain out, renewal by API, prices per ending, and whether a
purchase can be capped so a mistake cannot spend without limit.

The token is a Worker secret **the user sets themselves**. **No domain is
bought, even as a test, without the user's yes on that name and that price.**
Take the creator's payment first, as below.

The alternatives that were researched before the user chose, kept in case
Vercel's terms do not work out. Verify against each provider's own pages;
these come from mixed-date sources.

- **Namecheap** is the lowest bar: API access needs 20 domains **or $50 on the
  account**, no API fee, plus an allowlisted IP. They say they run **no formal
  reseller programme** — you build the storefront and use the API.
- **GoDaddy** is the least certain: reports of 50+ domains, an **API Reseller
  Plan** (the standard Reseller plan has no API), and a funded Good as Gold
  account. Confirm directly.
- **OpenSRS (Tucows)** is XML and tiered pricing — more work, worse for low
  volume.

Three rules if it is ever built: **take the creator's money before buying**,
since we pay wholesale the moment we register; **never quote a flat renewal**,
because a .com and a premium name differ by an order of magnitude; and **say
the domain is not refundable**, because once registered it cannot be unbought.
A reseller account also lets the **creator be the registrant while we hold the
account**, which is how "they own it, we handle renewals" is done — the two are
not opposites.

**Renewals** — the user's rule, and the reason this belongs in the dashboard's
"needs attention" (§5c.2):

- Reminders start **90 days** before renewal.
- If they have neither responded nor renewed by **30 days** before expiry,
  **100% of that site's revenue is diverted** until the renewal is paid.

Four rules the tracking session added and the user did not object to. Treat them
as agreed but not as the user's own words:

- Divert **only up to the amount owed**, never more.
- **Never pay a renewal before the money is in hand.** We are not fronting it.
- The creator **agrees to the diversion at signup**, not when it happens.
- If it is still unpaid **at expiry** the domain lapses and the site falls back
  to `solquicks.com/c/<name>` — so the site survives losing the domain.

- [ ] Research what Doma's registrar programme actually requires (see 0.6)
- [ ] Markup model and pricing

**Blocked on Doma, and their public docs do not cover any of it:** prices,
whether a non-owner can pay somebody else's renewal *(the whole diversion rule
depends on this one)*, transfers out, and referrals.

### 4.5 Token — **deliberately not in the initial flow**
Set up **after** the site is built. They then choose to launch it **before the
site goes live**, or later. Never a step they have to pass through to get a
site.

### 4.6 The creator's token page — a later feature, not scheduled

Named after their `$TICKER`. **Staking and a liquidity pool as one feature**,
not two. Nothing here is on the build order; it is written down so the
decisions below are not lost.

### 4.7 Community takeover vote

Part of the token page. The user's decisions, recorded as given:

- **Proposing** costs **1% of the token supply, burned.** The proposer picks a
  **3, 7 or 30 day** window. **The burn is not returned if the vote fails.**
- **Passes instantly at 69% of staked tokens voting yes.** No minimum turnout,
  and **no snapshot** — people can stake and vote before or after a proposal
  exists.
- **Votes follow the stake, live.** Unstaking removes the vote; restaking from
  any wallet restores the voting power. Locking is optional.

> ⚠️ Read those three together before building any of it. With no snapshot and
> no turnout floor, the threshold is 69% of *whatever happens to be staked at
> that moment* — so if little is staked, a small holding decides it, and anyone
> may buy, stake and vote inside the proposal's own window. The burn is the only
> real cost of trying. **The tracking session reports the user chose this
> knowing that risk**, so it is recorded rather than argued with; it is written
> out in full here because it is the kind of thing that reads as a bug later.

**On passing, these move to the proposer's solquicks.com account:** site,
settings, slug, domain, future revenue *including the swap share*, pool fees,
token controls.

**Stays with the founder:** personal wallet, money already paid out, their own
login and profile.

**Open, and needed before this can be built:**

- Customers' private details from past orders transfer to **nobody**
  automatically. **Unshipped orders still have no rule** — somebody has to ship
  them.
- Creators must **see and accept these rules before attaching a token**, not
  before taking over.
- Once a token is attached the domain would have to sit in a **neutral holding
  contract**. Whether Doma supports that is unconfirmed — and note it pulls
  against §4.4's "the creator owns the domain".
- Staking holds **other people's tokens**, so any program needs a security
  review, and **no mainnet deploy without the user's explicit "deploy it"**.

---

## 5 — Wishlist redesign (page and profile)  ← **approved, building**

Both the Wishlist page and the Wishlist panel in the Profile were poor: **no
picture, no user, no information.**

**Design approved 2026-12-23: option A, one row per item.** Mockup at
`docs/mockups/wishlist.html`. The user saw both layouts and the Profile panel
and picked the row.

Each item shows:
- [x] The item's **picture**
- [x] The item's **name**
- [x] A quick line on **what it is**
- [x] **Why the user needs it**
- [x] Who asked for it — with their own picture, not just a name

### The three questions the design was stuck on, and how they were settled

- **Where the picture comes from:** the member supplies it, by the same route
  a profile photo already takes — shrunk to a square in the browser,
  size-capped, never SVG. Our server never fetches a link a stranger chose,
  which is the thing this project's own audit rules exist to stop.
- **SP3ND was not rejected on principle, only on evidence.** It cannot be
  tested from here: its keys are write-only in Cloudflare and no endpoint
  returns product data without starting a real claim against somebody's
  address. If it does return images, it fills the same column later.
- **The price** is the member's own rough figure, shown as `~$99` and never as
  a promise. SP3ND's reply at checkout stays the only thing that can authorise
  a charge.

### Schema

`note` already existed and becomes the **why**, with no migration. Migration
`016` adds `summary` (the **what**), `image` and `price_usd`.

- [ ] **Run the migration before the deploy** —
      `cd worker && npx wrangler d1 execute solquicks-points --remote --yes --file migrations/016-wishlist-item-detail.sql`.
      The deploy does not apply migrations. Additive columns, so safe to run first.

### The two checks that had to come with it

- [x] **Only the creator can edit or take down an item**, and a **claimed or
      bought one cannot be edited at all.** Both conditions live inside the one
      `UPDATE` statement rather than in a check before it, because a check and
      a write can disagree and a single statement cannot. This closes a real
      attack: list something cheap, wait for a stranger to claim it, then edit
      it into something expensive before they pay.
- [x] **The picture is validated on the server too**, not only in the browser:
      data URL only, PNG/JPEG/WebP, size-capped, **never SVG** — an SVG is a
      document that can carry script, rendered on a page strangers read.

### Two more found in review, both fixed in the same PR

- [x] **The page's owner can take anything off it.** There was no owner
      take-down at all: anyone could leave a picture on somebody else's public
      page and be the only person able to remove it. An owner who cannot
      moderate their own shopfront does not really own it. Scoped to that
      site — a creator moderates their own page and nobody else's, and the
      main site's owner is **not** a global moderator of every storefront.
- [x] **Pictures are no longer carried in the list.** Measured rather than
      guessed: at 256px webp q0.85 a flat graphic is ~1 KB, a realistic
      product shot ~7 KB, pure noise ~67 KB. The first cap of 220 KB was ~30×
      what a real picture needs, and at 200 items an adversarial list would
      have been ~44 MB in one response with every byte read out of D1 on each
      load. The cap is now 96 KB and each picture has its own address,
      `/api/wishlist/photo/<id>?v=<fingerprint>`, cached immutably with an
      ETag.
      - The version is a fingerprint **of the picture**, not `updated_at`.
        `updated_at` was wrong twice over: it changes when the *price* changes,
        throwing away a perfectly good cached picture, and it does *not* change
        when two edits land in the same millisecond, serving a stale one.

Both are mutation-tested: breaking the owner check, the status check, or the
picture check each makes the suite fail. So does breaking the
site scope on owner take-down — though **only after the test was fixed.** The
first version of that test passed for the wrong reason: the creator in it was
not an owner of the target's site either, so it failed on the ownership check
and never reached the site clause at all. The mutation is what found that.

Also added `test/browser/next-wishlist.test.mjs` — **there was no browser test
for this page at all before**, so the whole redesign was otherwise unverified.
Wiring it into CI turned up that the `next-feature*` glob had been silently
skipping five suites (`next-wishlist`, `next-profile`, `next-swap-redesign`,
`next-logout`, `next-wallet`); they ran locally and nowhere else. Now listed
explicitly.

---

## 5b — Bookings: Calendly, conflicts, and MC  ← **next**

**The rule that shapes all of it, in the user's words:** a calendar clash must
*never* stop someone booking or paying. "worst case is i reimburse them but 90%
of the time i will move things around for the paid service."

That rules Calendly out as the thing that puts bookings on the calendar:
`POST /invitees` books against an event type's availability, so the clashing
times and the multi-day MC — exactly what the user cares about — are what it
will refuse. A 60-minute event type cannot express three days.

- [x] **Open times as a hint, never a gate.** Shipped in the read half. One
      correction to what this line used to say: it does **not** replace the
      7am–11pm rule, because the later instruction was to leave those hours
      alone. The site's own hours still decide which slots exist; Calendly only
      says which of them the user is free for. Worth knowing before the picker
      is looked at: the live Calendly availability is **3pm–1am New York**, so
      against a 7am–11pm grid most mornings now come back marked. If that looks
      wrong on the page it is the two schedules disagreeing, not a bug — the
      user's call which one wins.
- [x] **A clash says so before payment.** A marked slot reads "to be confirmed",
      in grey rather than the crimson a surcharge gets, with a line under the
      picker saying it can still be booked and paid for. `unavailability_reasons`
      is never read and never passed on, and the response carries no scheduling
      link, account URI or event URI — asserted in `worker/test/calendly.test.mjs`.
- [ ] **Flag, don't refuse.** The overlap check marks a booking "time to be
      confirmed". The protection against charging one booking twice stays a
      hard refusal — these two must not share a code path. *Still to do: the
      flag is on the picker, not yet stored on the booking row.*
- [ ] **Calendly first, invite second.** Try `POST /invitees`; on success email a
      plain "booked and paid". On refusal or non-applicable, send an `.ics`.
      Avoids the booking landing twice. A refusal is a normal outcome.
- [ ] **Prove the invite lands** before relying on it — Gmail may not add an
      invite from an unknown sender without the user accepting it. Keep
      `calendarSync()` and `docs/google-calendar.md` until it is proven.
- [ ] **`consult` gets a time before payment.** It is mode `'async'` today.
- [ ] **MC pays up front:** 2 or 3 days and a start date, **$1,500 for up to 2,
      $2,000 for 3**, worked out server-side from the day count — never trust the
      browser. `MC_MAX_DAYS` becomes 3. Calendar entry spans the days bought.
      Report which bundles include MC before touching their prices. Travel
      wording waits on §0.11.
- [x] **The scheduling URLs in the tests are fixtures, not the real link.** All
      of them now use an obviously invented account and path. **Nothing about
      the account may be written down anywhere in this repository** — not the
      event's slug, not its name, not the page address, not a URI. Taken
      together they are the private scheduling link, this repository is public,
      and the user's rule is that it must not be reachable from anywhere on the
      site. The worker looks the event up live precisely so that no string here
      ever has to name it.
- [ ] **Remove `CONSULT_CALENDLY` and the link in `Book.tsx`.** Belongs with the
      write half, since that is where `consult` starts getting a time before
      payment rather than a link afterwards.
- Free plan: `POST /invitees` works on it (release note 2026-11-03) at **5 calls
  per user per day**, so retries must not burn through that. One event type
  serves every timed service — put the service name and our reference on the
  booking. Location is Google Meet. Calendly offers 4h notice / 60 days; our
  24h / 30 days stays on top.
- One test booking is approved by the user, to be cancelled right after. It
  waits only on §0.10.

**Read half shipped 2026-12-23.** `calendlyEventType()` looks the event up every
time rather than naming it: on the live account the name and the slug
disagree, the slug being left from when the session was a different length, so
anything built on either string would have been built on something untrue.
Neither string is recorded here — together with the account's page name they
are the private scheduling link. `calendlyOpenTimes()` returns
a Set of instants, or `null` when the question could not be asked at all —
those two must never be confused, because treating `null` as an empty set would
tell every visitor the calendar is full whenever it is merely unreachable. The
endpoint answers `calendar: 'live' | 'unchecked'` so the page can tell which it
is. Nothing in the hold or confirm path calls any of it, so no Calendly failure
can stop a sale.

---

## 5c — Creator dashboard

The user wants **all three parts in the first release**. A creator who is paying
a setup fee and giving up 1% needs somewhere to see both.

### 5c.1 Earnings — **shipped** (PR 136)
Totals by month, broken down by feature, with the handover window honoured so
a new owner is never shown the last owner's money. It says plainly that we
take nothing yet; **that wording has to change in the same PR that switches
the 1% on, and report the amount actually taken.**

### 5c.2 Needs attention — **shipped** (PRs 135, 137)
Everything waiting on the creator: enquiries, work to do, times to agree, and
jobs coming up soon, each with a way to reach the customer and a Done that can
be undone. Merch orders and domain renewals join it when those ship.

### 5c.3 Edit my site
Their services, prices, merch, colours, pages, and payout wallet.

**Shipped so far:** site details (PR 126), services and prices per site
(PR 128), merch as links per site (PR 128), their own opening hours and
timezone (PR 129), and where they are paid (PR 131, §5c.5). Still to build:
the screens themselves.

### The store.fun feed, and what the shop may claim — 2026-12-24 (PR 145)

The shop no longer offers a plushie whose run store.fun has closed.

store.fun's API has refused anything but its own website since 2026-10-17, and
that is not fixable from here: the same 403 comes back from a home connection
sending full browser headers, so it is neither our server headers nor a Worker
IP. The numbers stay hand-kept in the Worker, **last checked against their
product page on 24 December 2026**, when it read: 40 USDC, 8 sold of 100, and
the sale **ended**.

The fallback had said the run was open. For about two months the Merch tab read
"92 available" over a Buy Now button. The front page never had that button — it
offers "Shop merch", which opens the tab — and because the fallback reported the
run as open it printed no stock line at all, so it showed the plushie and its
price with nothing to say the sale had closed. (Corrected 2026-12-24: an earlier
draft of this entry and of PR 145 said the front page showed Buy Now. It did
not.)
A closed sale and a sold-out one are now separate facts, worded separately: a
closed run can have most of itself unsold, so "Sold out" would misstate the
stock and a count would misstate whether anyone can have one.

- **When the run reopens, change the constant and its test together.** They are
  commented as a pair.
- **Open question for the user:** whether the plushie keeps a card at all now
  the run is closed, or should read as a past run. Asked 2026-12-24.
- Worth remembering: the test asserted the run was open, so the suite agreed
  with the code and both were wrong about the outside world. Green tests are
  weak evidence wherever we mirror a service we do not control.

### 5c.4 Creator merch — ~~checkout~~ **cancelled 2026-12-24**

> **Do not build the creator checkout.** Merch is **store.fun only**. Their
> terms have store.fun handling payment, shipping and refunds, so the sale
> never passes through us and **our 1% cannot reach it** unless store.fun
> agrees to share, which nobody has asked them. The page must not claim
> otherwise. This replaces the 2026-12-23 decision below.
>
> **Consequence that is still in the product:** the approved dashboard shows
> **merch income**, **"14 orders"** and **"2 orders to ship"**, and none of
> those has a data source now or can have one. They have to come out of the
> dashboard rather than keep showing invented numbers. **Owner not yet
> agreed** between this session and the tracking session — settle it before
> either touches `Dashboard.tsx`.

The 2026-12-23 decision, kept for the record: *"links first then directly
into checkout"*. Listings now, the real checkout straight after the homepage.

**Why it was thought unskippable at the time.** The approved dashboard shows
merch income, "14 orders" and "2 orders to ship", and the rule is 1% of all
revenue except swaps. None of that can be true while the sale happens on
somebody else's site — we never learn that it happened.

**Until the checkout exists:**

- Leave merch income and "orders to ship" **out** of the dashboard. Do not
  show them as zero; a zero is a claim, and we have no count at all.
- The merch editor **tells creators buyers pay on the linked site**.
- **No 1% is shown or claimed** on linked merch.
- **No stock counts** on a creator's shop — done in PR 129. Nothing here ever
  learns a thing sold, so "3 left" would stay 3 after the last one went. The
  creator marks a thing gone by setting its quantity to none.

**Send the peer a short plan before writing any of it**, covering: payment
straight to the creator's wallet with the 1% taken in the same transaction;
stock holds so two people cannot buy the last one; delivery addresses visible
only to that creator and deleted after a set time; order status; and refunds.

### 5c.5 Being paid, and getting back in — **decided 2026-12-23**

Where a creator is paid is the one setting that, if it moved without them, would
quietly send their whole income somewhere else. So it does not move on a login.

**Changing it normally.** Two signatures: the wallet being paid today, and the
one taking over. Both sign the same words, which name the site and say what is
about to happen. The second signature is not ceremony — it is what proves the
new address can actually be opened by somebody, which is how a typo gets caught
before a month of earnings goes to an address with no key behind it.

**Built, with tests — [#131](https://github.com/solquicks/solquicks/pull/131).**
That PR also fixes something the feature exposed: a payment used to be checked
against wherever the site was paid *at the moment the money landed*, not the
address the customer was actually shown. Harmless while a wallet could never
move; a lost payment the day it could. The payee is now written when the price
is locked.

**If the wallet is gone.** Two ways back, approved 2026-12-23:

Both of these recover the **signing-in** wallet, which is the one that cannot
be replaced any other way. A lost *payout* wallet needs none of this: the owner
simply names a new one, which is the point of keeping the two apart.

1. **A backup wallet**, added at setup or later. Adding, changing or removing it
   is itself signed by the signing-in wallet, and the backup signs when it is
   added. If the signing-in wallet is lost, the backup and the new wallet
   together hand the site over.
2. **No backup: a request, then a wait of seven days.** The current wallet can
   cancel it at any point in that week, and nothing moves unless the user
   approves it themselves at the end. An unapproved request lapses. Identity is
   checked by the creator getting in touch through the account already listed on
   their own site — we ask for no identity documents and keep none.

**A creator can be paid somewhere other than where they sign in — the user's
call, 2026-12-23.** Their words: *"yea add the feature for creators to add a
seperate wallet if they want."*

Three wallets, and the screen should name them exactly like this:

| | What it does |
|---|---|
| **Signs in** | `sites.wallet`. Owns the site, edits it, moderates its lists. |
| **Gets paid** | `sites.payout_wallet`, optional. Receives money and nothing else. Null means the signing-in wallet is paid, which is the default. |
| **Backup** | Not built. Recovers the **signing-in** wallet. |

**Why that split needed care.** `treasuryFor()` was answering both "who owns
this site" and "who gets paid", which was only ever safe because they were the
same wallet by definition. It is now two functions — `ownerOf()` and
`payeeFor()` — and every one of the seventeen callers was gone through. Four
meant ownership: posting announcements as the owner, the wishlist moderator
flag, the owner's own unlimited wishlist, and removing a wishlist item. The
rest are money. Left as one function, a wallet whose only job was to receive
money would have gained moderator powers over somebody else's wishlist.

**What it takes to change each.** Both need a signature, never just a session.

- **Gets paid**: the owner signs, and any newly named wallet signs too — that
  second signature is what proves somebody holds it. Immediate the first time.
  Replacing one that already exists waits 24 hours, and either the owner or the
  wallet currently being paid can cancel in that window, with no signing flow
  needed to stop it. So a lost payout wallet is simply replaced by the owner —
  no recovery request.
- **Signs in**: the two-signature flow, unchanged. It deliberately does *not*
  move the payout wallet, and the screen must say so. It does record when
  ownership moved, so a payout change in the next 24 hours waits as well — a
  stolen signing-in wallet must not be able to redirect the money as its next
  step.
- The two sign **different words**, and their requests live in **different
  tables**, so neither can be presented as the other.

**For a community takeover (§4.7, not built):** ownership transfers to the
proposer and the payout wallet is cleared, so the new owner is paid.

**Still to settle before this is built:**

- A creator who has lost their wallet cannot sign in at all, so the request has
  to be fileable from outside the dashboard. That needs the email sender (§0.1)
  before it can be finished.
- **A backup wallet changing the payout address waits 24 hours**, cancellable by
  the main wallet — decided 2026-12-23. A backup is set up once and then never
  used, so it will be stored worse than the main wallet; if signing with it
  moved income instantly it would become the easiest way in. A day costs an
  honest creator rotating wallets almost nothing. But it only protects somebody
  who is told the request exists, so it is not real protection until creator
  notifications work (§0.1).
- **Creators need a contact email** for those notifications, and it must never
  appear on their public site.
- While a request is open the site must be able to stop taking payments, so
  money does not keep arriving somewhere nobody can reach — and a stranger
  filing a request must not be able to shut a working shop. Pausing is the
  user's own call, after they have checked who they are talking to.
- Creators still get no notification of anything, bookings included (§5c.2).
  Until they do, there is nobody to notice a change they did not ask for, which
  is what the cancel window depends on.

### What the code actually does today — checked on `main`, 2026-12-23

- **A creator's site shows our services and our merch.** `/api/booking/types`
  returns the global `BOOKING_TYPES` and `/api/store` returns solquicks's own
  product. Payment is already routed per site — `treasuryFor()` quotes the
  creator's own wallet — so the money goes to the right place while the rate
  card and the shelf are still ours. Both need scoping per site.
- **The 1% moves no money.** `LAUNCH_PLATFORM_PCT = 1` is written into
  `sites.platform_pct` at launch and echoed back, and nothing ever reads it
  again. Payments go whole to the creator's wallet. The creator swap's
  one-signature two-transfer split is the pattern to copy, with payment
  verification checking **both** transfers, not just the creator's.

  **Decided 2026-12-23, and being built now.** The 1% comes out of whatever is
  on its way to the creator, on every income type **except swaps** (which
  already have their own 75/25 split), and goes to the existing
  `TREASURY_WALLET`. "Profit" means the money coming in, with nothing deducted
  first; for wishlist and cleanup that is 1% of the creator's *fee*, not of the
  item price or the rent reclaimed. Rounding is down, at micro-USDC, so the two
  parts always add up.

  **Refunds, decided 2026-12-23:** the buyer gets our 1% back too. The creator
  returns their 99% and we return what we actually received; if our share was
  recorded as not taken, we owe nothing. **The Worker never sends it** — a
  refunded order records what we owe, the buyer's paying wallet and the ref,
  and shows it to the user as something to send by hand from the treasury,
  marked returned only after the transfer is checked on chain, and only once.
  The creator's refund screen asks them for their own share and says ours comes
  back separately. Earnings must not count a refunded order, and `ourCut` drops
  by what was returned.
- **There is no way to change anything about a site after launch.** There is no
  `UPDATE sites` anywhere in the worker — not the name, not the colours, not the
  payout wallet. So 5c.3 is all new build, not an edit of something existing.
- **`public/launch.html` promises the opposite of the business model.** Line 366
  says "You keep the money it makes" and line 469 says "Nothing passes through
  us on the way". Both have to go before anyone is charged.

### Rules
- **Changing the payout wallet redirects a creator's income**, so it takes a
  fresh wallet signature of its own — not just a live session.
- **Design first.** A mockup the user approves before any of it merges, same as
  the wishlist and the homepage.

---

## 6 — Shipped since this list was written

| What | PR |
|---|---|
| Staking 100 → **1,000** a day, split at `2026-12-23T00:00:00Z` so the past is not repriced; Season 1 on 1 April 2027 | [#121](https://github.com/solquicks/solquicks/pull/121) |
| Security fixes — rate limits, database use, wishlist payment checks | [#117](https://github.com/solquicks/solquicks/pull/117) |
| Swap page no longer looks like a phone on a desktop — **still needs the user's look** (§2) | [#120](https://github.com/solquicks/solquicks/pull/120) |
| Wallet Manager and Wishlist back in the menu | [#115](https://github.com/solquicks/solquicks/pull/115) |

---

## 7 — Open PRs

Shipped 2026-12-25: **#113** (the old page removed — `index.html`, `js/` and
`css/` are gone, so the site is the Next app alone), **#148** (a domain you
already own can point here), **#152** (the partner credit in the header),
**#154** (creator merch linking to Store.fun, travel paid separately), and
**#150** / **#151** / **#156** / **#157**.

**Migration 027 has been applied to the live database** — the five columns and
both indexes are there. Do not run it again; its `ALTER`s would fail.

| PR | State |
|---|---|
| [#153](https://github.com/solquicks/solquicks/pull/153) | Checkout, part one — the entitlements table, and `plan` / `swap_pct` / `renewals_included_until` on `sites`. Another session's. Migration **028**. |
| [#155](https://github.com/solquicks/solquicks/pull/155) | Checkout, part two — each site charged its own plan's rate, **switched off**. Stacked on #153. |
| [#149](https://github.com/solquicks/solquicks/pull/149) | This list. Docs only. |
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
