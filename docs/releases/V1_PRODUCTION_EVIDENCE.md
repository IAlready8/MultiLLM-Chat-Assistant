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
| **Current candidate: production after #260** | `5591ad2d2459862c71e468365649447bf34268a3` (`5591ad2`, PR #260 merged 2026-12-29T23:56:16Z: pair or drop unpaired prior turns for joining providers). | Production serving `5591ad2` from 2026-12-30T00:03:05Z. Health at 2026-12-30T00:03:09Z: HTTP 200, `status=healthy`, `coreAvailability=available`, `degradedChecks=[]`, `alertLevel=none`, `shouldPage=false`, DB connected / schema current, rate limit postgres distributed, providers openai/anthropic/googleai. Public pages `/`, `/pricing`, `/terms`, `/privacy`, `/support`, `/.well-known/security.txt` all HTTP 200. Confirmed again 2026-12-30T00:06:08Z: `/api/health` HTTP 200, commit `5591ad2`, `status=healthy`. Deployment `dpl_EE1ofsAtvNLJ1wdvJ8CK9i3BUF88`, created 2026-12-29T23:56:19Z, READY 2026-12-29T23:58:37Z, holds `multi-llm-chat-assistant.vercel.app`. Health re-checked 2026-12-30T01:08:46Z: HTTP 200 healthy, commitShort `5591ad2`, DB connected, schema current. Confirmed again 2026-12-30T01:09:43Z. |
| Previous candidate: production after #259 | `2556dacb3f52d8b79ea0d2631ec3e92fd1eb918c` (`2556dac`, PR #259 merged 2026-12-29T02:34:38Z: stream cancellation, joining-provider history, comparison costs). | Signed-in retest on `2556dac` 2026-12-29 22:30-22:31Z. See section 4. |
| Previous candidate: production after #257 | `2c6f173f852dc0ca3902e058225e3b76ad9b10a0` (`2c6f173`, PR #257 merged 2026-12-27T13:15:37Z: analytics figures and V1 persona copy). | Deployment `dpl_2VVTyTxcdsKrUn3adNzS7uC42NAS`, created 2026-12-27T13:15:40Z, READY 2026-12-27T13:18:26Z. Canonical domain serving `2c6f173` at 2026-12-27T13:22:59Z. CI #790 and CodeQL #101 passed on `2c6f173`. Confirmed again 2026-12-28T16:29:24Z: `/api/health` HTTP 200, commit `2c6f173`, `status=healthy`. The 2026-12-28 signed-in rows 4.1-4.13 ran on `2c6f173`, not on `871fa5e`. |
| Previous candidate: production after #210 | `871fa5edfaff95ce6dda1d5c09627032a901cf7f` (`871fa5e`, docs and PR template only, app code identical to `2245951`). Merged 2026-12-23T22:44:28Z on head `b1b22b9` with every check green. | Deployment `dpl_Hn9DzvP7xDk3cd7PXdFDnCCzehXb`, success 22:52:33Z. `/api/health` on the canonical domain at 22:53:24Z: `healthy`, commit `871fa5e`, DB connected, schema current, rate limit distributed, `alertLevel=none`. All main CI jobs green. Historical production candidate only. Vercel reports `isRollbackCandidate=false` for `dpl_Hn9DzvP7xDk3cd7PXdFDnCCzehXb` as of 2026-12-30T01:08Z. Current rollback target is `2556dac`; see section 2. The signed-in run did not execute on `871fa5e`. |
| Dec 26 2026 live re-check of the then-current candidate | Same commit `871fa5edfaff95ce6dda1d5c09627032a901cf7f`. Deployment `dpl_Hn9DzvP7xDk3cd7PXdFDnCCzehXb`, READY, attached to `multi-llm-chat-assistant.vercel.app`. | Read-only production fetch about 2026-12-26 17:59 America/Toronto (22:59Z): `/api/health` HTTP 200, `status=healthy`, DB connected, schema current, PostgreSQL distributed rate limiting, `alertLevel=none`, `shouldPage=false`, providers OpenAI, Claude (Anthropic) and Google AI only. Confirmed again 2026-12-27T12:49:48Z on the canonical domain with the same health fields. Vercel `get_deployment` 2026-12-27: READY, target production, aliases include `multi-llm-chat-assistant.vercel.app`. |
| CI, CodeQL and scheduled health on `871fa5e` | CI #773 passed Quality Checks, Coverage, Security Audit, and Smoke Tests on Redis and PostgreSQL. CodeQL #84 passed javascript-typescript and python. Scheduled health alerts #39-#51 all passed; latest at that re-check was #51 at 2026-12-26 17:57 America/Toronto (22:57:24Z). | GitHub Actions, recorded 2026-12-26 and confirmed 2026-12-27. Later scheduled runs #52 (2026-12-27T02:25:19Z) and #53 (2026-12-27T09:16:33Z) also succeeded on `871fa5e`. |
| CI and CodeQL on `2c6f173` | CI #790 passed on `2c6f173`. CodeQL #101 passed on `2c6f173`. | GitHub Actions, confirmed 2026-12-28. CI run https://github.com/IAlready8/MultiLLM-Chat-Assistant/actions/runs/52114114592 started 2026-12-27T13:15:40Z and finished success 13:22:53Z. CodeQL run https://github.com/IAlready8/MultiLLM-Chat-Assistant/actions/runs/52114114642 finished success 13:17:11Z. |
| Production after #252 and #256 | `2245951` (dependency security patches: vite 7.3.8, ws 8.23.3, mysql2, semver). Section 4 signed-in rows later ran on `2c6f173`, then retests on `2556dac` and `5591ad2`. Rollback target: see section 2. | Deployment `dpl_2QfoiuE1HKvpBSccReHY5jUXn6vJ`; canonical domain switched 2026-12-23T18:45:18Z; `/api/health` at 18:46:18Z: `healthy`, commit `2245951`, DB connected, schema current, `alertLevel=none` |
| Production after #251 | `4b49bee` (PR #251, workspace dashboard home: `app/workspace/page.tsx` plus a test). This is new app code, so section 4 must run on `4b49bee` or later. | `/api/health` on the canonical domain at 2026-12-16T19:39:16Z: `healthy`, commit `4b49bee`, DB connected, schema current, `alertLevel=none` |
| Production after #246 | `4e6da7d`, deployment `dpl_8Y29H9FHHaVvJLJUntJwqyhGD9KS`, Ready 2026-12-14T13:09:25Z | Canonical domain moved to it at 13:14:21Z (about 5 minutes after Ready; the domain lags new deployments). `/api/health` on the canonical domain at 13:16:10Z: `healthy`, commit `4e6da7d`, DB connected, schema current, `alertLevel=none` |
| Exposed providers | OpenAI, Claude (Anthropic), Google AI | `/api/health` `checks.providers`, 2026-12-14T12:15:26Z |
| PR #245 (cleanup) | Held until after V1 is declared (owner, 2026-12-14T13:06Z). If it merges, every row in section 4 must be repeated on the new commit. | GitHub, 2026-12-14 |
| PR #246 (this pack + alert workflow) | Merged 2026-12-14 as `4e6da7d` after all 11 GitHub check runs passed on head `f29c455`. Its one failing status, the Vercel preview, is the known Neon branch-limit provisioning failure in section 7. Recorded here as a known infrastructure issue, not waived silently. | GitHub, 2026-12-14 |

