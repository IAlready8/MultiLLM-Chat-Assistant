# ManyOne V1 production evidence pack

Audit record for the free BYOK V1 on the canonical deployment
`https://multi-llm-chat-assistant.vercel.app`. Every row names who observed it,
when (UTC), and where the proof lives. "Owner-reported" without a timestamp and
a reference is not evidence for sign-off.

Never paste, log, screenshot or commit an API key. Keys are entered only in the
app's own Settings page by the key owner.

## 1. Candidate

| Field | Value | Observed |
| --- | --- | --- |
| Production commit | `6cca87049114a61826d3b7dd9eda8974defdc741` (`6cca870`, PR #240) | `/api/health` at 2026-12-14T12:15:26Z: `status=healthy`, DB connected, schema current, rate limit distributed |
| Production deployment | `dpl_LmtwQqUvUddkd8y7bgrMLGt7SVk6` (READY, target production) | Vercel deployments list, 2026-12-14 |
| Exposed providers | OpenAI, Claude (Anthropic), Google AI | `/api/health` `checks.providers`, 2026-12-14T12:15:26Z |
| PR #245 (cleanup) | Not merged. If it merges, every row in section 4 must be repeated on the new commit. | GitHub, 2026-12-14 |

## 2. Rollback target

| Field | Value |
| --- | --- |
| Rollback target | `dpl_5yyVTWVBuv3QQik6WRfQvHxzjLPv`, commit `7d8aa12`, created 2026-12-14T09:10:59Z by the owner's redeploy after `LEGAL_ENTITY_NAME` was set. Vercel marks it `isRollbackCandidate=true`. |
| Do not use | `dpl_H43CaSaDUncWRauzPa4UnLDGVpSu` (same commit `7d8aa12`, built 2026-12-12T18:31:45Z, before `LEGAL_ENTITY_NAME` existed). |
| Caveat | Vercel instant rollback reuses the old build. Server-rendered pages read environment variables at request time, so the legal name should render after rollback, but this has not been executed. After any rollback, check `/terms` and `/privacy` name the operator before treating it as complete. Rollback also returns Claude/Gemini to the pre-#240 model defaults. |

## 3. Vendor budget ledger

Budget: **USD 2.00 total across all vendor tests** (owner wrote both "$2" and
"CAD 2"; the stricter USD figure applies). Provider charges go to the key owner.

Allowed test models only (worst case per call = 4,096 output tokens, the app's
default cap, plus a short brief):

| Model | Price per 1M in/out | Worst case per call |
| --- | --- | --- |
| `gpt-4o-mini` | $0.15 / $0.60 | under $0.003 |
| `claude-haiku-4-5-20251001` | $1.00 / $5.00 | under $0.021 |
| `gemini-3.5-flash-lite` | $0.30 / $2.50 | under $0.011 (thinking tokens included) |

Per-call cap: **$0.05**. No other model may be selected during verification.
No automatic retries; a failed call is recorded, not repeated blindly.

| Date (UTC) | Test | Provider / model | Calls | Actual cost (provider billing page) | Running total | Remaining |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-14 | Claude + Gemini in-app smoke (owner) | anthropic, googleai | owner to record | owner to record | owner to record | owner to record |
| | OpenAI stream + Stop + comparison (section 4) | openai `gpt-4o-mini`, anthropic haiku | max 4 planned | | | |

Planned spend for section 4: at most 4 calls, worst case under $0.05 total.

## 4. Signed-in production run (owner, two throwaway Google identities A and B)

| # | Step | Pass condition | Evidence (time UTC, screenshot file or note) | Result |
| --- | --- | --- | --- | --- |
| 4.1 | A: Create account via `/auth/register` with Google | lands signed in, new workspace | | |
| 4.2 | A: sign out, sign in again | same workspace returns | | |
| 4.3 | A: add OpenAI key in Settings, test key | key test passes; key shown masked only | | |
| 4.4 | A: one streamed `gpt-4o-mini` reply | text streams in; usage counter rises by 1 | | |
| 4.5 | A: start a second reply, press Stop | stream stops; attempt still counted | | |
| 4.6 | A: one brief to OpenAI + Claude, reload, reopen | both answers saved and shown after reload | | |
| 4.7 | A: open `/api/conversations`, note one conversation `id` | JSON list shown | | |
| 4.8 | B: create account, open `/api/conversations/<A id>` | HTTP 404 "Conversation not found"; B's list is empty | | |
| 4.9 | A: Settings, export data | file downloads; contains conversations, no key values | | |
| 4.10 | A and B: Settings, delete account | sign-out; sign in again creates an empty new account | | |
| 4.11 | A (before delete): `/billing` | no checkout button; paid signup shown closed | | |
| 4.12 | A (before delete): browser console `fetch('/api/subscriptions',{method:'POST'}).then(r=>r.json()).then(console.log)` | HTTP 503, `code: PAID_SIGNUP_CLOSED` | | |

## 5. Paid signup closed

| Check | Result | Observed |
| --- | --- | --- |
| `/pricing` Pro card | "Not open yet", no price, no checkout link | 2026-12-14T12:16:27Z, Vercel fetch of production |
| Checkout API | see 4.12 | |
| Vercel Production env | `PAID_SIGNUP_ENABLED` absent or not `true` | owner, Vercel dashboard (agent token cannot list env vars) |

## 6. Alert receipt

Delivery path: `.github/workflows/ops-health-alert.yml` checks `/api/health`
every 15 minutes and fails on HTTP errors, `alertLevel=critical` or
`shouldPage=true`; GitHub emails the failure. Drill: run it manually with
`drill=true` (reads production, changes nothing, fails on purpose).

| Check | Result | Observed |
| --- | --- | --- |
| Drill run URL | | |
| Email received by operator (time) | | |
| Next scheduled run green | | |

## 7. Preview deployments

New-branch previews fail with "Resource provisioning failed" before the build.
Root cause (recorded 2026-09-08 and matching today's pattern): the Vercel-managed
Neon project `multi-llm-prod` is at its 10-branch limit, so the Neon
integration cannot create a database branch for a new Git branch. Existing
branches that already own a Neon branch still deploy. Fix is owner-only (see
`docs/RESTORE_AND_STAGING_2026_09_08.md`): delete stale archived preview
branches in Neon (never `main`), or raise the plan's branch allowance.
