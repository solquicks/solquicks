# moon-stake — mainnet cutover runbook

Off-chain staking is a database row. The escrow vault is a real account holding
a real Ranger. For a while both exist, and the whole risk of this cutover is
that the two records disagree — someone earning points off-chain for a Ranger
that is also sitting in the vault, or the reverse. The order below exists to
make that window impossible, not just short.

**Nothing here is reversible except by another transaction. Do not skip the
verification step at the end of each phase.**

### Launch gates (Solana STRIDE, checked 2026-12-13)

Phase 1 does not start until every line here is ticked. Each one is a STRIDE
control the [audit](../docs/audits/solana-stride-2026-12-13.md) found open.

| Gate | STRIDE | Status |
|---|---|---|
| Independent review of the program (a paid audit if staked value grows) | P2.1 / P2.3 | **waived by the owner 2026-12-18, not done**; launch does not wait for it |
| `security_txt!` embedded in the program, so the Explorer shows how to report a bug | P3.3 | done (2026-12-14); seen in the verifiable `.so` 2026-12-18 |
| Verifiable build that matches the deployed bytes | S4.2 | build proven repeatable 2026-12-18; rebuild from the launch commit, then Phase 5 |
| Upgrade authority held by a Squads multisig, not one key | G2.2 | open: no multisig yet |
| Orphaned devnet program closed | (hygiene) | done: `AbiL2m…` confirmed closed on chain 2026-12-15 |
| Incident steps for the program rehearsed on devnet (`set_paused`, `emergency_return`) | M3.4 | done 2026-12-15; admin page built (`/stake-admin.html`), try it with the admin browser wallet on devnet |

Re-checked on chain 2026-12-13: the program is **not** on mainnet; the deployer
holds 0 SOL; the treasury holds 0.0196 SOL; both devnet programs
(`DSWFRc…`, `AbiL2m…`) still exist.

---

## Fixed values

| | |
|---|---|
| Program ID | `DSWFRcF4Ky9Nw7RQUUa2M9nnXD4kRrbYGjegF7dyJ9B5` |
| Config PDA | `52ukTqHvoPb6CBGgJSgGTpy8BBUrBBCNDsXaQR3K3nSM` (bump 254) |
| Collection | `5QuB6vy8181PG9g9SiQD6U7TfvuF9hcP9tAjj5DH79oz` |
| Treasury | `uPMPPQ3tEXWbAVaESSbERMHG9Yb2VvAq3XU6R5J8LUc` (solquicks.skr) |
| Admin | a dedicated browser-wallet account on the laptop (decided 2026-12-16) — set by whoever signs `initialize` |
| Stake fee | 0.01 SOL per Ranger (10,000,000 lamports) |

Program keypair: `program/target/deploy/moon_stake-keypair.json`. **Back this up
before deploying.** Lose it before the first deploy and the program ID changes;
lose it after and nothing breaks, because upgrade authority is a separate key.

### Costs

| | |
|---|---|
| Program rent, exact size | **0.6221 SOL** (241,424-byte binary) |
| Program rent, 2× upgrade headroom | about 1.24 SOL |
| Config account rent | under 0.002 SOL |
| Deployer needs | **~0.8 SOL** (exact size, with room for fees) or ~1.4 SOL (headroom) |

Mainnet rent has come down since the first version of this table. Read on chain
2026-12-18; check again on the day with `solana rent 241469 -u mainnet-beta`
(the binary plus 45 bytes of header).

Recommend exact size. A future upgrade that grows the binary can extend the
buffer then; paying double now to avoid a maybe-later step isn't worth it.

Current balances (checked 2026-09-09): deployer
`Fwj6BE9ea7cexku9vhAwDwhhMsHN4bzzhnT2baKRayDk` has **0 SOL**; Seeker has
0.0219 SOL. Both need funding.

The deployer's key is this laptop's default Solana CLI keypair (`solana address`
prints `Fwj6BE9…`; confirmed 2026-12-15). It is also the devnet upgrade
authority and devnet config admin. Back it up with the program keypair.

