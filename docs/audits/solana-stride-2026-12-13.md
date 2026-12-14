# Solana STRIDE cross-check: solquicks.com, 2026-12-13

This checks the site against the security programs listed at
<https://solana.com/security>, and mainly against the **STRIDE control
framework** that Asymmetric Research runs with the Solana Foundation
(<https://stride.asymmetric.re/framework>, 8 pillars, 42 control groups, with
the full list at `/framework/controls.json`).

> **Name clash.** Earlier audits here have a "STRIDE matrix". That is
> Microsoft's threat model (Spoofing, Tampering, and so on). This document uses
> the *Solana* STRIDE, which is a different thing: a list of operational
> controls. The control IDs (P1.1, G2.2, …) are the framework's own.

## What solana.com/security offers

| Program | What it is | Fit for solquicks.com today |
|---|---|---|
| STRIDE Posture Evaluation | A self-assessment against the 42 controls that Asymmetric Research then verifies. The result is a maturity baseline and a roadmap. Open to any team, with no TVL minimum. Request it at <https://stride.asymmetric.re/request-assessment> | **Worth requesting** once the staking program goes to mainnet. Completing it also onboards the team to SIRN, and the fuzzing and AI-scan credits need no TVL. |
| STRIDE Opsec Bedrock | Implementation guides, open-source tools and reference configurations for closing the gaps | Use it after an assessment |
| Proactive AI vulnerability detection | The Foundation scans live mainnet programs and discloses findings privately | Does not apply yet: both programs are on devnet only |
| SIRN (Solana Incident Response Network) | 24/7 incident responders. Activate at <https://sirn.org/activate/>, advisories at <https://sirn.org/> | Bookmark it now, before there is an incident (see M5) |

## Scope: what is Solana-related on the site

- **Wallet sign-in** (`/api/nonce` → `/api/session`, signMessage)
- **Swap**: Jupiter routes, a fee taken in the token or as a SOL transfer, sent through Helius Sender
- **USDC payments** (Solana Pay reference) for bookings and the store
- **Wallet cleanup**: closing empty accounts and burning tokens
- **Moon Rangers staking**: off-chain today. The `moon-stake` and `moon-draw` Anchor programs are **devnet only** (verified on chain today; neither exists on mainnet).
- **RPC proxy** (the Helius key stays server-side), holder snapshots, market data
- **Treasury** `uPMPPQ3t…LUc`, which receives all fees and payments

## Verified and passing

| Control | Evidence |
|---|---|
| I1.2 Domain lock | RDAP shows client transfer, update and delete prohibited |
| I2.2 CSP | Nonce-based `script-src` on pages Next.js renders (`proxy.ts`). The static pages are `'self'` only. `frame-ancestors 'none'` |
| I2.3 SRI | Scripts are vendored and same-origin, and CI fails if any CDN script lacks an integrity hash. |
| I3.2–I3.4 Keys | The Worker holds **no signing key**. Secrets are API keys and the admin token, stored as Cloudflare secrets. No private key is in the tree (the secret scan runs in CI). |
| S2.1/S2.2/S2.3 Branch protection | Checked through the GitHub API today: `enforce_admins: true`, required checks Secret scan, Solana program, Worker, Site |
| S5.1/S5.6 CI | Workflows are in git, and every action is pinned to a commit SHA |
| Sign-in message | Names the domain, says no funds move, carries the wallet, a one-time nonce and the issue time. The nonce is single-use and lives five minutes. |
| Payment binding | Each payment is checked for its reference, its time and the exact amount (see `agent-commits-review-2026-11-20.md`) |
| Wallet cleanup | Burns are opt-in per account with a confirmation step. wSOL and priced tokens never appear as burnable. |

## Findings

### [MEDIUM] SOL price feed: first answer wins, and a stale price has no age limit (E2.1, E2.3, E3.1): **fixed in this PR**

`solUsd()` (`worker/src/index.js`) tries Coinbase, CoinGecko and Kraken in
order and **takes the first answer between $1 and $100,000**. Nothing checks it
against a second source. When every source fails, it returns the last cached
price **however old it is**.

That price sets a fee users pay. `solFeeLamports()` turns the swap's dollar
value into the SOL transfer the page adds to the swap **before the wallet
signs**. If a single source returns a wrong price that is still in range (for
example $1.50 during an API glitch), a SOL-fee swap charges about 100 times the
intended fee. A days-old cache does the same thing more slowly. The same price
also feeds the cleanup page's dollar figure and the earnings total.

**Fix (about 30 minutes):**
- Ask all three sources and use the median. Refuse the result when two sources
  differ by more than about 2%.
- Give the cached value a hard maximum age, for example 15 minutes.
- When no trustworthy price exists, `solFeeLamports` returns 0. Skipping the
  fee is safe for users. Overcharging them is not.

### [MEDIUM] The treasury is one single-key wallet (O5.1, O5.6: STRIDE marks both *critical*)

