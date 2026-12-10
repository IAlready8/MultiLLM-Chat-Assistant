# Release Status

## Current State (refreshed 2026-12-05)

Sources: `git fetch origin main`, GitHub deployments and check-runs APIs. Every line
below is labelled. Nothing here is carried forward from an earlier status without
being re-checked, except where a line says when it was last checked.

### Verified on 2026-12-05
- Baseline branch `main`, head `7a66acd48720c5a9b2aaef6c71af66a65a4824d0`
  (merge of PR #233, 2026-12-04).
- Latest GitHub `Production` deployment record: `7a66acd`, created
  2026-12-05T01:47:52Z, status `success`.
- CI on `7a66acd`: Quality Checks, Coverage, Security Audit, Smoke Tests (postgres),
  Smoke Tests (redis), CodeQL (javascript-typescript), CodeQL (python): all `success`.
- `package.json` version: `0.2.0`.
- Latest migration in the repository: `20261104180000_account_deletion`.

### Last verified 2026-11-01 (not re-checked on 2026-12-05)
- Production `/api/health` on release `3c4e3b5` reported `status: healthy` and
  `checks.database.schema: current`, so the `User.role` and
  `User.passwordVersion` columns existed in production then.

### Not verified
- Live `/api/health` response of the current production deployment (`7a66acd`).
- Whether production Neon (`multi-llm-prod`, branch `main`) has
  `20261104180000_account_deletion` applied. The health schema probe only checks
  `User.role` and `User.passwordVersion`. Check with `npx prisma migrate status`
  against production.
- Live behaviour of Jev judging against the TypeSafe API (no key used).

### Blockers
- None known for the code on `main`.

### Historical baseline (2026-03 to 2026-05, not re-verified)
- Earlier baseline head `57fa76861a7790f399586c27d297a0cb7e36951a`, hardening PR
  `#45`. Technical handoff and billing gates were recorded complete then; see
  the gate sections below.

## Supported Scope
Core:
- home
- auth
- chat / stream / conversations
- provider settings / config
- goals
- personas
- analytics
- health

Optional:
- billing + Stripe webhook flow
- Python orchestration bridge
- API test page

Experimental:
- comparison
- pipeline
- AI roundtable
- admin pages/routes

Disabled by default / outside supported production scope:
- `/api/teams` remains present for internal experiments, but returns 404 unless
  `ENABLE_TEAMS_API=true` is explicitly set.

## Proven Operational State (historical, recorded before 2026-10)
- clean local install/build/test proof: complete
- protected preview deployment proof: complete
- production deployment proof: complete
- rollback and restore proof: complete
- `/api/health` truthfulness proof: complete
- fresh production deployment from current `main`: complete
- CI release gates on `main` at the time: `Quality Checks`, `Smoke Tests`
  (current required gates also include `Coverage` and `Security Audit`)

## Technical Handoff Gate (historical)
Technical handoff-ready requires:
- authoritative docs aligned to shipped behavior
- handoff bundle complete
- release manifest complete
- env inventory complete
- residual risks recorded
- final PR checks green

Technical handoff-ready gate status:
- complete on merged `main`
- final PR `#42` merged at `2026-03-09T02:15:42Z`
- required checks passed on hotfix head `709103a14efe930bb60294f2ece867ec99760888`

## Billing Gate (historical)
Billing-ready requires:
- Stripe checkout verified on deployed infra
- Stripe customer portal verified
- signed webhook verified
- billing-enabled verify and smoke run against production

Billing-ready gate status:
- complete on promoted production deployment `dpl_8PpkUKh3obH4r4oMur8knNyRQ5wu`
- checkout verified
- portal verified
- signed webhook verified
- billing-enabled production verify passed
- production smoke passed after the promoted auth fix

## References
- `handoff_work/HANDOFF_INDEX.md`
- `handoff_work/DEPLOYMENT_EVIDENCE.md`
- `handoff_work/RELEASE_MANIFEST.md`
- `handoff_work/BILLING_EVIDENCE.md`
- `handoff_work/POST_CLOSEOUT_NEXT_ACTIONS.md`