## 2. Rollback target

| Field | Value |
| --- | --- |
| Production healthy (current) | **PASS 2026-12-30T00:03:09Z on `5591ad2`.** `/api/health` HTTP 200, `status=healthy`, `coreAvailability=available`, `degradedChecks=[]`, `alertLevel=none`, `shouldPage=false`, DB connected / schema current, rate limit postgres distributed, providers openai/anthropic/googleai. Public pages `/`, `/pricing`, `/terms`, `/privacy`, `/support` and `/.well-known/security.txt` all HTTP 200. Confirmed again 2026-12-30T00:06:08Z on the canonical domain, commit `5591ad2`. Rollback re-check 2026-12-30T01:08:46Z: HTTP 200 healthy, commitShort `5591ad2`, DB connected, schema current. Confirmed again 2026-12-30T01:09:43Z. Current production deployment `dpl_EE1ofsAtvNLJ1wdvJ8CK9i3BUF88`, READY, created 2026-12-29T23:56:19Z, holds `multi-llm-chat-assistant.vercel.app` (alias updated 2026-12-30T00:09:02Z), `isRollbackCandidate=true`. Earlier PASS readings on `2c6f173` remain historical. |
| Rollback target (current) | **PASS 2026-12-30 about 01:08Z, re-verified after #260:** `dpl_7K8QvsubirmCDwcsE45oo2mh1pNg`, commit `2556dac` (PR #259), READY, created 2026-12-29T02:34:40Z, `isRollbackCandidate=true`. Rolling back undoes only PR #260 (`lib/model-history.ts` plus 3 test files). The #259 and #257 fixes stay, but the stopped-turn provider-join defect would return. Earlier 00:09Z check: its `/terms` named Daniel Frydenberg. Rollback was not executed. Re-check this row after every later merge: Vercel only offers recent production builds. |
| No longer rollback candidates | Read-only Vercel list 2026-12-30 about 01:08Z, `isRollbackCandidate=false`: `2c6f173` (`dpl_2VVTyTxcdsKrUn3adNzS7uC42NAS`), `871fa5e` (`dpl_Hn9DzvP7xDk3cd7PXdFDnCCzehXb`), `2245951` (`dpl_2QfoiuE1HKvpBSccReHY5jUXn6vJ`), and `4b49bee` (`dpl_ADw9gC78PBzRm3aUP9uYrqHG3Khd`). `4e6da7d` and `6cca870` were already reported false earlier. |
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
| 2026-12-14 | Claude + Gemini in-app smoke (owner) | anthropic, googleai | UNKNOWN (owner does not remember) | consoles show 0, NOT RECONCILED, see below | not established | ACCEPTED BY OWNER 2026-12-28, pending final sign-off |
| 2026-12-28 | Signed-in run on `2c6f173` (section 4) | openai `gpt-4o-mini` x3 (1,657 input / 1,682 output tokens); anthropic `claude-haiku-4-5-20251001` x1 (48 input / 1,431 output tokens); googleai `gemini-3.5-flash-lite` x0 (key not configured; later DEFERRED by owner 2026-12-29) | 4 | App Analytics recorded OpenAI USD 0.00 and Anthropic USD 0.01. Provider billing pages were not used for this row. | USD 0.01 recorded for this run | within USD 0.05 OpenAI/run caps and CAD 2.00 total |
| 2026-12-29 | Retest on `2556dac` | 3 sends = gpt-4o-mini x3 runs + claude-haiku-4-5 x1 run (4 generations; billing 7/50 to 11/50) | 4 generations | App-recorded USD; UI rounds to cents | included in 2026-12-30 running total | within caps |
| 2026-12-30 | Join retest on `5591ad2` (empty stopped turn) | 3 sends = gpt-4o-mini x3 runs (+76 in / +101 out tokens) + claude-haiku-4-5 x1 run (+35 in / +65 out) (4 generations; billing 11/50 to 15/50). Estimated cost of this retest about USD 0.0004 | 4 generations | App-recorded USD; UI rounds to cents | included in later 2026-12-30 running total | within caps |
| 2026-12-30 | Partial-text join retest on `5591ad2` | 3 sends = 4 generations (billing 15/50 to 19/50). gpt-4o-mini +3 runs (+394 in / +472 out tokens, est about USD 0.00034); claude-haiku-4-5 +1 run (+401 in / +125 out, est about USD 0.00103) | 4 generations | App-recorded USD; UI rounds to cents; estimates use list prices | included in 2026-12-30 about 00:25Z running total | within caps |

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
evidence for any V1 claim. Step 4.6 on `2c6f173` is the signed-in proof for
Claude. Gemini / Google AI was later DEFERRED by the owner 2026-12-29. Its calls are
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

