# Launch your own website — the setup flow

**Status: a plan, not a build.** Nothing here is written yet. Written 24 December
2026, for the user and the security session to pull apart before any code.

**Revised the same day after that review**, which found five things that had to
change. The one worth naming here: I had written that we hold creators' domains,
when §4.4 records the opposite as decided on 2026-12-23. I took the user's
original walk-through as current without checking the list, and raised an alarm
about a problem that decision had already settled. Section 4 is on hold.
Corrections are marked in place rather than quietly swapped, so the shape of what
I got wrong stays visible.

This is the flow a creator goes through to get their own site, and the user has
called it the main revenue source. It is also the only part of this project that
collects somebody's business details, takes a fee, and has them accept an
agreement — so it is the part most able to do real harm if it is sloppy, and the
part where "we will tidy it later" is least acceptable.

Three things make this different from everything built so far. It handles
personal and business data rather than wallet addresses. It charges a fee before
the creator has anything to show for it. And it ends with us holding a domain
that somebody else paid for. Each of those needs a decision from the user, and
two need a real lawyer.

---

## What already exists

More than I expected, and the plan builds on it rather than replacing it.

- `/api/launch/create` makes the site: invite code, slug, name, three top tabs,
  up to twelve more, avatar, token share. It already takes the payout wallet
  from the signed-in session rather than the form — a security fix from
  2026-10-29, and the right pattern to copy everywhere below.
- `sites.brand` holds four colours, a heading typeface and a pixel-art flag,
  validated by `cleanBrand()` on the way in **and** on the way out, so a row
  edited by hand gives the house look rather than a broken page.
- `sites.payout_wallet` already separates where money goes from who owns the
  site, and a receive-only wallet has no say over anything.
- Avatars already accept either an `https:` URL or an inline `data:` image, so
  an upload needs no new storage.

What does not exist at all: any contact detail, any business detail, any fee,
any agreement, and anything to do with domains.

---

## 1. The brand kit from a picture

The creator uploads their pfp and gets colours back, which is the part the user
asked for by name.

**Derive in the browser, not on the server.** The picture goes into a canvas, the
palette comes out of the pixels, and the creator adjusts what they get. The
server never receives the image for this purpose and so never has to store it,
keep it, or explain it. The only thing that reaches the Worker is four colour
values, which go through the existing `cleanBrand()` unchanged. This is both the
simplest build and the best privacy answer, and it is why I would not do it
server-side even though that would be easier to test.

**A derived palette is a suggestion, never the final answer.** Two constraints
the extraction cannot be trusted with:

- **Contrast, enforced by the checks that already exist.** `brandProblem()`
  already refuses any kit whose ink falls below 7:1 against the page background
  or against a card, and `brandShades()` and `onAccent()` already work out the
  rest. The generator's job is to produce kits that pass those, not to invent a
  second set of rules beside them — an earlier draft of this plan proposed
  writing new contrast handling, which would have left two sources of truth for
  the same question. A palette pulled from a picture will cheerfully produce an
  unreadable page, so the generator adjusts until `brandProblem()` is happy, and
  **tells the creator which colour it moved and why.** Silently changing the
  colour somebody picked looks like a bug; saying "we darkened this so your text
  stays readable" looks like care. A creator still cannot choose an unreadable
  site, because the people harmed by that choice are their customers.
- **The warning colours are not theirs.** Payment panels, refund notices and
  anything that says a sale has closed keep house colours. A creator whose brand
  is red must not end up with a red "paid" badge, and a creator whose brand is
  green must not get a green failure. This is already the decided position and
  the plan keeps it.

**Only uploaded files, never a remote URL.** Reading pixels back out of an
`https:` avatar fails unless that host allows it, and the way round that is a
server-side proxy, which is a request-forwarder we would have to defend. Not
worth it for a convenience. Uploads only: PNG, JPEG and WebP, **never SVG**,
capped in size, shrunk through the same `squarePhoto()` approach `Account.tsx`
already uses.

**Open question for the user, small:** whether the uploaded picture is also kept
as the site's avatar by default. My suggestion is yes, with one tick, since
otherwise everyone uploads the same image twice. One honesty point if it is:
ticking it means the shrunk copy **does** reach us, so the screen must not keep
claiming the picture never leaves the device. It says one thing when the tick is
off and another when it is on.

---

## 2. What we collect, and why each thing

Security asked for this list explicitly. The rule I have applied is that every
field has to earn its place by naming what breaks without it, and anything that
cannot is not collected. The short list is the point.