`TREASURY_WALLET` is a plain system account, so one key controls every fee and
payment. If a laptop or seed phrase is compromised, the attacker takes all of
it.

**Fix:** make the treasury a Squads multisig vault, for example 2-of-3 across
hardware wallets from different vendors (G4.8), with at least one signer
stored away from the main device. Then point `TREASURY_WALLET` and the
swap-fee accounts at the vault. A solo builder cannot fully meet "no single
entity" (G4.7), so write down who holds each key (G4.3). Squads is a SIRN
founding member, which helps if an incident ever happens.

### [MEDIUM] Mainnet plan for the programs is missing three STRIDE critical controls (G2.2, P2.1/P2.3, S4.2): **plan updated**

> Update: `program/MAINNET.md` now has these as launch gates before Phase 1:
> Squads upgrade authority, a verifiable build deployed and verified through
> the vault, `security_txt!` with the exact block, an independent review, and
> a devnet rehearsal of pause/rescue. The gates are written down, not done.
> The controls stay open until the work itself lands.

`program/MAINNET.md` recommends moving upgrade authority to "the Seeker", which
is still a single key. For STRIDE the upgrade authority should be a
**multisig** (G2.2, critical). Also missing before mainnet:

- an external audit of the deployed version (P2.1/P2.3, critical)
- a verifiable build that matches the on-chain hash, submitted to the verified
  builds API (S4.2/G2.4). MAINNET.md already notes Docker is missing for this.
- `solana-security-txt` embedded in both programs (P3.3). Added to moon-stake on 2026-12-14; still absent from moon-draw.

**Fix:** add these as gates in MAINNET.md before the deploy phase. Run
`/audit-solana` and `/profile-cu` first, then an external audit, then request a
STRIDE assessment, because it unlocks fuzzing and AI-scan credits.

### [LOW] No published security contact or disclosure policy (P3.2, M5.2, M5.3): **fixed in this PR** (GitHub private reporting switched on 2026-12-13)

`https://solquicks.com/.well-known/security.txt` returns 404, and GitHub
private vulnerability reporting is **off** on the repo. A researcher who finds
a bug in the swap or payment flow has no private way to report it.

**Fix (10 minutes):** add `public/.well-known/security.txt` with a contact, a
policy link and an `Expires` date. Turn on private vulnerability reporting
under repo Settings → Security.

### [LOW] No incident playbook, and SIRN is not on file (M3.1, M3.2, M5.1): **fixed**, see `docs/incident-response.md`

`docs/operations.md` covers rotating the admin token and nothing more. STRIDE
asks for written steps for these scenarios: key compromise (treasury, admin
token, Helius key), frontend compromise (Vercel or GitHub account), and an
exploit in progress.

**Fix:** add an "If something goes wrong" section. Cover who to contact (SIRN
activation link, Helius, Vercel, Cloudflare), how to take the swap and payment
tabs offline (a kill switch, M3.4), and how to rotate each secret.

### [LOW] One RPC provider on every path that moves money (I5.2, I5.3): **fixed for payments**

Payment verification, swap sends and holder reads all use Helius only. If
Helius is down, payments cannot settle. They are not lost, because
`reconcilePayments` catches up later.

**Fix:** add a second provider as a read fallback for `getSignatureStatuses`
and `getTransaction`.

### [INFO] Domain expires 2027-03-20, about 3 months away (I1.4)

The GoDaddy account should have auto-renew and a hardware 2FA key turned on
(I1.1). Neither can be verified from outside.

### [INFO] Persistent items already tracked

INFRA-15 (Helius key in the URL query string) maps to I4.3. INFRA-14 (advisories
in offline scripts) maps to S1.3. The previous infra audit (2026-12-08) records
INFRA-11 (Vercel deploying before CI passes) as persistent. Today
`enforce_admins` reads true.

## Not applicable today

- **P4/M2** (on-chain rate limits, circuit breakers) and **E4** (blast radius).
  They apply once staking is on mainnet. The escrow program should then get a
  pause authority (M3.4) held by the multisig.
- **O7** (hot-wallet sweeping). No server holds a hot key.
- **G3** (timelocks) and **G5** (economic parameters). Fee rates are constants
  in the Worker, changed through reviewed commits, which is an acceptable
  equivalent at this size.

## Remediation order

| # | Item | Effort |
|---|---|---|
| 1 | ~~Median price with a maximum age, and no fee without a trusted price~~ done | — |
| 2 | ~~`security.txt`, `SECURITY.md`, GitHub private vulnerability reporting~~ done | — |
| 3 | Treasury moved to a Squads multisig | 1 h (user action: hardware wallets) |
| 4 | ~~Incident playbook with SIRN~~ done: `docs/incident-response.md` | — |
| 5 | MAINNET.md gates: multisig upgrade authority, external audit, verifiable build, security_txt | 20 min docs |
| 6 | ~~Second RPC provider for payment reads~~ done (`paymentRpc`) | — |
| 7 | Request a STRIDE assessment before the staking program reaches mainnet | form |
