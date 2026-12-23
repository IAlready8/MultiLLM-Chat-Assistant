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
| Production after #252 and #256 | `2245951` (dependency security patches: vite 7.3.8, ws 8.23.3, mysql2, semver). Section 4 must run on `2245951` or a later commit with the same app code. Rollback target: `dpl_ADw9gC78PBzRm3aUP9uYrqHG3Khd` (`4b49bee`). | Deployment `dpl_2QfoiuE1HKvpBSccReHY5jUXn6vJ`; canonical domain switched 2026-12-23T18:45:18Z; `/api/health` at 18:46:18Z: `healthy`, commit `2245951`, DB connected, schema current, `alertLevel=none` |
| Production after #251 | `4b49bee` (PR #251, workspace dashboard home: `app/workspace/page.tsx` plus a test). This is new app code, so section 4 must run on `4b49bee` or later. | `/api/health` on the canonical domain at 2026-12-16T19:39:16Z: `healthy`, commit `4b49bee`, DB connected, schema current, `alertLevel=none` |
| Production after #246 | `4e6da7d`, deployment `dpl_8Y29H9FHHaVvJLJUntJwqyhGD9KS`, Ready 2026-12-14T13:09:25Z | Canonical domain moved to it at 13:14:21Z (about 5 minutes after Ready; the domain lags new deployments). `/api/health` on the canonical domain at 13:16:10Z: `healthy`, commit `4e6da7d`, DB connected, schema current, `alertLevel=none` |
| Exposed providers | OpenAI, Claude (Anthropic), Google AI | `/api/health` `checks.providers`, 2026-12-14T12:15:26Z |
| PR #245 (cleanup) | Held until after V1 is declared (owner, 2026-12-14T13:06Z). If it merges, every row in section 4 must be repeated on the new commit. | GitHub, 2026-12-14 |
| PR #246 (this pack + alert workflow) | Merged 2026-12-14 as `4e6da7d` after all 11 GitHub check runs passed on head `f29c455`. Its one failing status, the Vercel preview, is the known Neon branch-limit provisioning failure in section 7. Recorded here as a known infrastructure issue, not waived silently. | GitHub, 2026-12-14 |

## 2. Rollback target

| Field | Value |
| --- | --- |
| Rollback target (first) | `dpl_LmtwQqUvUddkd8y7bgrMLGt7SVk6`, commit `6cca870` (PR #240, the last app-code change), built 2026-12-14T10:04:32Z, after `LEGAL_ENTITY_NAME` was set. Production moved to `4e6da7d` (PR #246, workflow and docs only), so this is the nearest rollback with identical app code. |
| Rollback target (second) | `dpl_5yyVTWVBuv3QQik6WRfQvHxzjLPv`, commit `7d8aa12`, created 2026-12-14T09:10:59Z by the owner's redeploy after `LEGAL_ENTITY_NAME` was set. Vercel marks it `isRollbackCandidate=true`. |
| Do not use | `dpl_H43CaSaDUncWRauzPa4UnLDGVpSu` (same commit `7d8aa12`, built 2026-12-12T18:31:45Z, before `LEGAL_ENTITY_NAME` existed). |
| Caveat | Vercel instant rollback reuses the old build. Server-rendered pages read environment variables at request time, so the legal name should render after rollback, but this has not been executed. After any rollback, check `/terms` and `/privacy` name the operator before treating it as complete. Rollback also returns Claude/Gemini to the pre-#240 model defaults. |

## 3. Vendor budget ledger

Budget: **CAD 2.00 total across all vendor tests**, the stricter of the two
figures the owner wrote ("$2" and "CAD 2"). Providers bill in USD: convert each
charge with the Bank of Canada daily rate for the charge date. Provider charges
go to the key owner.

Where a provider usage page cannot isolate the smoke calls by timestamp (pages
aggregate by day and can lag), record the entry as "not isolatable from
console, estimated from tokens" with the token counts used. Never record a
guessed figure as exact.

Allowed test models only (worst case per call = 4,096 output tokens, the app's
default cap, plus a short brief):

| Model | Price per 1M in/out | Worst case per call |
| --- | --- | --- |
| `gpt-4o-mini` | $0.15 / $0.60 | under $0.003 |
| `claude-haiku-4-5-20251001` | $1.00 / $5.00 | under $0.021 |
| `gemini-3.5-flash-lite` | $0.30 / $2.50 | under $0.011 (thinking tokens included) |

Caps, whichever is hit first stops testing:
- **USD 0.05 per call.**
- **USD 0.05 total for the whole OpenAI run** (at most 4 calls). Four calls at
  the per-call cap would be USD 0.20, so the run total is the binding limit.
- **CAD 2.00 across all vendor testing**, including the earlier smoke.

No other model may be selected during verification. No automatic retries; a
failed call is recorded, not repeated blindly. Stop before any call that could
break a cap.

| Date (UTC) | Test | Provider / model | Calls | Actual cost (provider billing page) | Running total | Remaining |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-14 | Claude + Gemini in-app smoke (owner) | anthropic, googleai | owner to record | owner to record | owner to record | owner to record |
| | OpenAI stream + Stop + comparison (section 4) | openai `gpt-4o-mini`, anthropic haiku | max 4 planned | | | |

Planned spend for section 4: at most 4 calls. Worst case with the allowed models: 3 `gpt-4o-mini` calls (under USD 0.003 each) plus 1 Claude Haiku comparison leg (under USD 0.021), under USD 0.03 total.

## 4. Signed-in production run (owner, two throwaway Google identities A and B)

Registration scope claimed by V1: **Google sign-in only.** Code-verified
(`app/auth/register/page.tsx`): the public register page creates accounts only
through a verified OAuth provider; there is no public password registration.
Live `/api/auth/providers` (2026-12-14T13:06:55Z) lists `google` and
`credentials`. The credentials provider signs in pre-existing password
accounts only (`lib/credentials-auth.ts` never creates users). Password sign-in
for those legacy accounts is **not claimed by V1 and not tested here: UNKNOWN**.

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

The gate passes only when both hold:
1. The drill failure email arrives in the operator's (Daniel Frydenberg's)
   own inbox, with the arrival time recorded. GitHub sends it according to the
   recipient's notification settings and who triggered or watches the run.
