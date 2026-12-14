# Incident response playbook

What to do when something goes wrong on solquicks.com. Read it once now, so
none of it is new on the day. (Solana STRIDE M3.1, M3.2, M3.4, M5.1.)

**The one rule:** if users' wallets could be asked to sign something bad, *stop
the site first and investigate second*. A few hours offline costs nothing next
to one drained wallet.

---

## The first 10 minutes

1. **Write down the time** and what you saw (screenshot, transaction signature,
   message from a user). Start a note; everything below gets logged there.
2. **Decide if users are at risk right now.** Could the site, the swap or a
   payment ask a wallet to sign something it shouldn't? If yes or unsure:
   take the site offline (section A) *before anything else*.
3. **Find which part is affected** with the table below, and jump to its
   section.
4. **Tell users** on X (@solquicks) once the site is safe: "We've taken
   solquicks.com offline while we check a problem. Don't sign anything from
   the site until we say it's back." Templates are at the end.
5. **Get help** if money is moving or you don't understand what is happening:
   activate SIRN (contacts below). It is free and it is what it is for.

| What you see | Likely cause | Go to |
|---|---|---|
| Site asks wallets to sign odd transactions, or looks changed | Frontend compromise (Vercel, GitHub, DNS) | A |
| Fees or payments going somewhere other than the treasury | Frontend or Worker compromise | A, then B |
| Strange admin actions, points or bookings changing, secrets leaked | Worker or API key compromise | B |
| Treasury balance falling, transactions you didn't sign | Treasury key compromise | C |
| Users charged wrongly, swaps failing, payments not settling | Bug or outage | D |
| Jupiter, Helius, Privy, MoonPay or a price feed acting up | Third-party problem | E |
| Staking program misbehaving (devnet today) | Program bug | F |

---

## A. Frontend compromise: take the site offline

The site is the thing users sign from, so it goes first.

1. **Stop serving it.** Vercel → solquicks project → Settings → **Pause
   project**. That takes solquicks.com offline everywhere within a minute.
   Pausing is reversible; leave it paused until you know the cause.
   - Smaller problem and you know a good deploy? Vercel → Deployments → the
     last good one → **Promote to Production** instead.
2. **Lock the accounts that can change the site**, in this order:
   - **GitHub**: change password, check Settings → Security log, review
     Settings → SSH keys, Personal access tokens, Applications, and the repo's
     Settings → Collaborators and Deploy keys. Remove anything you don't
     recognise.
   - **Vercel**: change password, check Team → Members and Settings → Tokens,
     revoke anything unknown.
   - **GoDaddy** (domain): change password, confirm the nameservers and DNS
     records are what you expect and the domain lock is still on.
3. **Find what changed**: `git log origin/main` for commits you didn't make,
   Vercel's deployment list for deploys you didn't trigger.
4. **Bring it back** only from a commit you have read: revert, let CI pass,
   unpause, then check the site and `/api/health` by hand.

## B. Worker or API key compromise

The Worker holds no wallet key, so a Worker compromise cannot sign
transactions. It can still misreport payments, points and bookings, and it
holds API keys.

1. **Roll back the code** if the Worker itself was changed:

   ```bash
   cd worker
   npx wrangler versions list      # find the last version you trust
   npx wrangler rollback <VERSION_ID> --message "incident rollback"
   curl https://solquicks-points.solquicks-45c.workers.dev/api/health   # check the build
   ```

