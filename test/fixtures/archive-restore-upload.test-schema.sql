-- Prototype only. Apply exclusively to the disposable native integration database.
CREATE TABLE "ArchiveRestoreUpload" (
  id TEXT PRIMARY KEY CHECK (id ~ '^[a-f0-9]{32}$'),
  "userId" TEXT NOT NULL UNIQUE REFERENCES "User"(id) ON DELETE CASCADE,
  "totalBytes" INT NOT NULL CHECK ("totalBytes" > 3145728 AND "totalBytes" <= 16777216),
  "expiresAt" TIMESTAMPTZ NOT NULL,
  receipt JSONB
);
CREATE INDEX "ArchiveRestoreUpload_expiresAt_idx" ON "ArchiveRestoreUpload" ("expiresAt");

CREATE TABLE "ArchiveRestorePart" (
  "uploadId" TEXT NOT NULL REFERENCES "ArchiveRestoreUpload"(id) ON DELETE CASCADE,
  "partIndex" INT NOT NULL CHECK ("partIndex" >= 0 AND "partIndex" < 8),
  bytes BYTEA NOT NULL CHECK (octet_length(bytes) BETWEEN 29 AND 2097180),
  PRIMARY KEY ("uploadId", "partIndex")
);
