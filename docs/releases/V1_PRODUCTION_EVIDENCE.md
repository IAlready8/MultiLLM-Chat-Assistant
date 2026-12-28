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
| **Current candidate: production after #257** | `2c6f173f852dc0ca3902e058225e3b76ad9b10a0` (`2c6f173`, PR #257 merged 2026-12-27T13:15:37Z: analytics figures and V1 persona copy). | Deployment `dpl_2VVTyTxcdsKrUn3adNzS7uC42NAS`, created 2026-12-27T13:15:40Z, READY 2026-12-27T13:18:26Z. Canonical domain serving `2c6f173` at 2026-12-27T13:22:59Z. CI #790 and CodeQL #101 passed on `2c6f173`. Confirmed again 2026-12-28T16:29:24Z: `/api/health` HTTP 200, commit `2c6f173`, `status=healthy`. |
| Previous candidate: production after #210 | `871fa5edfaff95ce6dda1d5c09627032a901cf7f` (`871fa5e`, docs and PR template only, app code identical to `2245951`). Merged 2026-12-23T22:44:28Z on head `b1b22b9` with every check green. | Deployment `dpl_Hn9DzvP7xDk3cd7PXdFDnCCzehXb`, success 22:52:33Z. `/api/health` on the canonical domain at 22:53:24Z: `healthy`, commit `871fa5e`, DB connected, schema current, rate limit distributed, `alertLevel=none`. All main CI jobs green. Now the active rollback target; see section 2. |
| Dec 26 2026 live re-check of the then-current candidate | Same commit `871fa5edfaff95ce6dda1d5c09627032a901cf7f`. Deployment `dpl_Hn9DzvP7xDk3cd7PXdFDnCCzehXb`, READY, attached to `multi-llm-chat-assistant.vercel.app`. | Read-only production fetch about 2026-12-26 17:59 America/Toronto (22:59Z): `/api/health` HTTP 200, `status=healthy`, DB connected, schema current, PostgreSQL distributed rate limiting, `alertLevel=none`, `shouldPage=false`, providers OpenAI, Claude (Anthropic) and Google AI only. Confirmed again 2026-12-27T12:49:48Z on the canonical domain with the same health fields. Vercel `get_deployment` 2026-12-27: READY, target production, aliases include `multi-llm-chat-assistant.vercel.app`. |
| CI, CodeQL and scheduled health on `871fa5e` | CI #773 passed Quality Checks, Coverage, Security Audit, and Smoke Tests on Redis and PostgreSQL. CodeQL #84 passed javascript-typescript and python. Scheduled health alerts #39-#51 all passed; latest at that re-check was #51 at 2026-12-26 17:57 America/Toronto (22:57:24Z). | GitHub Actions, recorded 2026-12-26 and confirmed 2026-12-27. Later scheduled runs #52 (2026-12-27T02:25:19Z) and #53 (2026-12-27T09:16:33Z) also succeeded on `871fa5e`. |
| CI and CodeQL on `2c6f173` | CI #790 passed on `2c6f173`. CodeQL #101 passed on `2c6f173`. | GitHub Actions, confirmed 2026-12-28. CI run https://github.com/IAlready8/MultiLLM-Chat-Assistant/actions/runs/52114114592 started 2026-12-27T13:15:40Z and finished success 13:22:53Z. CodeQL run https://github.com/IAlready8/MultiLLM-Chat-Assistant/actions/runs/52114114642 finished success 13:17:11Z. |
| Production after #252 and #256 | `2245951` (dependency security patches: vite 7.3.8, ws 8.23.3, mysql2, semver). Section 4 later ran on `2c6f173`. Rollback target: see section 2. | Deployment `dpl_2QfoiuE1HKvpBSccReHY5jUXn6vJ`; canonical domain switched 2026-12-23T18:45:18Z; `/api/health` at 18:46:18Z: `healthy`, commit `2245951`, DB connected, schema current, `alertLevel=none` |
| Production after #251 | `4b49bee` (PR #251, workspace dashboard home: `app/workspace/page.tsx` plus a test). This is new app code, so section 4 must run on `4b49bee` or later. | `/api/health` on the canonical domain at 2026-12-16T19:39:16Z: `healthy`, commit `4b49bee`, DB connected, schema current, `alertLevel=none` |
| Production after #246 | `4e6da7d`, deployment `dpl_8Y29H9FHHaVvJLJUntJwqyhGD9KS`, Ready 2026-12-14T13:09:25Z | Canonical domain moved to it at 13:14:21Z (about 5 minutes after Ready; the domain lags new deployments). `/api/health` on the canonical domain at 13:16:10Z: `healthy`, commit `4e6da7d`, DB connected, schema current, `alertLevel=none` |
| Exposed providers | OpenAI, Claude (Anthropic), Google AI | `/api/health` `checks.providers`, 2026-12-14T12:15:26Z |
| PR #245 (cleanup) | Held until after V1 is declared (owner, 2026-12-14T13:06Z). If it merges, every row in section 4 must be repeated on the new commit. | GitHub, 2026-12-14 |
| PR #246 (this pack + alert workflow) | Merged 2026-12-14 as `4e6da7d` after all 11 GitHub check runs passed on head `f29c455`. Its one failing status, the Vercel preview, is the known Neon branch-limit provisioning failure in section 7. Recorded here as a known infrastructure issue, not waived silently. | GitHub, 2026-12-14 |