Running totals, Analytics 30D, 2026-12-30 about 00:25Z, on `5591ad2`:
Recorded spend $0.02 total over 19 generations. `gpt-4o-mini` 12 runs,
2,225/2,428 tokens, $0.00 recorded (est about USD 0.0018).
`claude-haiku-4-5` 4 runs, 539/2,996 tokens, $0.02 recorded (est about USD
0.0155). Pre-existing `claude-3-sonnet` 2 runs $0.00 and `gpt-5.6-sol` 1 run
$0.00. No single call exceeded USD 0.05; OpenAI total well under USD 0.05.
Analytics 30D top cards: Total Requests 13, Tokens 7,698, Est. Cost $0.02,
Success 76.9% (3 errors), Avg 6704ms. UI rounds to cents. Estimates use list
prices. Earlier 00:05Z totals (15 generations, Total Requests 10) are
superseded by this reading.

### Ledger reconciliation, 2026-12-31

Owner screenshot of "Recorded Spend by Model", 2026-12-31 04:27 EST, reviewed
in the release chat session (not committed). The selected period is not visible
in it. All figures equal the 30D reading of 2026-12-30 about 00:25Z, so no
generation was recorded in between.

| Model | Runs | In / out tokens | Estimate at list price (USD) |
| --- | --- | --- | --- |
| `claude-haiku-4-5-20251001` | 4 | 539 / 2,996 | 0.0155 |
| `gpt-4o-mini` | 12 | 2,225 / 2,428 | 0.0018 |
| `claude-3-sonnet-20240229` | 2 | 54 / 0 | 0.0002 |
| `gpt-5.6-sol` | 1 | 27 / 0 | 0.0001 |
| Total | 19 | 2,845 / 5,424 | **0.0176 (ESTIMATE, not an invoice)** |