| What | Why it is needed | If we skipped it |
|---|---|---|
| Contact email | The only way to reach a creator about their own site: a failed payout, a recovery request, a domain about to expire | Everything silent. Wallet recovery is already blocked on this |
| Display name and handle | Printed on their own site | — |
| Payout wallet | Where their money goes | Already exists |
| Country | Whether we may sell to them at all, and the tax question below | Cannot answer either |
| Business name and number, *if they have one* | Invoicing a company rather than a person | A sole creator should not be made to invent one |

**Not collected, deliberately:** no card number, no bank account, no routing
number, no government ID, no address. The fee is paid in USDC by the same wallet
flow the rest of the site uses, so there is no card to store and no card data to
lose. If card payment is ever wanted, it goes to a provider who holds those
details and we never see them.

**Country is cut from this list until somebody can say what we do with the
answer.** An earlier draft collected it and pointed at "the tax question below",
which was not written anywhere — a field collected for a reason that does not
exist yet is a field collected for no reason. It comes back when there is an
answer to point at.

**These details do not live on `sites`, and that is a correctness point rather
than a tidiness one.** Handover works today: a site changes hands, slug intact.
Anything hanging off the slug is readable by whoever owns the slug next, so an
email and a business name stored there would hand the previous owner's private
details to the new one. They go in their own table, keyed by **site and owner
wallet together**, and a new owner reads none of it: they give their own details
and sign the agreement themselves. A sold site is not a sold identity.

**Who can read it.** The creator, and the user as the operator. Not other
creators, not a site's own visitors, not a later owner, and not the payout wallet
— which stays a destination with no read access, as it already is. Contact email
must never appear in any public response, error, log or file in this repo: the
wallet recovery review made that point about recovery requests and it applies to
every route that touches a creator.

**How long it is kept — and one period cannot cover all of it.** An earlier
draft of this plan gave a single number for everything, which was wrong:

- **Contact and business details** live as long as the site, then go after a
  grace period. **DECISION for the user:** how long. I suggest 90 days, and I
  have no strong basis for that number beyond it being long enough to settle an
  argument and short enough not to be a store of data nobody is using.
- **Payment records and signed agreements may have to be kept far longer**, and
  that is not a number I can pick. It is an accountant and lawyer question, and
  it is also the one case where keeping data is the safer option rather than the
  riskier one — a deleted agreement is a dispute nobody can settle.

Two things that follow and are easy to forget: a deletion that leaves copies in
database exports has not deleted anything, and a creator who hands over personal
details is owed a privacy notice saying what we hold and for how long. Neither
exists yet.

---

## 3. The fee

The decided figures are $299 for the first hundred creators and $499 after, plus
a yearly domain fee that waits on Doma's own prices.

**Nothing is charged until the creator can see what they are buying.** The flow
builds the site first — brand, pages, name — and takes the fee at the end, with
the site ready to go live on payment. Charging first and building after would
mean a creator who abandons halfway has paid for nothing, and we would be
holding money for a site that does not exist.

**It is a sale, so it follows the rules the rest of the site already follows.**
The amount and what it buys are shown before the wallet is asked to sign. The
invoice is checked server-side against the payment, as bookings already are. A
payment that arrives twice does not charge twice.

**"The first hundred" is a server-side count of completed payments**, never a
number the page keeps. The price is locked when it is quoted, so somebody who is
shown $299 pays $299 even if two others complete while they are signing. Two
people paying for place one hundred both get the price they were quoted — the
cheaper mistake, and the only one that does not involve charging somebody more
than they agreed. A late or duplicated payment is handled the way bookings
already handle it rather than a new scheme invented here.

**Open question for the user, and it matters more than it looks:** what the fee
buys if the creator is unhappy. A setup fee for work already done is normally not
refundable, but "not refundable" has to be said plainly before they pay, not
discovered afterwards. This needs the user's decision and the wording needs a
lawyer.

### The gate that stops any of this charging anybody

Recorded in §4.0 and not optional: **nothing may charge a creator until §5c is
live in full**, and the launch page has to disclose the setup fee, the 1% and the
swap share **before** anyone is charged.

**The list is right and an earlier draft of this section was wrong twice over.**
I had written that the page merely mentions no price, an omission rather than a
false claim. That came from searching for words like fee, cost and price, which
misses the way the page actually puts it. What it says, live today:

- **"You keep the money it makes."** Line 366, in the opening pitch. That is a
  claim, not an omission, and it is flatly at odds with a setup fee and a 1%
  cut. §4.0's list names it as one of two lines that have to go.