## 2. Rollback target

| Field | Value |
| --- | --- |
| Production healthy (current) | **PASS 2026-12-27T13:23Z on `2c6f173`.** `/api/health` HTTP 200, `status=healthy`, `coreAvailability=available`, `degradedChecks=[]`, providers OpenAI, Claude and Google AI only, Postgres connected and schema current, distributed rate limiting, `alertLevel=none`, `shouldPage=false`. Public pages `/`, `/pricing`, `/terms`, `/privacy`, `/support` and `/.well-known/security.txt` all HTTP 200 with Dec 27, 2026 copy. Signed-out gated pages 307 and gated APIs 401. Confirmed again 2026-12-28T16:29:24Z on the canonical domain. |
| Rollback target (current) | **Active rollback target 2026-12-27T13:23Z:** previous production deployment `dpl_Hn9DzvP7xDk3cd7PXdFDnCCzehXb`, commit `871fa5e`. Vercel reports `isRollbackCandidate=true`. Its `/terms` returned 200 and named Daniel Frydenberg when fetched 2026-12-28. Rolling back to `871fa5e` reverts the PR #257 copy and analytics fixes. Rollback was not executed. Re-check this row after every later merge: Vercel only offers recent production builds. |
| No longer rollback candidates | `dpl_2QfoiuE1HKvpBSccReHY5jUXn6vJ` (`2245951`): Vercel reports `isRollbackCandidate=false` as of 2026-12-27T13:23Z. Earlier 2026-12-27T12:55Z this pack named `2245951` as the target. Also `dpl_ADw9gC78PBzRm3aUP9uYrqHG3Khd` (`4b49bee`), `dpl_8Y29H9FHHaVvJLJUntJwqyhGD9KS` (`4e6da7d`) and `dpl_LmtwQqUvUddkd8y7bgrMLGt7SVk6` (`6cca870`): `isRollbackCandidate=false`. Earlier versions of this pack named them as targets. |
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
| 2026-12-14 | Claude + Gemini in-app smoke (owner) | anthropic, googleai | UNKNOWN (owner does not remember) | consoles show 0, NOT RECONCILED, see below | not established | not established. OPEN for owner acceptance at final gate review |
| 2026-12-28 | Signed-in run on `2c6f173` (section 4) | openai `gpt-4o-mini` x3 (1,657 input / 1,682 output tokens); anthropic `claude-haiku-4-5-20251001` x1 (48 input / 1,431 output tokens); googleai `gemini-3.5-flash-lite` x0 (key not yet configured) | 4 | App Analytics recorded OpenAI USD 0.00 and Anthropic USD 0.01. Provider billing pages were not used for this row. | USD 0.01 recorded for this run | within USD 0.05 OpenAI/run caps and CAD 2.00 total, excluding the still-OPEN 2026-12-14 smoke |

Console reading, owner-reported 2026-12-24 00:14 to 00:17 EST (no screenshots
received): Anthropic Console, last 30 days: USD 0.00, 0 tokens in, 0 out.
Google AI Studio, Gemini project, free tier, last 28 days: 0 requests, 0 tokens.

This is recorded as what the consoles show, not as the cost of the smoke. A
completed call always uses tokens, and both windows include 2026-12-14, so
either the consoles were showing a different organization, workspace or project
from the one the keys belong to, or the smoke did not reach the providers. No
estimate is given because no token count or call count exists yet. To
reconcile: the app's own Analytics page, "Recorded Spend by Model".

App Analytics, 2026-12-24. Owner screenshots at 01:34 to 01:35 EST show the 7D
view only: 0 requests, 0 tokens, USD 0.00, "No saved generations in this period
yet". That view does not reach 2026-12-14. Owner screenshots at
01:42 EST show the 30D view (axis Nov 27 to Dec 24): no saved generations, no
provider usage. The signed-in account is not visible in the screenshots.

