# takeover

People stake a creator's token and put that stake behind a proposal to hand the
creator's site to somebody else. **Not deployed anywhere.** The address in
`declare_id!` is a placeholder nobody has the key to.

The program holds tokens and counts. It does not touch the site: the website's
server reads a proposal that has passed and moves the site to the proposer.

## The rules it keeps

| Rule | Where |
|---|---|
| Proposing burns 1% of the supply, rounded up, never returned | `propose` |
| A vote runs 3, 7 or 30 days | `propose` |
| It passes the moment 69% of everything staked is behind it | `back`, `stake`, `settle` |
| No minimum turnout and no snapshot | by decision |
| A vote is the stake itself; unstaking takes it away | `unstake` |
| Several proposals can be open at once | so nobody can block the rest |
| A stake is behind one proposal at a time | so two can never both have 69% |

With no minimum turnout, a small stake decides a vote when little is staked.
That was chosen knowingly.

## Accounts

| Account | Seeds | Holds |
|---|---|---|
| Pool | `pool`, mint | the total staked, how many proposals, how many passed |
| Vault | `vault`, mint | the staked tokens; its authority is the pool |
| Stake | `stake`, pool, owner | one wallet's amount and the proposal it is behind |
| Proposal | `proposal`, pool, index (u64, little-endian) | proposer, votes, deadline, result |

Proposals are never closed. A stake may still point at one, and it is the record
that a site changed hands. `pass_number` gives the order passed ones apply in.

## Who can move staked tokens

| State | Who | Where to |
|---|---|---|
| Not behind a proposal | the wallet that staked | its own token account |
| Behind one that is open | the same | the same |
| Behind one that passed | the same | the same |
| Behind one that ran out | the same | the same |

`unstake` is the only instruction that takes tokens out of the vault. It needs
the staker's signature and nobody else's, and never looks at how a vote is
going. If the website disappears, a vote stalls or nobody ever settles it,
anybody can still build that one transaction from the accounts above.

The only wait: tokens cannot leave in the slot they arrived, about 0.4 seconds.
Without it, a loan taken and repaid in one transaction could win a vote.

## Tokens it accepts

Token Program and Token-2022 mints with a supply, **no mint authority and no
freeze authority**. For Token-2022, only the `MetadataPointer` and
`TokenMetadata` extensions. Everything else is refused when the pool is opened,
including transfer fees, hooks, permanent delegates, pausing and close
authorities. Extensions that matter cannot be added to a mint later, and
authorities that are gone cannot come back.

## Upgrades

There is no admin instruction, but whoever holds the upgrade authority could
replace the program, and with it the rule that tokens only go home. Until that
key is given up, no page may say that nobody controls it.

Proposed, for the owner to decide before any mainnet deploy:

1. Deploy from a hardware wallet, with a verified build.
2. Keep the authority while a small real pool runs, and say so on the page.
3. Then give it up for good (`--final`), or move it to a multisig with a delay.

## Known limits

- When other people unstake, a proposal can cross 69% without a transaction of
  its own. Anybody can call `settle` to record it, but only before the deadline.
- `total_staked` is one account for each token, so very heavy use of one pool is
  handled one transaction after another.
- Tokens sent straight to the vault, rather than through `stake`, belong to
  nobody and cannot be taken out.
- A Token-2022 account set to require memos cannot receive an unstake. The owner
  turns that off or uses another of their token accounts.

## Tests

```bash
cargo-build-sbf --arch v3 && cargo test -p takeover
```

They cover wrong accounts, somebody else's stake, taking one out twice, deadline
edges, loans, refused tokens, and 2,000 random moves where the vault, the total,
every stake and every vote count have to agree after each one.
