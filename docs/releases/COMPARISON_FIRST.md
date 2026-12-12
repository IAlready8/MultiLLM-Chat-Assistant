# ManyOne: what ships first

**North star:** Put one real brief in once, run it through two different
providers, and reopen the answers to decide what to use. Target one independent
AI consultant or small agency with a recurring client deliverable. Do not count
a signup, a single reply, or two models from one provider as a comparison.

This is a product decision and test plan, not a launch authorization. The
[V1 release gates](V1_LAUNCH_GATES.md) still govern broad public and paid launch.

## The decisions that matter

| Decision to question | Recommendation |
| --- | --- |
| Is access to several models itself a product? | No. [OpenRouter already offers side-by-side prompts](https://openrouter.ai/chat) and [Poe supports multiple bots in a chat](https://creator.poe.com/docs/server-bots/server-bots-functional-guides). The unproven ManyOne advantage is a reusable, private client-work history people actually return to. |
| Does a comparison dashboard prove value? | No. Count a saved conversation once only when one saved user prompt has completed, nonblank replies from two different providers. Inspect the saved responses before inspecting metrics. |
| Do presets deserve a step before a first result? | No. Keep Personas reachable but optional. Saving a persona and applying one automatically in Multi-Chat are different capabilities; the launch copy must not conflate them. |
| Do we need a new runtime or data model? | No. Keep the existing Next.js app, PostgreSQL, provider adapters, and current deployment. One saved user turn and its linked responses already represent the real workflow. Use those records directly. |
| Do we need paid checkout to learn whether this is useful? | No. A small, owner-approved BYOK pilot can test the workflow with paid signup closed. Production charging, broad signups, and external invitations are separately gated. |

## Five paths considered

1. **Comparison-first pilot (recommended).** Reuse direct BYOK, saved turns,
   durable history, and current hosting; manually observe the first real user.
2. **Immediate public free launch.** Same code, larger exposure, and no evidence
   yet that two-provider onboarding works for a new user with real keys.
3. **Paid launch first.** Adds live Stripe/entitlements to the critical path
   without answering whether the saved comparison is valuable.
4. **One aggregator instead of direct BYOK.** Fewer integration boundaries but
   a different cost, privacy, and dependency model, and less differentiation.
5. **Manual side-by-side concierge test first.** Cheapest demand experiment if
   keys remain unavailable; not evidence that the product itself works.

## Cuts in this candidate

- The workspace and activation UI went from 466 source lines to 97. The home
  screen surfaces one contextual action, not three setup cards plus a feature
  directory. Removed the inaccurate free OpenRouter announcement.
- Settings -> Multi-Chat -> saved answers. Returning users with a qualifying
  saved run go directly to Comparison. Personas and analytics remain accessible,
  not preconditions. Comparison opens on answers, with metrics still reachable.
- PostgreSQL aggregates the actual saved turns; no new table, service, queue,
  package, provider, or production setting. Keep authentication, encryption,
  quotas, account/data controls, and the existing release checks.
- Keep Roundtable, Pipeline, Goals, Teams, and Python out of the V1 launch path.
  Do not delete their data or revive them to satisfy an old roadmap.

## What will count as proof

- Regression: missing, mixed-turn, one-provider or interrupted answers do not
  count. Two completed distinct providers on one saved prompt do, once per
  conversation. The count belongs to the signed-in workspace.
- Product slice: a fresh test account connects two credentials, submits one
  synthetic brief, sees both replies, reopens them on desktop and mobile, and
  uses exactly two generation attempts. Another account cannot read that run.
  A local simulator proves app wiring, not live vendor output.
- Shortest next step: run that exact walkthrough on isolated staging using
  fresh authorized credentials and the candidate with the active Claude/Gemini
  defaults. Stay below CAD 2 per key, record evidence, and do not reuse old keys.
  Keep broad and paid launch closed until the applicable release gates pass.
- Demand is not proven by a passing smoke test. If the owner approves involving
  a real pilot user, ask them to return on their own with another real brief.