- **"Nothing passes through us on the way."** Line 469, in step 3. True of
  bookings and the ad slot paying direct, and **untrue the moment the 1% split is
  switched on** — which is now built and waiting. The other line §4.0 names.
- **"an asset you own rather than a name you rent"**, of the domain. Noted here
  because it bears on section 4 rather than on the fee: the live page already
  promises creators own their domain.

Where I was also wrong in the other direction: the page is not silent about the
platform share. `paintSplit()` in `launch.js` draws a "Platform fee" row with the
percentage in step 3, so that one per cent is disclosed, if late in the flow.
What appears **nowhere at all**, in either file, is the setup fee or the swap
share.

So the accurate statement is: one claim that must be deleted, one that becomes
false when the split goes on, the 1% disclosed but late, and two charges never
mentioned. The gate stands exactly as §4.0 writes it.

---

## 4. The domain — ON HOLD, and I had this wrong

**An earlier draft of this plan said domains are held in our account and that a
creator therefore pays for an address they do not control. That is not what the
project has recorded.** §4.4 says, as a decision dated 2026-12-23: *"The creator
owns the domain, not us."* I wrote the older position — taken from the user's
original walk-through, which did say control the domains from our main account —
without checking whether it still stood. It does not, and I raised an alarm
about a problem the recorded decision had already dealt with.

The record is genuinely in two minds, which is worth knowing but is not an
excuse: §4.4 calls creator ownership decided, while §4.0 still lists "who owns
the domain" among the things being settled. **The security session is putting
that to the user. This section stays on hold until they pass the answer back,
and nobody else should ask in the meantime.**

What is *not* in doubt, because §4.4 records it in detail, is what happens when a
renewal goes unpaid — and an earlier draft wrongly listed this as an open
question too:

- Reminders start **90 days** before renewal.
- No response and no renewal by **30 days** before expiry, and **100% of that
  site's revenue is diverted** until it is paid.
- Diverted **only up to the amount owed**, never more.
- A renewal is **never paid before the money is in hand.** We do not front it.
- The creator **agrees to the diversion at signup**, not when it bites.
- Still unpaid at expiry and the domain lapses, with the site falling back to
  `<slug>.solquicks.com` — so losing the address does not lose the site.

Two things follow that the earlier draft missed entirely. First, **this is the
harshest term in the whole agreement** — it takes every penny a creator's site
earns — so it belongs on the lawyer list and it has to be in front of them
plainly at signup, not in a clause. Second, **it changes who gets paid**, so it
is not a reminder feature: it needs designing against `pay_to` and `payeeFor`
with the same care as the payout wallet, and an order already quoted must still
settle to the address it was shown.

Still blocked on Doma, and their public docs cover none of it: prices, transfers
out, referrals, and — the one the whole diversion rule rests on — **whether a
non-owner can even pay somebody else's renewal.** If they cannot, the rule above
does not work as written.

Nobody contacts Doma about any of this. The user works there; it is their
conversation, not ours.

---

## 5. The agreement, and proving what was accepted

A tick box that stores `true` is worthless the moment anybody disputes anything,
because it records that *something* was accepted and not *what*. The design is:

- **The agreement text lives in this repo**, as a file, with a version. Not in
  the database, not pasted into a page by hand. That way the exact words any
  version contained can be produced later by anybody, including the creator.
- **The accepted version is identified by a hash of that file**, stored on the
  acceptance row beside the version string. If the text is edited, the hash stops
  matching and we know the row refers to words that no longer exist.
- **The creator's wallet signs the acceptance**, with the version and hash in the
  signed message. A session cookie proves somebody was logged in; a signature
  proves the key holder agreed to those exact words. This is the same reasoning
  the wallet recovery review applied to backups, and the same reason sign-in
  alone is not enough there.
- **A new version does not silently re-accept.** If the agreement changes, the
  old acceptance stands for the old version and the creator is asked again. No
  back-dating, no "by continuing to use the service".
- **A published version is never edited.** A correction is a new version. A CI
  check holds the published files' hashes so an edit to old words fails the
  build rather than quietly rewriting what somebody agreed to.
- **The Worker compares against its own hash, never one the page sends.** A hash
  supplied by the client is a hash an attacker chooses.
- **The signed message names the site, the wallet, the version, the hash, a
  nonce and an expiry**, and is worded so it cannot be mistaken for any other
  message this site asks a wallet to sign. Same reasoning as the recovery
  review: a signature that works for two purposes protects neither.
- **Store the message and the signature, not just the outcome.** A boolean saying
  "accepted" is the thing that cannot be checked later, which is the whole
  problem this section exists to solve.

