# Large conversation archive restore

**Current status: live in production at 16 MiB.** The December rollout verified
the full limit in isolated staging and confirmed the signed-in production limit.
For current release evidence, activation guard, and rollback guidance, start at
[the release status](../handoff_work/RELEASE_STATUS.md). The prototype and
rollout notes below describe the work before activation; they are not current
instructions to run SQL or switch the flag.

## Reproduced on hosted staging

On 2026-12-04, exact staging revision a9c10cd exported a valid 6,334,973-byte JSON archive from one synthetic conversation with 50 messages. An otherwise valid 25-message subset over 3 MiB returned HTTP 413 with REQUEST_TOO_LARGE on restore. The fixture account, conversation and messages were removed. This confirms export can serve larger data on the current host and that splitting only on conversation boundaries won't solve restore.

The existing one-request restore stays in place for archives up to 3 MiB. Format v1, ownership, archive identity, timestamps, stable message ordering, and replay behavior must stay unchanged. Transport framing is independent of the file's format.

## Implemented transfer design

1. The browser decrypts the selected file locally with its existing archive password, checks the upper byte bound and identifies the v1 format. It chooses the existing route for small archives.
2. For a large archive, create one authenticated, short-lived upload with the declared byte count (hard cap 16 MiB), exact part count (1-8), and server-generated 128-bit random ID. Reject parallel uploads per account and impose a start rate limit. The user's archive password does not leave the browser.
3. The browser makes a fresh transfer key in memory, slices UTF-8 bytes in 2 MiB parts and AES-GCM encrypts each one. The encrypted parts include a random IV and a tag and bind upload ID, index, and total length. Upload each part in one bounded binary request. The same sealed bytes can be retried; a different part for an occupied slot is a conflict. No plaintext is parked in upload storage.
4. Store parts privately and durably in PostgreSQL, using a user-owned upload row and indexed child parts with cascade deletion. Only the current authenticated owner can write or finalize. Verify user, expiry, index and request size before persisting data; verify identical retry bytes and expected lengths. No uploads for unavailable or deletion-pending accounts. Use per-account limits plus a global byte budget so account limits cannot exhaust storage.
5. Finalize with the transfer key via a bounded HTTPS request body (not a URL, log field, or database column). Confirm ownership and completeness, authenticate all parts, join bytes and decode with fatal UTF-8 handling, then apply the existing strict archive validation and transactional restore. No conversation writes when any part is missing, invalid, expired, or out of scope. Scope upload/finalize locks to consistently ordered keys and ensure a retry after an uncertain response either gets the recorded result or skips the same archive via the existing identity.
6. Delete the staged parts and record only bounded completion metadata in the final transaction. Expired or cancelled uploads must not be finalized. Purge them and completion markers on an approved cleanup path; account deletion cascades immediately. A failed or refreshed tab can discard the session and safely restart instead of persisting the transfer key. Do not put the key or raw contents in telemetry.

## Rollout gates (historical)

- Native PostgreSQL accepts a large archive, including one conversation larger than one part. A staged copy preserves content, identities and order; still shows no provider secrets, usage, billing or generations.
- Repeat a complete upload and run concurrent finalize requests. Fail one insert and confirm no conversations were committed. Reject missing, reordered, truncated, cross-account, tampered and over-budget inputs. Check boundary conditions and cleanup, including account deletion mid-upload and a stale session.
- Browser opens a legacy small archive normally and restores an encrypted 6+ MB fixture on hosted staging. Verify memory/latency and stay within the 30-second function budget on a cold database. Verify the explicit 16 MiB cap.
- Keep the unshipped schema additive. Test migration and recovery on a disposable database. Applying a migration or altering deployment/infrastructure settings requires separate authorization; do not route this work through the routine code-only release rule.

## Local test procedure and prototype proof

- Run the native test against a disposable PostgreSQL database named `manyone_archive_upload_test` on localhost only, with the existing Prisma migrations followed by `test/fixtures/archive-restore-upload.test-schema.sql`. Set `MANYONE_ARCHIVE_UPLOAD_NATIVE_TEST=true` and export the disposable local `DATABASE_URL` to Vitest; the test refuses other hosts and database names. Optionally set `MANYONE_ARCHIVE_UPLOAD_TEST_ORIGIN` to the local development server URL to exercise actual credential sign-in and all four endpoints using the browser-side client. Set `MANYONE_ARCHIVE_TEST_CHROMIUM` to the Chromium executable to also run the real mobile Settings test.
- Tests cover a 6.37 MB synthetic single-chat restore through signed-in HTTP, full-archive replay, concurrent finalization, same-part retries, missing or corrupted parts, cross-account denial, detection of expired/deletion-pending accounts, cascading cleanup, and rollback when a message insert fails.
- Prototype bounds storage to 32 sessions and 128 MiB of reserved plaintext size plus bounded AES-GCM overhead. The 20-minute upload and two-minute receipt expiry are fixed. Expired rows are rejected immediately and removed opportunistically when new uploads begin.
- Before the December rollout, the guard stayed off until storage, periodic purge, the full-size 16 MiB staging restore, and cold database startup were verified. No request frames contain the original backup password.

## Retention verification

- Hosted staging revision b76e801: a signed-in account started an upload with a 20-minute expiry. That request removed one expired upload and its stored chunk and removed an expired completion receipt. A separate non-expired upload and its 2 MiB chunk survived unchanged. All synthetic accounts and rows were removed after testing. This proves cleanup on the next upload, not an idle-time scheduler.
- This separate draft routes the same bounded purge through the existing bearer-authenticated generation maintenance job, independently of a new upload and before generation reconciliation. A missing upload schema is a no-op; a partially installed schema fails visibly. Neither the cron schedule nor credentials are changed.
- Expired uploads are inaccessible immediately. Physical deletion happens on the next successful maintenance run or when a new upload starts, whichever comes first. Do not present the 20-minute access expiry as a guarantee of 20-minute physical deletion.
- Vercel's project cron executes only against its current production deployment, not the isolated Preview. The production schedule must be shown to run successfully before enabling the large-restore feature for production users. A successful local maintenance request is not evidence of hosted scheduled execution.
  [Vercel cron operations](https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs)

## Production activation and recovery

- The production capability and upload operations require the server-only
  `ARCHIVE_RESTORE_ENABLED=true` flag on the intended production origin,
  main deployment, and verified production database. This is separate
  from the existing preview authorization. Current production is enabled; code-only
  updates must not change the flag or database settings.
- `scripts/sql/archive-restore-storage.sql` is the reviewed operator
  migration, not part of Vercel build or automatic Prisma migration.
  Use the confirmed production branch and role; first obtain a fresh
  recovery point with a validated restore path. Apply atomically with
  bounded timeouts, then verify the two tables, relationships, expiry
  index, and privileges with uploads still disabled.
- Verify the real production maintenance invocation and its aggregate
  archive cleanup log before enabling the flag. A 200 from legacy
  maintenance alone is not proof of a working archive purge.
- Settings probes the same no-store capability route used by the server
  guard. Missing, disabled, unexpected or unavailable responses leave
  Settings at the original 3 MiB limit. If rollback is needed, keep
  cleanup available; do not drop the tables while staged data may remain.
