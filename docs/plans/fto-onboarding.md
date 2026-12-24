# Launch your own website — the setup flow

**Status: a plan, not a build.** Nothing here is written yet. Written 24 December
2026, for the user and the security session to pull apart before any code.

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

- **Contrast.** This repo already learned that white on orange is too low
  contrast and the rule is "text on Fur, Stripe and Sky is Ink, not white". A
  palette pulled from a picture will cheerfully produce an unreadable page. Every
  derived colour gets checked against the text colour that will sit on it, and
  the creator is shown the fixed version, not the raw one. A creator cannot
  choose an unreadable site, because the people hurt by that choice are their
  customers, not them.
- **The warning colours are not theirs.** Payment panels, refund notices and
  anything that says a sale has closed keep house colours. A creator whose brand
  is red must not end up with a red "paid" badge, and a creator whose brand is
  green must not get a green failure. This is already the decided position and
  the plan keeps it.

**Open question for the user, small:** whether the uploaded picture is also kept
as the site's avatar by default. My suggestion is yes, with one tick, since
otherwise everyone uploads the same image twice.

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

**Who can read it.** The creator, and the user as the operator. Not other
creators, not a site's own visitors, and not the payout wallet — which stays a
destination with no read access, as it already is. Contact email must never
appear in any public response, error, log or file in this repo: the wallet
recovery review made that point about recovery requests and it applies to every
route that touches a creator.

**How long it is kept.** Contact and business details live as long as the site
does, because they are what the site is run on. When a site is closed, they go
after a short grace period rather than immediately — a creator who closes by
mistake, or a dispute a month later, both need them to still exist. **DECISION
for the user:** how long that grace is. I suggest 90 days, and I have no strong
basis for that number beyond it being long enough to settle an argument and
short enough not to be a store of data nobody is using.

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

**Open question for the user, and it matters more than it looks:** what the fee
buys if the creator is unhappy. A setup fee for work already done is normally not
refundable, but "not refundable" has to be said plainly before they pay, not
discovered afterwards. This needs the user's decision and the wording needs a
lawyer.

---

## 4. The domain, and the part I like least

The decided model is that domains are registered through Doma, held in our
account, and the creator pays us a yearly fee. That gives us the referral
relationship, and it also means **a creator pays for a domain they do not
control.** If they leave, or we close, or there is a falling out, the domain is
ours and their site's address goes with it.

I am not raising this to argue against the model — it is the user's decision and
there are good reasons for it. I am raising it because it is the single thing in
this flow most likely to turn into a real dispute with a real person, and
because the honest version has to be said out loud in the agreement rather than
buried. A creator should know, before they pay, what happens to their address if
they stop paying, if they want to leave, and if we stop operating.

**DECISION for the user, needed before this is built:**
- What happens to a domain when a creator leaves. Transferred to them on
  request? Held? Released?
- What happens if they stop paying the yearly fee.
- What happens to every creator's domain if the user stops running this.

**This one needs a lawyer, not us.** I can build whatever is decided, and I can
make the flow state it clearly, but I should not be drafting the terms on which
somebody loses their website address.

Also worth saying plainly: nobody contacts Doma about any of this. The user works
there and that is their conversation to have, not ours.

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
- **The agreement wording** — the user and a lawyer.
- **The five decisions above**: closed-site grace period, fee refundability, and
  the three domain questions.

## 8. What I would build first

The brand kit, on its own, switched off for everyone else. It is the piece the
user asked for by name, it needs no email, no fee, no agreement and no domain,
and it is the only part with nothing blocking it. It is also the part a creator
sees first, so getting it right is worth more than getting it early.

Everything after it waits on a decision or a key, and I would rather say that
now than build a flow that cannot be switched on.