- Currency: USD. The app prices tokens in USD (`lib/model-pricing.ts`). In CAD
  this is under 0.03 at any rate up to 1.50. The exact Bank of Canada rate was
  not looked up.
- Attribution: 16 of 19 runs are the recorded tests of 2026-12-28 to
  2026-12-30 (4 rounds of 3 `gpt-4o-mini` plus 1 Haiku), matching `/billing`
  3/50 to 19/50.
- The other 3 runs (Claude 3 Sonnet x2, GPT-5.6 Sol x1) were there before
  2026-12-28 and have no output, consistent with the 3 failed calls in 4.1.
  Their dates are not shown, so they are NOT attributed to the 2026-12-14 smoke.
- 2026-12-14 smoke: still no record. With the assumed bound of USD 0.032, the
  total stays under USD 0.05, or CAD 0.08, against CAD 2.00.
- Anthropic console zero (read 2026-12-24): it came before every Haiku run
  above, so it does not conflict with them. A new console reading for
  2026-12-28 to 2026-12-30 has not been taken.
- Missing Gemini: expected. No Google AI key was saved in this account (4.3).
- **OpenAI call limit EXCEEDED.** The limit was 4 calls and USD 0.05 in total.
  Recorded: 12 `gpt-4o-mini` calls, 13 with the older GPT-5.6 Sol call, caused by
  retesting two defects. Cost stayed at about USD 0.002. "Within caps" in the
  rows above is true for cost only. **ACCEPTED BY OWNER 2027-01-02 00:01 EST**
  as a one-time exception, cost under cap. The limits stay in force for all
  later tests, so the remaining Google AI test makes no OpenAI call.

## 4. Signed-in production run (owner, two throwaway Google identities A and B)

Registration scope claimed by V1: **Google sign-in only.** Code-verified
(`app/auth/register/page.tsx`): the public register page creates accounts only
through a verified OAuth provider; there is no public password registration.
Live `/api/auth/providers` (2026-12-14T13:06:55Z) lists `google` and
`credentials`. The credentials provider signs in pre-existing password
accounts only (`lib/credentials-auth.ts` never creates users). Password sign-in
for those legacy accounts is **not claimed by V1 and not tested here: DEFERRED, section 8 item 1**.

Signed-in production run history. None of these signed-in rows ran on
`871fa5e`. Each row names the production commit it ran on.