2. A scheduled run on `main` after the drill is green, which proves the monitor
   itself is running and healthy, not only the delivery path.

Known limitation: GitHub runs scheduled workflows best-effort. The cron asks
for every 15 minutes, but only 3 scheduled runs happened between
2026-12-15T10:51Z and 2026-12-16T15:54Z. Detection delay can therefore be hours,
not minutes. This is acceptable for a free V1 with no SLA; an external uptime
monitor on `/api/health` would tighten it.

| Check | Result | Observed |
| --- | --- | --- |
| Drill run URL | Run #2, manual `workflow_dispatch`, failed as designed 2026-12-15 22:46 EST | GitHub Actions, checked 2026-12-16 |
| Email received in operator inbox (time) | NOT received as of 2026-12-15 23:20 EST Gmail check. Likely GitHub failed-workflow email notifications are off for the operator. Gate NOT passed until the email arrives; enable Settings, Notifications, Actions email for failed workflows, then re-run the drill | Gmail check 2026-12-15 23:20 EST |
| First scheduled run on `main` after the drill (URL, result) | Run #3, scheduled, success 2026-12-15 23:57 EST on `4b49bee` | GitHub Actions, checked 2026-12-16 |

## 7. Preview deployments

New-branch previews fail with "Resource provisioning failed" before the build.
Root cause (recorded 2026-09-08 and matching today's pattern): the Vercel-managed
Neon project `multi-llm-prod` is at its 10-branch limit, so the Neon
integration cannot create a database branch for a new Git branch. Existing
branches that already own a Neon branch still deploy. Fix is owner-only (see
`docs/RESTORE_AND_STAGING_2026_09_08.md`). Branch deletion is the only
irreversible step in this pack:
1. Screenshot the full Neon branch list first (Vercel, Storage, Neon
   `multi-llm-prod`, Branches).
2. Delete only archived `preview/...` branches that no needed preview
   deployment still uses. Never `main`.
3. Or raise the plan's branch allowance instead.
4. Prove the fix: one new throwaway branch preview reaches Ready.

| Check | Result | Observed |
| --- | --- | --- |
| Branch list screenshot before deletion | Taken 2026-12-15: 10 branches, "Branch limit reached" alert shown | Neon console via Vercel Storage |
| Branches deleted (names) | Owner approved 2026-12-16; deleted all 7 preview branches: `preview/docs/release-evidence-20261211`, `preview/docs/release-truth-20261031`, `preview/fix/gemini-multipart-replies`, `preview/fix/google-account-selection`, `preview/fix/v1-launch-readiness-20261212`, `preview/release/v1-candidate`, `preview/release/v1-reconcile-20261117`. Kept `main`, `pre-v1-migration-20261128`, `restore-check-20261128`. Final list verified 3 branches, branch-limit alert gone | Neon console, 2026-12-16 |
| Throwaway branch preview Ready (deployment URL) | Ready: `dpl_5QzXoBiubFghRPK5KUAHJ8kyZqtV` for branch `claude/project-thread-01s7wh` (PR #247, commit `f0a0882`), a branch that had always failed provisioning before the cleanup | Vercel API, build started 2026-12-16T19:35:20Z, Ready 2026-12-16T19:40:06Z |