---

## Phase 0 — before anything touches mainnet

- [x] **Independent review waived** by the owner (2026-12-18). Nobody outside
      this project has reviewed the program. `program/REVIEW.md` is still ready
      for a reviewer, and a finding is cheapest before real Rangers are staked.
- [x] **`security_txt!` added to `programs/moon-stake/src/lib.rs`** (2026-12-14,
      `solana-security-txt` 1.1.3, gated on `not(feature = "no-entrypoint")`).
      It points at pages, not inline addresses, so contacts can change without
      an upgrade:
      ```rust
      #[cfg(not(feature = "no-entrypoint"))]
      solana_security_txt::security_txt! {
          name: "Moon Rangers staking (moon-stake)",
          project_url: "https://solquicks.com",
          contacts: "link:https://github.com/solquicks/solquicks/security/advisories/new",
          policy: "https://github.com/solquicks/solquicks/blob/main/SECURITY.md",
          preferred_languages: "en",
          source_code: "https://github.com/solquicks/solquicks/tree/main/program"
      }
      ```
      Present in the 2026-12-18 verifiable build. If you rebuild, check the
      exact `.so` you will deploy with
      `query-security-txt target/deploy/moon_stake.so` (or
      `strings target/deploy/moon_stake.so | grep -A14 "BEGIN SECURITY.TXT"`).
- [x] **Docker and `solana-verify` installed, build repeatable** (2026-12-18).
      `solana-verify` 0.6.1, with Colima as the Docker engine. Two separate
      checkouts gave identical bytes (241,424), executable hash
      `694fa61b6d3908cab10dacdf219d529861aadaed021a70e879540db18ab0fd50`, and
      the moon-stake tests pass against that file. The toolchain image is
      pinned by `[workspace.metadata.cli]` in `Cargo.toml`.
- [ ] **Rebuild from a clean checkout of the commit you will deploy.** The hash
      above only holds while the program, its dependencies and that pin are
      unchanged:
      ```bash
      colima start --vm-type vz --vz-rosetta --cpu 6 --memory 10   # Docker engine
      cd program
      solana-verify build --library-name moon_stake --arch v3
      solana-verify get-executable-hash target/deploy/moon_stake.so   # write this down
      ```
      Build it twice; the hashes must match. **Deploy this binary, not a plain
      `cargo-build-sbf` one**, or the verification in Phase 5 fails.
- [x] `cargo test --package moon-stake` — 27 passing (36 across the workspace),
      2026-12-18.
- [x] **Redeploy devnet first** (done 2026-12-15, slot 533422345; the deployed
      bytes match the local `--arch v3` build). Deploy with Solana CLI **4.x**:
      CLI 3.1.10 refuses v3 binaries ("sbpf_version … not enabled"). The public
      devnet RPC rate-limits `--use-rpc` uploads, so leave that flag off.
      **The devnet config points at the mainnet Rangers collection**, which does
      not exist on devnet, so nothing can be staked there and `?devnet=1` can
      only show the pause and fee state. Use a throwaway copy, as the rehearsal
      below did, to test staking on devnet.
      Original note: the 2026-09-12 audit moved the escrow vault from
      an associated token account to a program PDA, which changes the `stake`
      account list. The devnet program is still the old build, so the
      `?devnet=1` path will fail until it is upgraded. Test there before mainnet.
- [x] **Close the orphaned devnet program** (confirmed closed on chain 2026-12-15). `AbiL2mVBQgPbCujUuZFbdWXkHVAycriKjmQw16RiTKLG`
      is an earlier build still deployed and still upgradeable on devnet. Nothing
      points at it now, but anyone holding the old account list can still stake
      into it. `solana program close` it and reclaim the rent.
- [x] `cargo clippy --all-targets -- -D warnings` clean. Also clean under CI's
      stricter lints (`unwrap_used`, `expect_used`, `panic`,
      `arithmetic_side_effects`) since 2026-12-15.