**This needs the user and a real lawyer for the wording.** I can build the
record, the hashing, the signature and the re-acceptance. I cannot write the
terms, and I should not pretend otherwise — what the agreement *says* about
liability, refunds, domains and termination is not a thing to be drafted by an
AI and shipped because the tests passed.

---

## 6. Order of the flow

The user's own description, with one change I want to argue for:

1. Brand: upload a picture, get colours, adjust them
2. Name, handle, tagline
3. Contact email **(verified before it is relied on)**
4. Pick the pages
5. Business details and country
6. The agreement, signed
7. The fee
8. The domain
9. Live
10. **A token, later and separately** — the user's own call, and right

**The change I want:** the contact email is verified before the fee, not after.
It is the only route to a creator, the recovery work is already blocked on it,
and an unverified typo means a creator who pays and then cannot be reached about
the thing they paid for. Verification needs email to actually work, which is the
blocker below.

**Two wallets, and this plan blurred them.** `/api/launch/create` sets
`sites.wallet` — the **owner** — from the signed-in session. A separate
`payout_wallet` is a different thing entirely and is set through
`/api/site/payee`, which needs two signatures. Setup uses those existing routes
as they are. There is no form field anywhere in this flow that names a wallet,
because the whole point of the 2026-10-29 fix was that a form cannot be trusted
to say who gets paid.

**A draft state, because "build first, pay at the end" does not fit the code as
it stands.** Today `/api/launch/create` spends the invite and inserts the site
with `status` defaulting to `'live'`. Taking the fee at the end therefore needs a
state that is not public and cannot take payments, and four things decided with
it:

- **The slug is reserved before payment.** Nobody should pay and then find the
  name gone — that is the one failure here that would be unforgivable.
- **How long a draft holds a slug**, so an abandoned draft does not sit on a
  name for ever.
- **Who may preview a draft** — the owner, presumably, and nobody else.
- **When the invite is spent**: on starting a draft, or on going live. Spending
  it on a draft that is then abandoned burns a code for nothing.

**On the token being last:** the user decided it is set up after the site rather
than during, and they are right. A creator mid-setup is not in a position to
decide a token supply, and a flow that asks them to is a flow that produces
regretted tokens. It also keeps a launch that goes wrong from taking the site
down with it.

---

## 7. What blocks this

- **Email does not work.** `RESEND_API_KEY` is not set and the domain is not
  verified. Contact email, verification, and every notification in this flow
  depend on it. `sendEmail` returns `{ sent: false }` rather than throwing, so
  nothing will crash — it will simply go quiet, which is worse. **Nothing in
  this flow that relies on reaching a creator should be switched on until a real
  email has been seen to arrive.**
- **Doma account and registrar terms** — the user's, and not started.
- **The agreement wording** — the user and a lawyer. The renewal diversion rule
  belongs on that list too; it is the harshest term here.
- **Domain ownership** — §4.4 and §4.0 disagree. The security session is asking;
  section 4 is on hold until they answer.
- **§5c live in full, and the launch page disclosing what it costs**, before a
  single creator is charged.
- **The decisions above**: the closed-site grace period, how long payment and
  agreement records are kept, fee refundability, and the draft-state questions.
- **Whether Doma lets a non-owner pay somebody else's renewal.** The diversion
  rule depends entirely on it.

## 8. What I would build first

The brand kit, on its own. It is the piece the user asked for by name, it needs
no email, no fee, no agreement and no domain, and it is the only part with
nothing blocking it. It is also the part a creator sees first, so getting it
right is worth more than getting it early.

Its real scope is §4.1b, which is wider than the four colours an earlier draft of
this plan described: **a palette, the heading typeface and the pixel-art flag** —
one tool, used both by creators and for our own site.

- **Preview only.** It shows home, book and swap with the kit applied. Nothing
  live changes until the creator saves.
- **Saving goes through the existing owner-only route and `cleanBrand()`.** No
  new write path. The validation that already exists is the validation.
- **The awkward pictures are the tests**, not an afterthought: one flat colour,
  black and white, mostly transparent, very dark, very light, neon. Every one of
  them must produce a kit that passes `brandProblem()`, because every one of them
  is a real pfp somebody owns.
- **The palette logic is a pure function from pixels to a kit**, tested on fixed
  pixel arrays, with the canvas as a thin wrapper around it. That keeps nearly
  all of it testable without a browser.
- **First test is the user's own picture** — which means asking them which image
  is current before building against the wrong one.

Everything after it waits on a decision or a key, and I would rather say that now
than build a flow that cannot be switched on.
