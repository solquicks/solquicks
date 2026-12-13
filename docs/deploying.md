# How solquicks.com gets deployed

Two things can publish this site, and right now the wrong one is in charge.

| Path | Gated by CI? | Status |
|---|---|---|
| Vercel's own git integration | **No** | Live — deploys every push to `main` |
| `deploy-vercel` job in CI | Yes | Built, tested, **inert** |

The CI job refuses to do anything until a `VERCEL_TOKEN` secret exists, so
adding it changed nothing. Until the cutover below is finished, every push to
`main` goes live whether or not the tests passed — including pushes that use
admin bypass, which is how two unchecked deploys went out on 2026-11-05.

That is finding INFRA-11 in `audits/infra-2026-11-20.md`, and it is the only
HIGH still open.

## The cutover

**The order matters. Doing step 3 first takes the site down.** Until step 3
both paths publish, which is untidy but safe; after step 3 only CI publishes,
so step 3 must not happen before step 2 has proved CI can.

### 1. Make a token and add it to the repo

On vercel.com: your avatar → **Account Settings** → **Tokens** → create one.

- **Scope it to the team, not your personal account.** CI passes
  `VERCEL_ORG_ID=team_iTf1VabTvsyJD0K9U2PltiFf`, and a personal-scoped token
  cannot see that team's project — the deploy fails with a confusing 403.
- Give it no expiry, or diarise the renewal. An expired token means pushes
  stop publishing, with CI green.

Then add it to the repo. It never goes in a file:

```bash
gh secret set VERCEL_TOKEN --repo solquicks/solquicks
```

The org and project IDs are already inline in `.github/workflows/ci.yml` and
are deliberately not secrets — they identify the project but grant nothing,
and this repo is public. Verified 2026-12-13 against the live project
(`solquicks`, `prj_u7LBPEz6wW77Gz4kiVXPdSyN4rsc`): both are correct, so the
job should work on the first run.

### 2. Push, and check CI actually deployed

Any push to `main` will do. The job is "Deploy site (Vercel production)".

Read its log and make sure it did **not** print:

```
VERCEL_TOKEN is not set, so this job has nothing to do.
```

It should instead print a Vercel deployment URL. Open the site and confirm
the change is live. If this step fails, fix it before step 3 — at this point
Vercel's git integration is still publishing, so nothing is broken yet.

### 3. Only then: stop Vercel deploying on its own

Add this to `vercel.json`:

```json
{
  "git": { "deploymentEnabled": false }
}
```

Vercel stops building on push; CI becomes the only path to production. Do this
as a normal PR so it is reviewable and revertible — and because reverting it is
exactly how you put things back if CI deploys turn out to be unreliable.

Preview deployments for pull requests stop too. If you want those back, set
`deploymentEnabled` to `{ "main": false }` instead, which blocks only the
production branch.

## If production breaks and you need it back now

Revert step 3 (`deploymentEnabled: true`, or drop the key) and push. Vercel
resumes deploying on push within a minute. You are back to ungated deploys —
acceptable as an emergency, not as a resting state.

To roll back to a known-good build instead, use Vercel's own
**Deployments → ⋯ → Promote to Production** on the last good one. That needs
no repo change and is faster than any revert.