- 2026-12-28 rows 4.1-4.13 ran on `2c6f173` (PR #257).
- PR #259 merged as `2556dac` (2026-12-29). Retest on `2556dac`
  2026-12-29 22:30-22:31Z.
- PR #260 merged as `5591ad2` (2026-12-29T23:56:16Z). Empty-stopped-turn
  join retest on `5591ad2` 2026-12-30 00:04Z. Partial-text stopped-turn
  join retest on `5591ad2` 2026-12-30 about 00:24Z.

| # | Step | Pass condition | Evidence (time UTC, screenshot file or note) | Result |
| --- | --- | --- | --- | --- |
| 4.1 | A: Create account via `/auth/register` with Google | lands signed in, new workspace | On `2c6f173`, 2026-12-28 about 16:21Z. Account A signed in via Google on production. Note: the account had 3 pre-existing failed calls in 30D history; `/billing` started at 3/50, so this was a sign-in to an existing account, not a new sign-up. Creating account B (4.8) can prove sign-up. | OPEN (sign-up not shown) |
| 4.2 | A: sign out, sign in again | same workspace returns | On `2c6f173`, 2026-12-28T16:26:56Z to 16:27:10Z. Signed out to `/auth/signin`, signed back in via Google account A. Same workspace/conversations (`cmy7hkz1s000507l2ytk63k64`) and billing count (`7/50`) returned. | PASS |
| 4.3 | A: Settings, API Providers: save an OpenAI, an Anthropic and a Google AI key, saving tests each key by itself (use Test or the re-check icon to repeat) | each key shows "Connected"; saved keys are not shown back | On `2c6f173`, 2026-12-28T16:21Z. OpenAI (`Connected 673ms`) and Claude (`Connected 176ms`) saved and masked (`Configured. Enter a new key to replace.`). Google AI key not entered. Owner deferred Gemini / Google AI on 2026-12-29 because no Google AI key. | OPENAI+CLAUDE PASS; GOOGLE AI DEFERRED |
| 4.4 | A: `/multi-chat`, only OpenAI active, in "Active Models" remove Claude and Gemini and switch OpenAI from GPT-4o to "GPT-4o Mini" before sending; one streamed reply | text streams in; count on `/billing` (second tab) rises by 1 | On `2c6f173`, 2026-12-28T16:23:23Z to 16:23:28Z. OpenAI `gpt-4o-mini` only, streamed reply completed, `/billing` rose 3/50 to 4/50. | PASS |
| 4.5 | A: same tab, ask for a long answer (for example a 1,000-word story), press Stop while text is still arriving. After the 4.6 reload, look at this reply again | text stops and the reply says "Stopped"; attempt still counted; after the reload it is still partial and marked "Stopped". A full answer there means Stop did not reach the vendor: record it as a FAIL of the vendor half | FAIL on `2c6f173`, 2026-12-28T16:23:46Z; reload check 16:24:25Z. Clicked "Stop generation" mid-stream on a 1,000-word story. UI froze mid-sentence and `/billing` rose 4/50 to 5/50, but after reload the full about 1,250-word story was saved with no "Stopped" marker. PASS on `2556dac`, 2026-12-29: Stop at 22:30:40Z, UI stopped mid-sentence with "Stopped"; after reload 22:31:17Z still partial and marked Stopped. Re-confirmed PASS on `5591ad2` 2026-12-30: turn 2 sent 00:24:25Z, a full story sentence visible at 00:24:29Z, Stop returned 00:24:30Z, reply stopped mid-sentence; after reload still partial (ending "One fateful evening, as the sun dipped") and marked Stopped. | PASS on `2556dac` and re-confirmed on `5591ad2` (was FAIL on `2c6f173`) |
| 4.6 | A: same tab, add Claude and Gemini back, confirm GPT-4o Mini + Claude Haiku 4.5 + Gemini 3.5 Flash-Lite, send one brief. Reload, reopen the conversation, then open it in `/comparison` | three answers saved and still shown after reload and side by side in `/comparison`; count rises by 3 | On `2c6f173`, 2026-12-28T16:23:58Z to 16:24:18Z. 2-provider comparison (`gpt-4o-mini` + `claude-haiku-4-5-20251001`). Both answers saved and shown after reload and side by side in `/comparison`; `/billing` rose 5/50 to 7/50. Google AI / Gemini third provider DEFERRED by owner 2026-12-29 (no Google AI key), not PASS. Provider-join defect FAIL on `2c6f173` 2026-12-28 and still FAIL on `2556dac` 2026-12-29T22:30:51Z: Claude joining on turn 3 re-answered the stopped turn 2 with a full lighthouse story. Empty-stopped-turn join retest on `5591ad2` 2026-12-30: turn 1 00:04:02Z "Mars."; turn 2 sent 00:04:28Z, Stop at 00:04:30Z BEFORE any text arrived (0 output tokens); turn 3 00:04:43Z with gpt-4o-mini + claude-haiku-4-5, done 00:04:49Z; Claude answered ONLY the solar/wind prompt (first line: "Solar converts sunlight directly into electricity; wind converts air movement into electricity"). Screenshots: `join-retest-5591ad2-chat.webp`, `join-retest-5591ad2-analytics-30d.webp`. Partial-text stopped-turn join retest on `5591ad2` 2026-12-30: turn 1 about 00:24Z, gpt-4o-mini only, "Mars."; turn 2 sent 00:24:25Z, gpt-4o-mini only; a full story sentence was visible at 00:24:29Z and Stop returned at 00:24:30Z; the reply stopped mid-sentence; after reload it was still partial (ending "One fateful evening, as the sun dipped") and marked Stopped; turn 3 sent 00:24:41Z with gpt-4o-mini + claude-haiku-4-5-20251001, both done by 00:24:46Z; Claude first line "# Solar vs. Wind Power"; Claude answered ONLY the solar/wind prompt and did not re-answer the planet or lighthouse prompts. Screenshots: `join-partial-stop-5591ad2-turn3.png`, `join-partial-stop-5591ad2-analytics-30d.png`. | OPEN / partial: 2-provider comparison saved; Gemini not PASS; provider-join PASS on `5591ad2` for both empty and partial-text stopped-turn cases |
| 4.7 | A: open `/api/conversations`, note one conversation `id` | JSON list shown | On `2c6f173`, 2026-12-28T16:25:27Z. `/api/conversations` returned HTTP 200 JSON list; recorded id `cmy7hkz1s000507l2ytk63k64`. | PASS |
| 4.8 | B: create account, open `/api/conversations/<A id>` | HTTP 404 "Conversation not found"; B's list is empty | Not run. Waiting on throwaway Google account B for cross-account 404 check on `/api/conversations/cmy7hkz1s000507l2ytk63k64`. No signed-in commit applies until this runs. | OPEN |
| 4.9 | A: Settings, Advanced: "Download account data", then "Download conversation archive" with a throwaway password of at least 12 characters, then choose the file, type the password again and press "Open archive as JSON" | JSON downloads and contains no key values; the archive opens and shows the conversations (conversations are exported only in the encrypted archive, not in the JSON) | On `2c6f173`, 2026-12-28T16:25:32Z to 16:25:42Z. `account-data-2026-12-28.json` downloaded with no raw API key values; `multillm-history-2026-12-28.encrypted` decrypted via "Open archive as JSON" to `multillm-history.json` containing both conversations including `cmy7hkz1s000507l2ytk63k64`. | PASS |
| 4.10 | A and B: `/account/deletion`, press "Verify again with Google" (hidden if the last sign-in was under 5 minutes ago), type DELETE MY ACCOUNT, confirm. Then A signs in once more and deletes that new account too | signed out after deletion; signing in again gives an empty new account; no throwaway account is left at the end | Not run. Held by owner until screenshots are reviewed and 4.8 completes. No production commit applies until this runs. | OPEN |
| 4.11 | A (before delete): `/billing` | "Upgrade to Pro" is greyed out and cannot be pressed; the page says checkout is unavailable | On `2c6f173`, 2026-12-28T16:25:44Z. `/billing` "Upgrade to Pro" greyed out/disabled ("Checkout is currently unavailable because Stripe checkout is not configured."). | PASS |
| 4.12 | A (before delete): browser console `fetch('/api/subscriptions',{method:'POST'}).then(r=>r.json()).then(console.log)` | HTTP 503, `code: PAID_SIGNUP_CLOSED` | On `2c6f173`, 2026-12-28T16:26:28Z. `POST /api/subscriptions` returned HTTP 503 with `code: "PAID_SIGNUP_CLOSED"`. | PASS |
| 4.13 | A (before delete): open `/ai-roundtable`, `/pipeline`, `/goal-hub`, `/api/goals`, `/api/teams`, `/api/jev/config`, `/api/llm/decisions/control` | each shows `FEATURE_UNAVAILABLE` (HTTP 404) | On `2c6f173`, 2026-12-28T16:26:45Z. All 7 signed-in gated routes (`/ai-roundtable`, `/pipeline`, `/goal-hub`, `/api/goals`, `/api/teams`, `/api/jev/config`, `/api/llm/decisions/control`) returned HTTP 404 with `code: "FEATURE_UNAVAILABLE"`. | PASS |

Run order: 4.1 to 4.9, then 4.11 to 4.13, then 4.10 last.

Rules for the run (checked against the code of `871fa5e` during the
2026-12-24 local rehearsal; the later signed-in production rows name
`2c6f173`, `2556dac`, or `5591ad2`):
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
inferred from the docs and configuration. Step 4.5 on `2c6f173` 2026-12-28
observed the vendor-half FAIL. The later retest on `2556dac` 2026-12-29
PASSed: Stop left a partial reply marked Stopped after reload. The
2026-12-30 partial-text join retest on `5591ad2` re-confirmed that PASS.
The local rehearsal does cancel the vendor call, so local and CI results
do not answer this.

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

This is signed-out evidence only. The signed-in rows above name `2c6f173`,
`2556dac`, or `5591ad2`. They did not run on `871fa5e`.

### Production healthy re-check (2026-12-30T00:03:09Z, production `5591ad2`)

Read-only production fetch on `5591ad2`. Confirmed again 2026-12-30T00:06:08Z.

`/api/health` HTTP 200: `status=healthy`, `coreAvailability=available`,
`degradedChecks=[]`, `alertLevel=none`, `shouldPage=false`, DB connected /
schema current, rate limit postgres distributed, providers openai, anthropic,
googleai.

Public pages `/`, `/pricing`, `/terms`, `/privacy`, `/support` and
`/.well-known/security.txt` all returned HTTP 200.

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
| `/pricing` Pro card | "Not open yet", no price, no checkout link | 2026-12-14T12:16:27Z and again 2026-12-23T22:54:46Z on `871fa5e`, Vercel fetch of production. Re-checked 2026-12-26 about 17:59 America/Toronto and 2026-12-27T12:49Z: still "Not open yet", Free 50/mo, Pro 2,000/mo. Re-checked 2026-12-27T13:23Z and 2026-12-28T16:29Z on `2c6f173`: still "Not open yet". Re-checked 2026-12-30T00:06Z on `5591ad2`: `/pricing` HTTP 200. |
| Checkout API | see 4.12 | 4.12 PASS on `2c6f173` 2026-12-28T16:26:28Z: HTTP 503 `PAID_SIGNUP_CLOSED` |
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
| 4 | Executing a rollback | DEFERRED, target `2556dac` re-verified 2026-12-30 about 01:08Z after #260 but not exercised | Would change production |
| 5 | Fast outage detection | DEFERRED | GitHub runs the schedule hours apart, see section 6 |
| 6 | Applying a saved persona to a chat | DEFERRED, not claimed | Owner decision 2026-12-24. Personas can be saved, edited and deleted, but no page can apply one to a chat |
| 7 | Gemini / Google AI key and third-provider comparison | NO LONGER DEFERRED: owner asked for live validation 2027-01-02 | OPEN until 4.3 and 4.6 pass for Google AI, after PR #262 is live |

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

Item 7 was added later: the owner deferred Gemini / Google AI on 2026-12-29
because no Google AI key was available. On 2026-12-31 19:42 EST
(2027-01-01T00:42:08Z) the owner chose "Keep it visible, untested" on a decision
card in the V1 verification thread. The card text was: "You waive your rule that
every visible provider is proven. Users may be the first to find a Gemini
fault." So production keeps offering Google AI, V1 does not claim that it works,
and the waiver covers Google AI only.

On 2027-01-02 00:01 EST the owner wrote: "Proceed with account isolation and
Gemini validation. Do not waive verification requirements". This replaces the
2026-12-31 waiver, so Google AI is back in scope and OPEN.

Google AI test plan, after PR #262 is live: account A saves a Google AI key,
then sends one brief in a new chat to Claude Haiku 4.5 and Gemini 3.5
Flash-Lite only. Two calls, no OpenAI call, worst case under USD 0.032.
"Connected" in Settings only lists models, so the Gemini reply itself is the
proof. OpenAI is already proven by 4.4 and the 2026-12-28 comparison.

## 9. Final gate

| V1 claim | Evidence | State |
| --- | --- | --- |
| Google sign-up | 4.1, 4.2 | OPEN: 4.2 sign-in PASS 2026-12-28 on `2c6f173`; 4.1 on `2c6f173` used an account that already existed (billing started at 3/50), so a new sign-up is still unproven |
| Own keys saved in Settings | 4.3 | OPENAI+CLAUDE PASS on `2c6f173`; GOOGLE AI DEFERRED by owner 2026-12-29 (no Google AI key) |
| Streaming and Stop | 4.4, 4.5 | PASS: 4.4 PASS on `2c6f173`; 4.5 FAIL on `2c6f173`, PASS on `2556dac` 2026-12-29, re-confirmed PASS on `5591ad2` 2026-12-30 |
| Saved comparison across OpenAI, Anthropic and Google AI, reopened in `/comparison` | 4.6 | OPEN for Google AI, in scope again since 2027-01-02 (section 8 item 7). OpenAI and Anthropic PASS: saved and reopened on `2c6f173` 2026-12-28; provider-join PASS on `5591ad2` for both empty and partial-text stopped-turn cases |
| Survives reload | 4.6 | PASS for the 2-provider answers saved on `2c6f173` 2026-12-28; Gemini third provider DEFERRED |
| Second account cannot see first account data | 4.7, 4.8 | OPEN: 4.7 PASS on `2c6f173`; 4.8 waiting on account B |
| Export | 4.9 | PASS 2026-12-28 on `2c6f173` |
| Account deletion | 4.10 | OPEN: held by owner until screenshots are reviewed and 4.8 completes |
| Paid signup closed | section 5, 4.11, 4.12 | PASS: 4.11 and 4.12 PASS on `2c6f173` 2026-12-28; `/pricing` HTTP 200 on `5591ad2` 2026-12-30 |
| Gated features unavailable | section 4 signed-out check, 4.13 | PASS 2026-12-28 on `2c6f173`: signed-in 4.13 returned 404 `FEATURE_UNAVAILABLE` on all 7 routes |
| Alert email reaches a real inbox | section 6 | PASS 2026-12-24: email 01:42:16Z (run #38), then scheduled run #39 green 02:40Z |
| Budget ledger closed | section 3, reconciliation 2026-12-31 | OPEN: spend about USD 0.02 estimated, far under CAD 2.00; OpenAI call overage ACCEPTED BY OWNER 2027-01-02 (one time); 2026-12-14 smoke ACCEPTED BY OWNER 2026-12-28. Closes after the Google AI test cost is recorded |
| Rollback target valid and names the operator | section 2 | PASS 2026-12-30 about 01:08Z, re-verified after #260: `dpl_7K8QvsubirmCDwcsE45oo2mh1pNg` / `2556dac` is a rollback candidate. `/terms` named the operator at 00:09:04Z. Rollback not executed. Repeat after the final merge |
| Production healthy | section 1, section 2 | PASS 2026-12-30T00:03:09Z on `5591ad2`, confirmed 2026-12-30T00:06:08Z and 2026-12-30T01:08:46Z; repeat after the final merge |
| Reuse a persona (named in the `V1_LAUNCH_GATES.md` finish line) | section 8 item 6 | DEFERRED by the owner 2026-12-24, not claimed by V1 |
| Gemini / Google AI | 4.3, 4.6, section 8 item 7 | OPEN: the owner asked for live validation 2027-01-02, which replaces the 2026-12-31 waiver. BLOCKED on PR #262: production `5591ad2` rejects the `AQ.` keys Google AI Studio now issues |
| Database backup and recovery rehearsal (`V1_LAUNCH_GATES.md`) | none in this pack | OPEN: owner to check `restore-check-20261128` in Vercel Storage or defer |
| Reliability harness and maintenance recovery bound (`V1_LAUNCH_GATES.md`) | section 10, local/disposable harness 2026-12-27 | OPEN: local harness PASS 2026-12-27 is not production proof; scheduled maintenance recovery bound still has no dated record; owner to check or defer |
| Branch protection on `main` | GitHub API | PASS 2026-12-24: enabled for everyone; required checks Quality Checks, Smoke Tests, Coverage, Security Audit |
| Final owner sign-off | this pack | OPEN: operator Daniel Frydenberg, free-only V1 |
| Merge PR #247 | GitHub | OPEN: held by owner |

Order set by the owner, 2026-12-24 01:44 EST: signed-in run on production,
fill this pack, final gate review, owner approval, then merge
PR #247. The 2026-12-28 signed-in rows ran on `2c6f173`. Later retests ran on
`2556dac` and `5591ad2`. None of those signed-in rows ran on `871fa5e`. The
2026-12-14 unknown smoke cost was ACCEPTED BY OWNER 2026-12-28, pending final
sign-off.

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
- 4.5 Stop did not cancel the backend/vendor stream or persist a partial
  Stopped state on `2c6f173`. **RESOLVED by PR #259 (`2556dac`)**: retest
  2026-12-29 Stop at 22:30:40Z left a partial reply marked Stopped after
  reload 22:31:17Z. Re-confirmed PASS on `5591ad2` 2026-12-30 during the
  partial-text join retest.
- 4.6 adding a provider mid-conversation caused it to re-answer prior user
  turns. FAIL on `2c6f173` 2026-12-28 and still FAIL on `2556dac`
  2026-12-29T22:30:51Z: Claude joining on turn 3 re-answered the stopped
  turn 2 with a full lighthouse story. **RESOLVED by PR #259 + PR #260**:
  empty-stopped-turn retest on `5591ad2` 2026-12-30 00:04Z PASS, and
  partial-text stopped-turn retest on `5591ad2` 2026-12-30 about 00:24Z
  PASS. Claude answered only the solar/wind prompt.
- `/comparison` Model Metrics `est. cost per 1K tokens` displayed inflated
  values (`$0.0334` for `gpt-4o-mini`, `$0.0222` for
  `claude-haiku-4-5-20251001`) versus actual recorded spend.
  **RESOLVED by PR #259 (`2556dac`)**: PASS on `2556dac` with
  `gpt-4o-mini` $0.000375 and `claude-haiku-4-5-20251001` $0.003000.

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
