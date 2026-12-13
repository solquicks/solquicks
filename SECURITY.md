# Security policy

## Reporting a vulnerability

Please report security problems privately through
[GitHub private vulnerability reporting](https://github.com/solquicks/solquicks/security/advisories/new).
Do not open a public issue or post about the problem before it is fixed.

In scope:

- solquicks.com and its subdomains
- the Worker API (`solquicks-points`) and the RPC proxy
- the `moon-stake` and `moon-draw` Solana programs in `program/`
- swap, payment, sign-in, staking and wallet-cleanup flows, especially
  anything that could make a wallet sign something it did not expect

A report gets an answer within 3 business days. Please give us a reasonable
time to ship a fix before you disclose. No bug bounty is offered yet.

## For an active incident

If funds are at risk right now, say so in the report title. Solana-wide
incidents are coordinated through SIRN: <https://sirn.org/activate/>.