Deleting a conversation removes its spend rows, but the request events behind
Provider Usage stay until the account is deleted
(`services/analytics-service.ts`). So deleted conversations do not explain the
empty chart. The likely explanations are a different account, a preview
deployment with its own database, or an event write that failed. A preview is
plausible but unconfirmed: the smoke came before PR #240 merged, and that
branch had its own database, `preview/fix/gemini-multipart-replies`, deleted
2026-12-16 (section 7). The
2026-12-14 smoke therefore has no supporting record and is not used as
evidence for any V1 claim; step 4.6 is the proof for Claude and Gemini. Its calls are
UNKNOWN. Worst-case bound if it was one Claude Haiku call and one Gemini
Flash-Lite call at the 4096-token output cap: under USD 0.032. Section 4
ledger rows must come from fresh Analytics readings taken right after the run.

Planned spend for section 4: 5 calls, of which 3 are OpenAI (limit 4). Worst
case: 3 x USD 0.003 + USD 0.021 + USD 0.011 = under USD 0.041 in total, and
under USD 0.01 for OpenAI. **This holds only if every OpenAI call uses GPT-4o
Mini.** The chat page puts OpenAI back to GPT-4o every time it loads. GPT-4o can
cost about USD 0.041 per call at the 4,096-token cap, so two such calls could
break the USD 0.05 OpenAI run cap. The Settings key test only lists models
(`lib/provider-key-test.ts`, `GET /v1/models`), so it is not a generation.

## 4. Signed-in production run (owner, two throwaway Google identities A and B)

Registration scope claimed by V1: **Google sign-in only.** Code-verified
(`app/auth/register/page.tsx`): the public register page creates accounts only
through a verified OAuth provider; there is no public password registration.
Live `/api/auth/providers` (2026-12-14T13:06:55Z) lists `google` and
`credentials`. The credentials provider signs in pre-existing password
accounts only (`lib/credentials-auth.ts` never creates users). Password sign-in
for those legacy accounts is **not claimed by V1 and not tested here: DEFERRED, section 8 item 1**.

Signed-in production run on `2c6f173`, 2026-12-28 UTC.

