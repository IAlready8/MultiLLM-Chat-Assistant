# ManyOne release status

Current launch decision and stop criteria: [V1 launch gates](../docs/releases/V1_LAUNCH_GATES.md).

**Verified December 11, 2026.** Production and `main` were both at [`6b2b305`](https://github.com/IAlready8/MultiLLM-Chat-Assistant/commit/6b2b30578d9dd3b814dc4ccb9e6f57cf180c9bdd). The [production health check](https://multi-llm-chat-assistant.vercel.app/api/health) reported healthy with no degraded checks. This is not a certification of paid launch or provider generation.

| Gate | Evidence | Status |
| --- | --- | --- |
| Encrypted conversation archive restore up to 16 MiB | [PR #235](https://github.com/IAlready8/MultiLLM-Chat-Assistant/pull/235); exact-candidate hosted staging restored a full 16 MiB archive and replay added no duplicates. A signed-in read-only production check returned 16,777,216 bytes; anonymous access was denied. No production restore fixture was written. | Live |
| Scheduled archive retention | After the cold-start fix in [PR #237](https://github.com/IAlready8/MultiLLM-Chat-Assistant/pull/237), checked the active release: the December 9, 10:49 p.m. Toronto scheduled run logged `archive_upload_retention_completed` with zero expired uploads purged. This proves scheduled completion, not deletion of production data. | Verified |
| Google sign-in | Signed-in production smoke succeeded following [PR #226](https://github.com/IAlready8/MultiLLM-Chat-Assistant/pull/226). | Verified |
| Stripe | Sandbox checkout, portal, renewal failure/recovery and cancellation were exercised. The historical billing closeout below is not proof of live checkout on this release. | Paid signups off; live gate open |
| Production provider shortlist | OpenAI, Claude and Gemini are eligible in the production registry; eligibility is not an end-to-end pass. OpenAI passed in-app on staging. Claude and Gemini in-app tests are deferred pending authorized test keys. Kimi direct testing does not count as an in-app pass; Kimi and Ollama are outside the production shortlist. | Partially verified |

## Next actions

1. Keep paid signups off while preparing release proof. Use existing staging, isolate synthetic data, and do not reuse credentials previously posted in chat.
2. When fresh authorized credentials are available, test Claude and Gemini in the app, verify persistence and one expected quota debit for each test, and record actual or estimated cost. Keep each authorized key below C$2 and clean up only test data.
3. Reconcile live Stripe readiness separately. Do not run a real payment, change billing, or enable paid signups as a routine code release. Record explicit authorization and live verification separately from the sandbox evidence.
4. For archive rollback, use the verified flag-off deployment of the same revision; preserve the additive storage tables and cleanup path. See [archive rollout procedure](../docs/LARGE_ARCHIVE_RESTORE_PLAN.md) for operating constraints.

## Historical March closeout

The following snapshot documents prior releases. Its historical billing, scope and baseline statements do not describe the active V1 release.

### Current State
- Repository baseline branch: `main`
- Repository baseline head: `57fa76861a7790f399586c27d297a0cb7e36951a`
- Latest promoted hardening PR: `45`
- Technical handoff status: complete
- Billing-ready status: complete
- Blockers: none for technical handoff closeout

### Supported Scope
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

### Proven Operational State
- clean local install/build/test proof: complete
- protected preview deployment proof: complete
- production deployment proof: complete
- rollback and restore proof: complete
- `/api/health` truthfulness proof: complete
- fresh production deployment from current `main`: complete
- CI release gates on `main`: `Quality Checks`, `Smoke Tests`

### Technical Handoff Gate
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

### Billing Gate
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

### References
- `handoff_work/HANDOFF_INDEX.md`
- `handoff_work/DEPLOYMENT_EVIDENCE.md`
- `handoff_work/RELEASE_MANIFEST.md`
- `handoff_work/BILLING_EVIDENCE.md`
- `handoff_work/POST_CLOSEOUT_NEXT_ACTIONS.md`
