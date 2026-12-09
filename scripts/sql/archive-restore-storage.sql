-- Reviewed candidate for ManyOne archive storage. Do not run from a preview.
-- Run once in one transaction on the confirmed neondb_owner / neondb production
-- Neon branch only, with large restores off and recovery verified. Existing
-- relations cause a full rollback rather than accepting unknown schemas.
BEGIN;
SET LOCAL lock_timeout = '2000ms';
SET LOCAL statement_timeout = '15000ms';
DO $$
BEGIN
  IF current_database() <> 'neondb' OR session_user <> 'neondb_owner' THEN
    RAISE EXCEPTION 'Unexpected migration database or role';
  END IF;
END $$;
CREATE TABLE public."ArchiveRestoreUpload" (
  id TEXT PRIMARY KEY CHECK (id ~ '^[a-f0-9]{32}$'),
  "userId" TEXT NOT NULL UNIQUE REFERENCES public."User"(id) ON DELETE CASCADE,
  "totalBytes" INT NOT NULL CHECK ("totalBytes" > 3145728 AND "totalBytes" <= 16777216),
  "expiresAt" TIMESTAMPTZ NOT NULL,
  receipt JSONB
);
CREATE INDEX "ArchiveRestoreUpload_expiresAt_idx" ON public."ArchiveRestoreUpload" ("expiresAt");

CREATE TABLE public."ArchiveRestorePart" (
  "uploadId" TEXT NOT NULL REFERENCES public."ArchiveRestoreUpload"(id) ON DELETE CASCADE,
  "partIndex" INT NOT NULL CHECK ("partIndex" >= 0 AND "partIndex" < 8),
  bytes BYTEA NOT NULL CHECK (octet_length(bytes) BETWEEN 29 AND 2097180),
  PRIMARY KEY ("uploadId", "partIndex")
);
COMMIT;