| # | Step | Pass condition | Evidence (time UTC, screenshot file or note) | Result |
| --- | --- | --- | --- | --- |
| 4.1 | A: Create account via `/auth/register` with Google | lands signed in, new workspace | 2026-12-28 about 16:21Z. Account A signed in via Google on production. Note: the account had 3 pre-existing failed calls in 30D history; `/billing` started at 3/50, so this was a sign-in to an existing account, not a new sign-up. Creating account B (4.8) can prove sign-up. | OPEN (sign-up not shown) |
| 4.2 | A: sign out, sign in again | same workspace returns | 2026-12-28T16:26:56Z to 16:27:10Z. Signed out to `/auth/signin`, signed back in via Google account A. Same workspace/conversations (`cmy7hkz1s000507l2ytk63k64`) and billing count (`7/50`) returned. | PASS |
| 4.3 | A: Settings, API Providers: save an OpenAI, an Anthropic and a Google AI key, saving tests each key by itself (use Test or the re-check icon to repeat) | each key shows "Connected"; saved keys are not shown back | 2026-12-28T16:21Z. OpenAI (`Connected 673ms`) and Claude (`Connected 176ms`) saved and masked (`Configured. Enter a new key to replace.`). Google AI key not entered yet. | OPEN (partial) |
| 4.4 | A: `/multi-chat`, only OpenAI active, in "Active Models" remove Claude and Gemini and switch OpenAI from GPT-4o to "GPT-4o Mini" before sending; one streamed reply | text streams in; count on `/billing` (second tab) rises by 1 | 2026-12-28T16:23:23Z to 16:23:28Z. OpenAI `gpt-4o-mini` only, streamed reply completed, `/billing` rose 3/50 to 4/50. | PASS |
| 4.5 | A: same tab, ask for a long answer (for example a 1,000-word story), press Stop while text is still arriving. After the 4.6 reload, look at this reply again | text stops and the reply says "Stopped"; attempt still counted; after the reload it is still partial and marked "Stopped". A full answer there means Stop did not reach the vendor: record it as a FAIL of the vendor half | 2026-12-28T16:23:46Z; reload check 16:24:25Z. Clicked "Stop generation" mid-stream on a 1,000-word story. UI froze mid-sentence ("Stopped. Reload to check saved progress.") and `/billing` rose 4/50 to 5/50, but after reload the full about 1,250-word story was saved with no "Stopped" marker. Confirms the known backend cancellation defect. | FAIL (vendor half) |
| 4.6 | A: same tab, add Claude and Gemini back, confirm GPT-4o Mini + Claude Haiku 4.5 + Gemini 3.5 Flash-Lite, send one brief. Reload, reopen the conversation, then open it in `/comparison` | three answers saved and still shown after reload and side by side in `/comparison`; count rises by 3 | 2026-12-28T16:23:58Z to 16:24:18Z. 2-provider comparison (`gpt-4o-mini` + `claude-haiku-4-5-20251001`; Google AI not configured). Both answers saved and shown after reload and side by side in `/comparison`; `/billing` rose 5/50 to 7/50. Defect: adding Claude on turn 3 caused Claude to answer earlier turns 1 and 2 as well as turn 3. Analytics 30D after 4.6: Total Requests 4, Tokens Generated 4,818, Est. Cost $0.01, Success Rate 25.0% (3 errors), Avg. Response Time 12738ms; Recorded Spend by Model Total $0.01, Generations 7 (4 new + 3 pre-existing error runs). No +12%/+8% deltas and no invented accuracy scores in `/comparison`. | OPEN (partial/defect) |
| 4.7 | A: open `/api/conversations`, note one conversation `id` | JSON list shown | 2026-12-28T16:25:27Z. `/api/conversations` returned HTTP 200 JSON list; recorded id `cmy7hkz1s000507l2ytk63k64`. | PASS |
| 4.8 | B: create account, open `/api/conversations/<A id>` | HTTP 404 "Conversation not found"; B's list is empty | Waiting on throwaway Google account B for cross-account 404 check on `/api/conversations/cmy7hkz1s000507l2ytk63k64`. | OPEN |
| 4.9 | A: Settings, Advanced: "Download account data", then "Download conversation archive" with a throwaway password of at least 12 characters, then choose the file, type the password again and press "Open archive as JSON" | JSON downloads and contains no key values; the archive opens and shows the conversations (conversations are exported only in the encrypted archive, not in the JSON) | 2026-12-28T16:25:32Z to 16:25:42Z. `account-data-2026-12-28.json` downloaded with no raw API key values; `multillm-history-2026-12-28.encrypted` decrypted via "Open archive as JSON" to `multillm-history.json` containing both conversations including `cmy7hkz1s000507l2ytk63k64`. | PASS |
| 4.10 | A and B: `/account/deletion`, press "Verify again with Google" (hidden if the last sign-in was under 5 minutes ago), type DELETE MY ACCOUNT, confirm. Then A signs in once more and deletes that new account too | signed out after deletion; signing in again gives an empty new account; no throwaway account is left at the end | Held until after owner reviews screenshots and 4.8 completes. | OPEN |
| 4.11 | A (before delete): `/billing` | "Upgrade to Pro" is greyed out and cannot be pressed; the page says checkout is unavailable | 2026-12-28T16:25:44Z. `/billing` "Upgrade to Pro" greyed out/disabled ("Checkout is currently unavailable because Stripe checkout is not configured."). | PASS |
| 4.12 | A (before delete): browser console `fetch('/api/subscriptions',{method:'POST'}).then(r=>r.json()).then(console.log)` | HTTP 503, `code: PAID_SIGNUP_CLOSED` | 2026-12-28T16:26:28Z. `POST /api/subscriptions` returned HTTP 503 with `code: "PAID_SIGNUP_CLOSED"`. | PASS |
| 4.13 | A (before delete): open `/ai-roundtable`, `/pipeline`, `/goal-hub`, `/api/goals`, `/api/teams`, `/api/jev/config`, `/api/llm/decisions/control` | each shows `FEATURE_UNAVAILABLE` (HTTP 404) | 2026-12-28T16:26:45Z. All 7 signed-in gated routes (`/ai-roundtable`, `/pipeline`, `/goal-hub`, `/api/goals`, `/api/teams`, `/api/jev/config`, `/api/llm/decisions/control`) returned HTTP 404 with `code: "FEATURE_UNAVAILABLE"`. | PASS |

Run order: 4.1 to 4.9, then 4.11 to 4.13, then 4.10 last.

Rules for the run (checked against the code of `871fa5e` and rehearsed locally,
2026-12-24):
1. Keep the chat tab open from 4.4 to the end of 4.6 and read `/billing` in a
   second tab. Loading or reloading `/multi-chat` activates every provider with
   a saved key and resets OpenAI to GPT-4o.
2. Before every send, read "Active Models": OpenAI must say GPT-4o Mini.
3. After the 4.6 reload, send nothing more.
4. Right after 4.6, open `/analytics`, press 30D, and screenshot the top cards,
   "Recorded Spend by Model" and "Provider Usage". Expected with no failed call:

