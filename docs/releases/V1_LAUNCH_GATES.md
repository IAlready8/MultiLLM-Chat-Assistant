# ManyOne V1 launch gates

**Current decision: free workspace is live; public launch and paid signup are
not signed off.** The finish line is a named, supportable public BYOK release:
a user can sign in with Google, connect a supported key, reuse a persona, run the
same brief with two different providers, reload and compare saved results, and
export or delete their data. For paid V1, a legitimate CAD 19/month Stripe
subscription must also grant and remove Pro as advertised. CI, a healthy
endpoint, and historical sandbox results do not by themselves prove this.

**Scope change, owner decision 2026-12-24:** applying a saved persona to a chat is
deferred from V1, so "reuse a persona" above and "persona reuse" below are not V1
conditions. See [the evidence pack](V1_PRODUCTION_EVIDENCE.md), section 8 item 6.

## Evidence and remaining work

| Gate | Evidence as of December 12, 2026 | Close condition |
| --- | --- | --- |
| Exact deployed build | Production `24dc141b4602f7bf40c821468d5ac55a9a58256a` matched `main`. Public health was healthy, schema current, and the PostgreSQL rate limiter distributed. See [main CI](https://github.com/IAlready8/MultiLLM-Chat-Assistant/actions/runs/48955756646). | Repeat the [secretless release guard](../CHANGE_AND_DEPLOY_PROCESS.md#4-verify-the-deploy) after the final deploy. Record the exact candidate, both smoke backends, CodeQL, isolated preview, and known-good rollback. Confirm required branch protections from an authorized view; green job history is not proof of enforcement. |
| Public pages and operator | `/terms`, `/privacy`, `/support`, `/pricing` and `/.well-known/security.txt` responded. Terms named only the product, not an approved legal operator. A support address was displayed. Pricing showed 50 Free / 2,000 Pro attempts; paid signup was closed. | Owner confirms the public legal operator and reviews Terms/privacy. Verify the rendered identity, support route, and pricing after authorized production setup. Keep legal approval and paid signup off until their separate approvals. |
| Accounts, archives and recovery | Google sign-in passed previously; signed-out `/settings` redirected and Google was listed on the current build. The staged 16 MiB restore, retry, and production retention are [recorded separately](../../handoff_work/RELEASE_STATUS.md). | Verify signup on the final candidate using authorized disposable identities; repeat account export/deletion on isolated staging. Record retained backup availability and an isolated recovery rehearsal covering production schema and key availability. A user archive restore, database recovery, and Vercel rollback are different tests. |
| Real provider workflow | OpenAI passed on earlier staging; [Gemini #240](https://github.com/IAlready8/MultiLLM-Chat-Assistant/pull/240) has mocked coverage, not a real in-app pass. Claude is unverified in-app. Only OpenAI, Claude and Gemini are in the production shortlist. | With fresh authorized staging credentials, test each advertised integration. Use the Gemini fix candidate and the same synthetic brief across two distinct providers. Verify usable streamed responses, history after reload, comparison view, persona reuse, isolation, and the expected attempt debit. Record any cancellation probe and cost separately. Stay below CAD 2 per authorized key and within the authorized aggregate; no automatic generation retries. Never reuse credentials pasted in chat. |
| Monitoring and scheduled jobs | The health endpoint exposes alert severity, and the existing production maintenance run completed after [#237](https://github.com/IAlready8/MultiLLM-Chat-Assistant/pull/237). That does not prove an alert reached an operator or bound the recovery delay. | Run the bounded [reliability harness](../RELIABILITY_SLOS.md) against isolated staging or a disposable instance. Verify actual alert receipt by the intended operator and record the scheduled maintenance recovery bound; do not page or induce failures in production as an unapproved test. |
| Stripe and paid opening | Sandbox checkout, upgrade, portal, failed renewal/recovery and cancellation were tested. Production variables are present but the active deployment's values and live signed lifecycle are unverified. Sandbox proof is not live billing proof. | Confirm live price, portal and webhook config for the canonical deployment via authorized operator access; see [billing evidence](../../handoff_work/BILLING_EVIDENCE.md). Use an explicitly authorized, controlled live lifecycle before opening public paid access. Check both Stripe delivery and the app's entitlement, then recheck canonical pricing and core health. |

## Execution order and stop rule

1. Close no-secret code, CI, staging, monitoring and read-only verification gaps.
   Do not hold independent work for a credential or billing blocker.
2. Complete the real provider workflow in isolated staging and advance only the
   tested revision. Finish the account, recovery and operator/legal checks.
3. Verify billing configuration separately. Do not change live billing, send
   public invitations, enable flags, or incur a live payment under routine
   code-release approval. Record the owner's approval for each gated action.
4. Sign off on the exact live revision only when the applicable rows are closed.
   If a free-only launch is chosen, record it explicitly and leave paid signup
   closed; do not relabel that as a completed paid launch.

Kimi, Ollama, Teams, Roundtable, Pipeline, Goal Hub, unrelated dependency churn,
and post-launch customer acquisition and retention do not expand this V1 gate.