- [ ] **Squads multisig created** (app.squads.so) to hold upgrade authority:
      the Seeker plus at least one other key on separate hardware (Tony, or a
      hardware wallet kept apart), threshold 2. Write its **vault** address
      here. It needs a little SOL for proposal rent.
- [x] **Pause and rescue rehearsed on devnet** (2026-12-15): `set_paused true`, confirm
      `stake` fails and `unstake` still works, then `emergency_return` one
      test NFT. Do this before mainnet, not during an incident.
      Run on a throwaway copy of this exact code (only `declare_id!` changed)
      with a test collection and three verified test NFTs. Results: two stakes
      went into the vault; paused, a third stake failed with `Paused` (6000);
      `unstake` still returned NFT 0; `emergency_return`, signed by the admin
      alone, sent NFT 1 back to its depositor; `set_paused false` reopened it.
      The copy was then closed and its SOL reclaimed.
      The admin here was a CLI key. `/stake-admin.html` (PR #73) signs both
      from a browser wallet; it passed the same steps on devnet with a test
      wallet. **Before launch, open it in the laptop browser with `?devnet=1`**
      and check the admin wallet connects and gets its signing prompt.
- [ ] Program keypair backed up somewhere that is not this laptop.
- [ ] Deployer funded with ~0.8 SOL.
- [ ] **Admin wallet created**: a new account in the laptop's browser wallet
      (Solflare or Backpack), used for nothing else. Not the deployer key, not
      your everyday wallet. Write its address here and back up its recovery
      phrase offline.
- [ ] Admin wallet funded with ~0.05 SOL for the init transaction.

**Upgrade authority goes to the Squads multisig** once initialisation is
verified (end of Phase 2). Whoever holds it can replace the whole program, so
one stolen key must not be enough:

- *Deployer key* — only for the minutes between deploy and Phase 2.
- *The Seeker alone* — better than a laptop, but still one device. Not enough
  once real Rangers are in the vault (STRIDE G2.2).
- *Squads multisig* — **the plan.** Upgrades become a proposal that a second
  person must approve.
- *Discard it* — immutable, unpatchable. Do not do this before the program has
  held real Rangers for a while.

The config **admin** is a dedicated browser-wallet account on the laptop
(decided 2026-12-16: these steps are done from a laptop, not the phone). Its
powers are limited: pause, fees, treasury, and `emergency_return`, which can
only send an NFT back to the wallet that deposited it. It can never take a
Ranger. **Accepted risk:** the key lives in the browser, so malware on the
laptop could pause staking or redirect future fees with `set_treasury`. Both
are visible on chain; watch for them, and if it happens, `set_admin` to a fresh
account (the new one must sign too) and `set_treasury` back. A hardware wallet
behind the same extension removes this risk if it is ever wanted.

---

## Phase 1 — deploy

Use Solana CLI **4.x** (`solana --version`); 3.1.10 refuses v3 binaries.

```bash
cd program
solana config set --url mainnet-beta
solana balance                       # expect ~0.8 SOL
solana-verify build --library-name moon_stake --arch v3   # sBPFv3; see REVIEW.md
# check it: llvm-readelf -h target/deploy/moon_stake.so must show Flags: 0x3
solana-verify get-executable-hash target/deploy/moon_stake.so  # must match Phase 0
solana program deploy target/deploy/moon_stake.so \
  --program-id target/deploy/moon_stake-keypair.json
```

Verify before continuing:

```bash
solana program show DSWFRcF4Ky9Nw7RQUUa2M9nnXD4kRrbYGjegF7dyJ9B5
```

Expect the program ID, an upgrade authority you recognise, and a data length of
241,424 (the 2026-12-18 build). If the deploy dies partway it leaves a buffer account holding your SOL
— `solana program show --buffers` and `solana program close <buffer>` reclaims
it. Resume with the same command; don't start over.

> **Go straight to Phase 2.** `initialize` is permissionless and this program ID
> is public in the repo, so from the moment the deploy lands until you
> initialise, anyone watching mainnet could call it first and install themselves
> as admin. Nothing can be stolen during that window — no Ranger can be staked
> until the config exists — but a front-run would mean redeploying under a new
> ID or patching via the upgrade authority. Have the init page already open in
> the laptop browser, admin wallet connected, before you run the deploy command, and don't take a break between
> the two phases.

---

## Phase 2 — initialise, from the admin browser wallet

`initialize` is what makes the signing wallet the admin, so it must be signed
by the dedicated admin account, not the deployer's CLI key. That rules out a
CLI script — hence a browser page.

1. `stake-init.html` is kept off the public site by `.vercelignore` (security
   fix 2026-10-29, L10). Remove that line, deploy, and put it back (and deploy
   again) as soon as step 6 is done.
2. Open **https://solquicks.com/stake-init.html** in the laptop browser that
   has the admin wallet. It must be that domain — the RPC proxy's CORS
   allowlist contains only `https://solquicks.com`, so the page will fail to
   reach the chain from anywhere else, localhost included.
3. Connect the admin account (check the extension shows it, not your everyday
   account). **The wallet you connect becomes admin.**
4. Run the pre-flight checks. They confirm the program is deployed, the config
   does not already exist, and the wallet has SOL.
5. Confirm the three fields against the table at the top of this file.
6. Initialise. The page simulates first and refuses to send if simulation fails.

Verify:

```bash
solana account 52ukTqHvoPb6CBGgJSgGTpy8BBUrBBCNDsXaQR3K3nSM
```

The page will not let you initialise twice, and neither will the chain — the
config PDA can only be created once. If the treasury or fee is wrong, that is
recoverable: `set_treasury` and `set_fee` fix them. **A wrong admin is not
recoverable without the wrong admin's signature**, so check that field hardest.

Once verified, move upgrade authority to the Squads vault. A vault cannot sign
on the command line, so the check that the new authority signs has to be
skipped; **paste the vault address from the Squads app, then read it back
character by character**, because a typo here hands the program to nobody:

```bash
solana program set-upgrade-authority DSWFRcF4Ky9Nw7RQUUa2M9nnXD4kRrbYGjegF7dyJ9B5 \
  --new-upgrade-authority <SQUADS_VAULT> --skip-new-upgrade-authority-signer-check
solana program show DSWFRcF4Ky9Nw7RQUUa2M9nnXD4kRrbYGjegF7dyJ9B5   # Authority must be the vault
```

From now on an upgrade means: write the new build to a buffer, hand the buffer
to the vault (`solana program set-buffer-authority <BUFFER> --new-buffer-authority <SQUADS_VAULT>`),
then create the upgrade in Squads and have the second signer approve it.

---

## Phase 3 — settle the off-chain stakers

Run this **before** flipping the site over, so nobody is mid-flight.

```bash
cd program/migration
node settle-stakers.mjs              # dry run, changes nothing
node settle-stakers.mjs --commit     # writes settle.sql
```

Dry run as of 2026-09-09: 1 wallet, 4 Rangers, ~25 points preserved, 4
`staked_nfts` rows to clear. The script stops the accrual clock (`staked = 0`)
while banking every point already earned — nobody loses anything, and nobody
keeps earning for a Ranger they haven't deposited into the vault.

The total climbs every minute the clock runs: two dry runs minutes apart
returned 22 and then 25. So generate `settle.sql` **at** cutover and apply it
immediately. A file generated hours earlier banks stale totals and quietly
shorts everyone the difference.

```bash
cd ../../worker
wrangler d1 execute solquicks-points --remote --file=../program/migration/settle.sql
```

Verify the leaderboard still shows the same totals it did before.

---

## Phase 4 — cut the site over

Order matters. Stop the old path first, then open the new one.

1. **Announce in Discord** that Sol Suite staking is closing, with a date.
   Holders must unstake at https://moonrangers.solsuite.io/staking themselves —
   nobody else can do it for them.
2. Stop off-chain staking:
   ```bash
   cd worker
   # set STAKING_ONCHAIN = "true" in the [vars] block of wrangler.toml
   wrangler deploy
   curl -s https://<worker>/api/health   # confirm BUILD is the new one
   ```
   `/api/stake` now returns 409 with an explanation. Unstaking still works, so
   anyone mid-position can get out.
3. Remove the `?devnet=1` gate in `src/lib/config.ts` so the staking UI points at
   mainnet.
4. **Stake one of your own Rangers as the first real test.** Confirm: fee
   arrives at the treasury, the Ranger appears in the vault, the stake record
   exists, and unstake returns it. Do this before telling anyone the new
   staking is live.

---

## Phase 5 — prove it publicly

Do this the same day, before announcing staking.

1. Upload the verification. Because the vault holds upgrade authority, the
   verification record has to be written by the vault, through Squads:
   ```bash
   solana-verify verify-from-repo -um \
     --program-id DSWFRcF4Ky9Nw7RQUUa2M9nnXD4kRrbYGjegF7dyJ9B5 \
     --mount-path program --library-name moon_stake --arch v3 \
     https://github.com/solquicks/solquicks --commit-hash <DEPLOYED_COMMIT>
   solana-verify export-pda-tx https://github.com/solquicks/solquicks \
     --program-id DSWFRcF4Ky9Nw7RQUUa2M9nnXD4kRrbYGjegF7dyJ9B5 \
     --uploader <SQUADS_VAULT> --mount-path program --library-name moon_stake \
     --arch v3 --commit-hash <DEPLOYED_COMMIT> \
     --encoding base58 --compute-unit-price 0
   ```
   Import it in the Squads transaction builder. **Before approving, check the
   simulation calls only the OtterSec verify program
   (`verifycLy8mB96wd9wqq3WDXQwM4oU6r42Th37Db9fC`) and the compute budget
   program**; anything else, reject it. Approve, then:
   ```bash
   solana-verify remote submit-job \
     --program-id DSWFRcF4Ky9Nw7RQUUa2M9nnXD4kRrbYGjegF7dyJ9B5 --uploader <SQUADS_VAULT>
   ```
2. Check the result on [verify.osec.io](https://verify.osec.io) and on the
   program's page in Solana Explorer. It should say **Verified** and show
   the security.txt contacts.
3. Add the program ID, the verified commit and the vault address to
   `docs/incident-response.md` section F, so whoever handles an incident
   knows where they are.

---

## If something goes wrong

| Symptom | What to do |
|---|---|
| Deploy fails partway | `solana program show --buffers`, then redeploy with the same command. Close orphaned buffers to reclaim SOL. |
| Simulation fails on init | Nothing was sent. Read the logs the page prints. |
| Config initialised with a wrong treasury or fee | `set_treasury` / `set_fee`, signed by the admin. |
| Config initialised with the wrong admin | Only that admin can call `set_admin`. If it's a key you hold, hand it over. If not, the config is stranded and the program needs a new one — which means an upgrade. |
| Someone front-ran `initialize` | `solana account <config PDA>` will show an admin that isn't yours. Nothing is at risk; no NFT can be staked yet. Use the upgrade authority to patch, or redeploy under a fresh program ID. Do **not** announce staking until `config.admin` reads as the admin wallet's address. |
| A Ranger is stuck in a vault | `emergency_return`, admin only, and it can only return the NFT to the recorded depositor. |
| Staking needs to stop right now | `set_paused true`, signed by the admin (the browser wallet), from `/stake-admin.html`. `unstake` deliberately ignores the paused flag, so pausing can never trap anyone's NFT. Also pause money on the site (see `docs/incident-response.md`) so the staking fee route stops too. |
| A bug needs a program fix | Build verifiably, write a buffer, hand it to the vault, upgrade through Squads (Phase 2). Re-run Phase 5 afterwards, or the Explorer shows the program as unverified. |
| A multisig signer's key is lost or stolen | Rotate them out with a Squads config proposal using the remaining signers. Do not upgrade anything until it is done. |

---

## Deliberately not automated

Deploy and initialise are one-shot, irreversible, and cost real SOL. A script
that wraps them saves a few minutes once and removes the pause where you'd
notice a wrong address. The commands are short enough to read before running.