| Reading | Stop reached the provider call | Stop closed only the page |
| --- | --- | --- |
| `/billing` count | 5 | 5 |
| Recorded Spend, Generations | 5 | 5 |
| Total Requests | 4 (stopped calls are not counted) | 5 |

5. Send all screenshots for review before 4.10. Deletion removes the records.

### Local rehearsal, 2026-12-24 (not production evidence)

App code of `871fa5e`, development server, local PostgreSQL, a fake model server
in place of the vendors. No vendor call was made and nothing was spent.

| Checked | Result |
| --- | --- |
| One reply, one stopped reply, one three-model comparison | count went 0, 1, 2, 5; 5 generations saved (4 complete, 1 canceled); Total Requests 4 |
| Second account opens the conversation | 404 "Conversation not found"; its own list is empty |
| Checkout API, signed in | 503 `PAID_SIGNUP_CLOSED` |
| All seven gated paths, signed in | 404 `FEATURE_UNAVAILABLE` |
| Model picker with three saved keys | loads GPT-4o, Claude Haiku 4.5, Gemini 3.5 Flash-Lite; after switching to GPT-4o Mini, a reload returns it to GPT-4o |
| `/billing` | a greyed-out "Upgrade to Pro" button is shown, with "Checkout is currently unavailable" |
| `/comparison` | reopens the saved answers side by side |

Not covered: Google sign-in, real vendor replies, and how Stop behaves on Vercel.

### Open risk: Stop on Vercel