2. **Replace every secret it holds.** Revoke the old one at the provider
   first, then set the new one from `worker/` with
   `npx wrangler secret put <NAME>`:

   | Secret | Where to revoke and reissue |
   |---|---|
   | `ADMIN_TOKEN` | Make a new random one: `openssl rand -hex 32` |
   | `HELIUS_API_KEY` | Helius dashboard → API keys (also the RPC proxy's key, in `worker/rpc-proxy`) |
   | `JUPITER_API_KEY` | Jupiter developer portal |
   | `REFLECT_API_KEY` | Reflect |
   | `MOONPAY_SECRET_KEY`, `MOONPAY_PUBLISHABLE_KEY` | MoonPay dashboard → Developers |
   | `GCAL_PRIVATE_KEY` (+ `GCAL_CLIENT_EMAIL`) | Google Cloud → service account → Keys: delete the old key, create a new one |
   | `SERVER_TO_WORKER_SECRET` | Make a new random one, then set the same value on the game server that calls `/api/game/match/*` |
   | `TELEGRAM_ALERT_TOKEN` | @BotFather → `/revoke` |
   | `COINGECKO_DEMO_KEY` | CoinGecko developer dashboard |

3. **Lock the Cloudflare account**: change password, check members and API
   tokens, revoke unknown ones.
4. **Repair data** only if it was actually damaged. D1 keeps 30 days of
   history (7 on the free plan):

   ```bash
   npx wrangler d1 time-travel info solquicks-points --timestamp="2026-12-13T10:00:00Z"
   npx wrangler d1 time-travel restore solquicks-points --timestamp="<time before the incident>"
   ```

   A restore overwrites everything after that time, including legitimate
   points and bookings. Save the "undo" bookmark it prints, and take an export
   first (`npx wrangler d1 export solquicks-points --remote --output=before-restore.sql`).

## C. Treasury key compromise

`TREASURY_WALLET` (`uPMPPQ3t…LUc`) receives every fee and payment and is one
key, so whoever has that key can empty it. The Jupiter referral account is
administered by a *different* wallet (`31jpe6JU…6HBU`); treat it the same way
if that key is at risk.

1. **Move what is left** from the treasury to a fresh wallet that was
   created on a different device, from a new seed phrase, before the attacker
   does. Every second counts here.
2. **Stop new money arriving at the old address**: set `TREASURY_WALLET` in
   `worker/wrangler.toml` to the new address, commit, and
   `npx wrangler deploy`. Until then, payments still go to the old wallet.
3. **Claim and re-home the swap fees** from the referral account to the new
   wallet, if its admin key is affected too.
4. **Work out how the key leaked** (seed phrase stored in a file or a photo, a
   malicious browser extension, a fake signing request) before trusting any
   device again.
5. Long-term fix: the treasury becomes a Squads multisig (see the
   2026-12-13 STRIDE audit, finding 2).

## D. A bug that hurts users

Examples: users overcharged, a swap fee in the wrong place, payments not
settling, points awarded wrongly.

1. **Stop the harm**: roll the Worker back (section B, step 1) if a recent
   deploy caused it. If it's in the site, promote the last good Vercel
   deployment. There is no switch that turns off one tab; a rollback or a
   pause is the fastest lever today.
2. **List who was affected**: query the payments/bookings tables or the
   treasury's transaction history, and keep the transaction signatures.
3. **Make users whole** from the treasury, and tell each one what happened.
4. Fix with a test that fails before the fix, ship through CI as usual.

## E. A provider has an outage or is compromised

| Provider | If it is down | If it is compromised |
|---|---|---|
| Helius (RPC) | Payments are read through the backup RPC automatically (`paymentRpc`, logged as `paymentRpc` errors). Swaps, holder data and cleanup still need Helius and wait for it. | Rotate the key (B). |
| Jupiter | Swap quotes fail with a message; nothing to do. | **Pause the site (A).** Jupiter builds the swap transactions users sign. |
| Privy | Email sign-in fails; wallet sign-in still works. | Pause the site (A). |
| MoonPay | The card button fails; nothing to do. | Remove the MoonPay secrets and redeploy. |
| Price feeds | SOL-fee swaps go through with no fee until two sources agree. | Same: the fee is skipped rather than wrong. |

## F. Solana program (moon-stake, moon-draw)

Devnet only today, so no real funds are at risk. Before mainnet this section
needs: who holds upgrade authority (it should be a multisig), how to pause
staking, and how users get their Rangers back if the program is paused.

---

## Who to contact

| Who | When | How |
|---|---|---|
| **SIRN** (Solana Incident Response Network) | Funds at risk, an exploit in progress, or you don't know what's happening | <https://sirn.org/activate/>. Activating it pages an incident commander, so be ready to work with them. Advisories: <https://sirn.org/> |
| Vercel | Site serving content you didn't deploy | <https://vercel.com/help> |
| Cloudflare | Worker or account compromise | Dashboard → Support |
| GitHub | Account or repo compromise | <https://support.github.com> |
| GoDaddy | DNS changed or domain transfer attempted | Account → Help, by phone |
| Security researchers | Reports come to us | GitHub private vulnerability reporting (on since 2026-12-13); see `SECURITY.md` |

Check this list still works every three months (M4.4).

## Messages you can copy

**Site paused**
> We've taken solquicks.com offline while we look into a problem. Please don't
> approve anything from the site until we say it's back. Your wallet is safe
> as long as you don't sign anything. Update within [N] hours.

**All clear**
> solquicks.com is back. What happened: [one sentence]. Who was affected:
> [nobody / N people, all repaid]. What we changed: [one sentence].

## After the incident

Within a week, add a short write-up to `docs/audits/`:

- timeline (when it started, when you noticed, when it was contained)
- root cause, in one paragraph
- who was affected, and how they were made whole
- what changes so it can't happen the same way again, each with an owner and a date

Publish a summary if users were affected (M3.3).

## Known gaps

- No single switch turns off swaps or payments without a redeploy. A `PAUSE`
  variable that the Worker checks on every money route would be faster
  (STRIDE M3.4).
- The treasury is a single key (audit finding 2).
- Alerts go to Telegram only if `TELEGRAM_ALERT_*` are set (see
  `operations.md`).