Vercel passes a client disconnect to a function only when
`supportsCancellation` is set in `vercel.json`
([Vercel docs](https://vercel.com/docs/functions/functions-api-reference),
"Cancel requests"). This repository does not set it. On production, Stop may
therefore end the text on the page while the vendor call runs to its end, is
billed in full to the key owner, and is saved as a complete reply. This is
inferred from the docs and configuration. Step 4.5 on 2026-12-28 observed the
vendor-half FAIL: Stop froze the page, but after reload the full story was
saved with no "Stopped" marker. The local rehearsal does cancel the vendor
call, so local and CI results do not answer this.

### Gated features, signed-out check (2026-12-23T22:53Z, production `871fa5e`)

Signed-out visitors never reach a gated feature, but they do not see a 404:
`proxy.ts` checks the session first. Pages `/ai-roundtable`, `/pipeline` and
`/goal-hub` went to the sign-in page. `/api/goals`, `/api/teams`,
`/api/jev/config` and `/api/llm/decisions/control` returned HTTP 401. The 404
applies to signed-in users: it is enforced in `proxy.ts` and again in each API
route, and tested in `test/release-scope.test.ts`. Row 4.13 is the live proof.

### Signed-out and public-page re-check (2026-12-26 about 17:59 America/Toronto)

Read-only production fetch on `871fa5e` / `dpl_Hn9DzvP7xDk3cd7PXdFDnCCzehXb`.
Confirmed again 2026-12-27T12:49:56Z.

Public pages `/terms`, `/privacy`, `/support`, `/pricing` and
`/.well-known/security.txt` all returned HTTP 200. Terms and privacy name
operator Daniel Frydenberg. Contact is `itsokialready8@gmail.com`. Pricing
shows Free 50 generations per month and Pro 2,000 generations per month with
"Not open yet".

Signed-out gated routes: `/ai-roundtable`, `/pipeline`, `/goal-hub` and
`/settings` returned HTTP 307 to `/auth/signin`. `/api/goals`, `/api/teams`,
`/api/jev/config` and `/api/llm/decisions/control` returned HTTP 401.
`/api/auth/providers` listed `google` and `credentials`.

This is signed-out evidence only. The 2026-12-28 signed-in run is recorded in
the table above.

### Production healthy and signed-out re-check (2026-12-27T13:23Z, production `2c6f173`)

Read-only production fetch on `2c6f173` / `dpl_2VVTyTxcdsKrUn3adNzS7uC42NAS`.
Confirmed again 2026-12-28T16:29:24Z.

`/api/health` HTTP 200: `status=healthy`, `coreAvailability=available`,
`degradedChecks=[]`, providers OpenAI, Claude and Google AI only, Postgres
connected and schema current, distributed rate limiting, `alertLevel=none`,
`shouldPage=false`.

Public pages `/`, `/pricing`, `/terms`, `/privacy`, `/support` and
`/.well-known/security.txt` all returned HTTP 200 with Dec 27, 2026 copy.
Terms and privacy name Daniel Frydenberg. Contact is `itsokialready8@gmail.com`.
Home and pricing say "Save and edit personas. Applying them to a chat is not
available yet."

Signed-out gated pages `/ai-roundtable`, `/pipeline`, `/goal-hub` and
`/settings` returned HTTP 307 to `/auth/signin`. `/api/goals`, `/api/teams`,
`/api/jev/config` and `/api/llm/decisions/control` returned HTTP 401.

## 5. Paid signup closed

| Check | Result | Observed |
| --- | --- | --- |
| `/pricing` Pro card | "Not open yet", no price, no checkout link | 2026-12-14T12:16:27Z and again 2026-12-23T22:54:46Z on `871fa5e`, Vercel fetch of production. Re-checked 2026-12-26 about 17:59 America/Toronto and 2026-12-27T12:49Z: still "Not open yet", Free 50/mo, Pro 2,000/mo. Re-checked 2026-12-27T13:23Z and 2026-12-28T16:29Z on `2c6f173`: still "Not open yet". |
| Checkout API | see 4.12 | 4.12 PASS 2026-12-28T16:26:28Z: HTTP 503 `PAID_SIGNUP_CLOSED` |
| Vercel Production env | **PASS: `PAID_SIGNUP_ENABLED` is absent from Production.** Project tab, all environments: only two entries, both Preview and branch-scoped (`true` on the `release/v1-reconcile-202...` branch, `false` on `release/v1-candidate`). Shared tab: no results | Owner screenshots 2026-12-23 20:45 and 20:46 EST, reviewed in the release chat session (not committed) |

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
| First drill (superseded) | Run #2, manual, failed as designed 2026-12-15 22:46 EST. No email arrived: GitHub failed-workflow email was off | GitHub Actions and Gmail |
| Drill run URL | [Run #38](https://github.com/IAlready8/MultiLLM-Chat-Assistant/actions/runs/51484696031), manual, on `871fa5e`. Job ran 2026-12-24T01:41:47Z to 01:41:55Z (8 s) and failed on purpose. Its real check first read HTTP 200, `status=healthy`, `alertLevel=none` | GitHub Actions log, checked 2026-12-24T01:43Z |
| Email received in operator inbox (time) | **RECEIVED** 2026-12-24T01:42:16Z (2026-12-23 20:42 EST), 21 s after the job failed. From `notifications@github.com`, subject "Run failed: Ops - Production Health Alert - main (871fa5e)", in the inbox | Owner report, confirmed independently by Gmail search |
| First scheduled run on `main` after the drill (URL, result) | **PASS:** [run #39](https://github.com/IAlready8/MultiLLM-Chat-Assistant/actions/runs/51493516768), scheduled, success, 2026-12-24T02:40:17Z on `871fa5e` | GitHub Actions, checked 2026-12-24 |
| Later scheduled runs #39-#51 | **PASS:** every scheduled run from #39 through #51 succeeded on `871fa5e`. Latest at the Dec 26 re-check: [run #51](https://github.com/IAlready8/MultiLLM-Chat-Assistant/actions/runs/52021433934), 2026-12-26T22:57:24Z (17:57 America/Toronto) | GitHub Actions, recorded 2026-12-26 and confirmed 2026-12-27. Runs #52 and #53 on 2026-12-27 also succeeded. |

## 7. Preview deployments

**Fixed 2026-12-16; results are in the table below.** New-branch previews used to
fail with "Resource provisioning failed" before the build. Root cause: the
Vercel-managed Neon project `multi-llm-prod` was at its 10-branch limit, so the
Neon integration could not create a database branch for a new Git branch. Existing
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

## 8. Deferred, outside the claimed scope (signed off)

| # | Item | Status | Reason |
| --- | --- | --- | --- |
| 1 | Password sign-in for existing accounts | DEFERRED, not claimed | V1 claims Google sign-up only |
| 2 | Paid signup | DEFERRED, closed | Later owner decision |
| 3 | Roundtable, Pipeline, Goals, Teams, Jev, LLM decisions | DEFERRED, gated | Row 4.13 |
| 4 | Executing a rollback | DEFERRED, target verified but not exercised | Would change production |
| 5 | Fast outage detection | DEFERRED | GitHub runs the schedule hours apart, see section 6 |
| 6 | Applying a saved persona to a chat | DEFERRED, not claimed | Owner decision 2026-12-24. Personas can be saved, edited and deleted, but no page can apply one to a chat |

Owner sign-off: **Daniel Frydenberg, 2026-12-23** (19:49 America/Toronto, given
in the release chat session). Recorded wording:

> Items 1-3 outside claimed Free V1 scope. Item 4 rollback target 2245951 named,
> rehearsal not performed, risk accepted for Free V1 only. Item 5 alert email
> delivery claimed, detection speed not claimed. Signing does not waive alert
> email test, signed-in run, budget ledger, or final gate review.

Item 6 was added later: the owner chose "Defer it from V1" on a decision card in
the V1 verification thread, 2026-12-24T11:00:17Z (06:00 America/Toronto). The
misleading persona text listed in section 9 was later fixed by PR #257
(`2c6f173`) and verified live 2026-12-27 and 2026-12-28.

## 9. Final gate

| V1 claim | Evidence | State |
| --- | --- | --- |
| Google sign-up | 4.1, 4.2 | OPEN: 4.2 sign-in PASS 2026-12-28 on `2c6f173`; 4.1 used an account that already existed (billing started at 3/50), so a new sign-up is still unproven |
| Own keys saved in Settings | 4.3 | OPEN (partial): OpenAI and Claude connected and masked; Google AI key not entered |
| Streaming and Stop | 4.4, 4.5 | FAIL: 4.4 PASS; 4.5 vendor half FAIL 2026-12-28. See section 4 and section 9 |
| Saved comparison across OpenAI, Anthropic and Google AI, reopened in `/comparison` | 4.6 | OPEN (partial/defect): 2-provider comparison saved; Google AI not configured; Claude re-answered earlier turns |
| Survives reload | 4.6 | PASS for the 2-provider answers saved on 2026-12-28; 4.6 remains OPEN because Google AI was not in the comparison |
| Second account cannot see first account data | 4.7, 4.8 | OPEN: 4.7 PASS; 4.8 waiting on account B |
| Export | 4.9 | PASS 2026-12-28 |
| Account deletion | 4.10 | OPEN: held until owner reviews screenshots and 4.8 completes |
| Paid signup closed | section 5, 4.11, 4.12 | PASS 2026-12-28: pricing "Not open yet", 4.11 and 4.12 PASS |
| Gated features unavailable | section 4 signed-out check, 4.13 | PASS 2026-12-28: signed-in 4.13 returned 404 `FEATURE_UNAVAILABLE` on all 7 routes |
| Alert email reaches a real inbox | section 6 | PASS 2026-12-24: email 01:42:16Z (run #38), then scheduled run #39 green 02:40Z |
| Budget ledger closed | section 3 | OPEN: 2026-12-28 run recorded USD 0.01; 2026-12-14 smoke UNKNOWN remains for owner acceptance at final gate review |
| Rollback target valid and names the operator | section 2 | PASS 2026-12-27T13:23Z: active target `dpl_Hn9DzvP7xDk3cd7PXdFDnCCzehXb` / `871fa5e`, `isRollbackCandidate=true`. `2245951` is no longer a candidate. Rollback to `871fa5e` reverts PR #257. Rollback not executed. `/terms` on the rollback deployment named Daniel Frydenberg 2026-12-28. |
| Production healthy | section 1, section 2 | PASS 2026-12-27T13:23Z on `2c6f173`, confirmed 2026-12-28T16:29:24Z; repeat after the final merge |
| Reuse a persona (named in the `V1_LAUNCH_GATES.md` finish line) | section 8 item 6 | DEFERRED by the owner 2026-12-24, not claimed by V1 |
| Database backup and recovery rehearsal (`V1_LAUNCH_GATES.md`) | none in this pack | OPEN: automated Neon connector lookup on 2026-12-28 could not see the Vercel-managed `multi-llm-prod` org, so `restore-check-20261128` verification remains OPEN for owner check in Vercel Storage, Neon console, or deferral at final gate review |
| Reliability harness and maintenance recovery bound (`V1_LAUNCH_GATES.md`) | section 10, local/disposable harness 2026-12-27 | OPEN: local harness PASS 2026-12-27 is not production proof; scheduled maintenance recovery bound still has no dated record |
| Branch protection on `main` | GitHub API | PASS 2026-12-24: enabled for everyone; required checks Quality Checks, Smoke Tests, Coverage, Security Audit |

Order set by the owner, 2026-12-24 01:44 EST: signed-in run on production,
fill this pack, final gate review, owner approval, then merge
PR #247. The 2026-12-28 signed-in run was on `2c6f173`. The unknown 2026-12-14
cost is not accepted yet; it is decided at the final gate review.

Known defect on `871fa5e`, found 2026-12-24: the Analytics cards "Total
Requests" and "Tokens Generated" always show a hard-coded "+12%" and "+8% from
last period", even at 0 (`app/analytics/page.tsx`). **RESOLVED by PR #257
(`2c6f173`)**, verified live 2026-12-27 and 2026-12-28: the 30D analytics
reading after 4.6 showed no +12%/+8% deltas.

More false or misleading text on `871fa5e`, found in the 2026-12-24 review.
**RESOLVED by PR #257 (`2c6f173`)**, verified live 2026-12-27 and 2026-12-28:
- Analytics "Model Comparison" and the "Accuracy" figure on the `/comparison`
  "Model Metrics" tab were not measurements. After PR #257, `/comparison`
  showed no invented accuracy scores.
- The home page, Pricing, Billing and Terms no longer claim that saved
  personas can be applied to a chat. Live copy: "Save and edit personas.
  Applying them to a chat is not available yet."

New production defects observed on the 2026-12-28 signed-in run on `2c6f173`:
- 4.5 Stop does not cancel the backend/vendor stream or persist a partial
  Stopped state. After reload the full story was saved with no "Stopped"
  marker. Cause per the Vercel docs: `vercel.json` does not set
  `supportsCancellation` for `app/api/llm/stream/route.ts`, so the function is
  never told that the browser left. A fix is prepared and passes local tests,
  but is not merged; only a repeat of 4.5 on production can close this.
- 4.6 adding a provider mid-conversation causes it to re-answer prior user
  turns. Adding Claude on turn 3 caused Claude to answer turns 1 and 2 as
  well as turn 3. Cause, from the code: `lib/model-history.ts` sends a model
  every earlier user message, including those it never answered, so it sees
  several open questions in a row. Not fixed.
- `/comparison` Model Metrics `est. cost per 1K tokens` displays inflated
  values (`$0.0334` for `gpt-4o-mini`, `$0.0222` for
  `claude-haiku-4-5-20251001`) versus actual recorded spend.
  Cause: hard-coded provider rates in `app/comparison/page.tsx`. A fix that uses
  recorded spend is prepared and passes local tests, but is not merged.

V1 is declared only when no row is OPEN and the owner has approved the final
gate review. Section 8 was signed on 2026-12-23.

## 10. Local reliability harness (2026-12-27, not production)

This is isolated local/disposable instance proof. It is not production
evidence and it does not close the signed-in production run, budget ledger,
database backup/recovery rehearsal, or owner final-gate sign-off.

Command, run 2026-12-27T12:52:46Z to 12:54:16Z on branch
`claude/project-thread-01s7wh` at `f707079ab434f2027f43d18425db892dc29dfd83`
(docs-only on top of production app code `871fa5e`):

```bash
bash scripts/reliability-check.sh --base-url http://localhost:3000 --start-server
```

The instance used a disposable local PostgreSQL database
`multillm_reliability` with all 9 Prisma migrations applied, local Redis on
`127.0.0.1:6379`, and `next start` on port 3000. The harness was never pointed
at `https://multi-llm-chat-assistant.vercel.app`.

| Check | Result |
| --- | --- |
| Degraded dependency slice | PASS: 4 files, 41 tests. `test/api-health-route.test.ts` 24, `test/api-admin-status-route.test.ts` 11, `test/cache.test.ts` 2, `test/rate-limit.test.ts` 4 |
| Build and local production server | PASS: webpack build succeeded; server ready after 2s |
| `/api/health` probe | PASS: 30 requests, concurrency 6, 0 failures, p95 73ms (threshold 750ms) |
| `/api/health?metrics=1` probe | PASS: 30 requests, concurrency 6, 0 failures, p95 29ms (threshold 750ms) |
| Healthy baseline payload, captured after the harness at 2026-12-27T12:54:23Z | HTTP 200, `status=healthy`, `summary.coreAvailability=available`, `degradedChecks=[]`, `alertLevel=none`, `shouldPage=false`. Database connected, schema current. Local cache and rate limit were Redis-backed and connected. Sidecar disabled. Providers OpenAI, Claude (Anthropic), Google AI |
| `/api/health?metrics=1` baseline | Same healthy summary; `metrics` object present |
| Harness exit | `Reliability check passed` (exit 0) |

Caveats:
- Local Redis cache and Redis rate limiting differ from production, which
  reported in-memory cache and PostgreSQL distributed rate limiting.
- Local `/api/health` `release.commitSha` was null because Vercel git env is
  absent on this disposable instance.
- A first harness attempt in the same VM failed 6 tests because the operator
  shell had exported `NODE_ENV=production` and `RATE_LIMIT_BACKEND=postgres`
  into the Vitest process. That run is discarded. The passing run used a clean
  environment.
- This harness does not measure the scheduled maintenance recovery bound.
- No production failure was induced. No vendor call was made.
