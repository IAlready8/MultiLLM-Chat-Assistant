import { randomBytes, timingSafeEqual } from 'node:crypto'
import { z } from 'zod'
import {
  ARCHIVE_TRANSFER_MAX_BYTES, ARCHIVE_TRANSFER_PART_OVERHEAD_BYTES, assembleArchiveTransfer,
  getArchiveTransferChunkLength, importArchiveTransferKey,
} from '@/lib/archive-restore-transfer'
import { ACCOUNT_RESTORE_MAX_BYTES } from '@/lib/account-archive-limits'
import { DATABASE_CONNECT_TIMEOUT_MS } from '@/lib/database-url'
import { LlmRequestError } from '@/lib/llm-request'
import prisma from '@/lib/prisma'
import { prepareAccountHistoryRestore } from '@/services/account-restore-service'
import type { PrismaClient } from '@/types/prisma'

const idleMinutes = 20
const maxUploads = 32
const maxReservedBytes = 128 * 1024 * 1024
const uploadIdPattern = /^[a-f0-9]{32}$/
const keyPattern = /^[A-Za-z0-9_-]{43}$/
const receiptSchema = z.object({
  createdConversations: z.number().int().nonnegative(),
  createdMessages: z.number().int().nonnegative(),
  skippedConversations: z.number().int().nonnegative(),
}).strict()

type Upload = {
  id: string
  totalBytes: number
  expiresAt: Date
  expired: boolean
  receipt: unknown
}

const unavailableUpload = () => new LlmRequestError(
  'Archive upload not found or expired.', 404, 'ARCHIVE_UPLOAD_NOT_FOUND',
)

async function lockActiveOwner(tx: PrismaClient, userId: string) {
  const users = await tx.$queryRaw`
    SELECT id FROM "User" WHERE id = ${userId} AND "deletionRequestedAt" IS NULL FOR SHARE
  ` as Array<{id: string}>
  if (!users.length) throw new LlmRequestError('Unauthorized', 401, 'UNAUTHORIZED')
}

// Exact owner and transport ID are checked before any part is read or written.
async function getUpload(tx: PrismaClient, userId: string, id: string) {
  if (!uploadIdPattern.test(id)) throw unavailableUpload()
  const [upload] = await tx.$queryRaw`
    SELECT id, "totalBytes", "expiresAt", ("expiresAt" <= clock_timestamp()) AS expired, receipt
    FROM "ArchiveRestoreUpload" WHERE id = ${id} AND "userId" = ${userId} FOR UPDATE
  ` as Upload[]
  if (!upload || upload.expired) throw unavailableUpload()
  return upload
}

// At most one capacity-sized batch; SKIP LOCKED leaves a concurrent finalize alone.
async function pruneArchiveUploadRows(tx: PrismaClient): Promise<number> {
  const [result] = await tx.$queryRaw`
    WITH expired AS (
      SELECT id FROM "ArchiveRestoreUpload" WHERE "expiresAt" <= clock_timestamp()
      ORDER BY "expiresAt" LIMIT 32 FOR UPDATE SKIP LOCKED
    ), removed AS (
      DELETE FROM "ArchiveRestoreUpload" WHERE id IN (SELECT id FROM expired) RETURNING id
    )
    SELECT count(*)::int AS count FROM removed
  ` as Array<{ count: number }>
  return result.count
}

export async function pruneExpiredArchiveUploads(): Promise<number | null> {
  return prisma.$transaction(async tx => {
    // Cleanly support installations that have not yet applied the additive schema.
    const [schema] = await tx.$queryRaw`
      SELECT to_regclass('public."ArchiveRestoreUpload"') IS NOT NULL AS uploads,
             to_regclass('public."ArchiveRestorePart"') IS NOT NULL AS parts
    ` as Array<{ uploads: boolean; parts: boolean }>
    if (!schema.uploads && !schema.parts) return null
    if (!schema.uploads || !schema.parts) throw new Error('Incomplete archive upload schema')
    return pruneArchiveUploadRows(tx)
  }, {
    // The nightly scheduler may be the first connection to a suspended compute.
    // Match the pool's startup budget, without extending the bounded work itself.
    maxWait: DATABASE_CONNECT_TIMEOUT_MS + 2000,
    timeout: 5000,
  })
}

export async function startArchiveUpload(userId: string, totalBytes: number) {
  if (!Number.isSafeInteger(totalBytes) || totalBytes <= ACCOUNT_RESTORE_MAX_BYTES ||
      totalBytes > ARCHIVE_TRANSFER_MAX_BYTES) {
    throw new LlmRequestError('Invalid large archive size.', 400, 'INVALID_ARCHIVE_SIZE')
  }
  const id = randomBytes(16).toString('hex')
  return prisma.$transaction(async tx => {
    await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtextextended('archive-upload-capacity:v1', 0))`
    await lockActiveOwner(tx, userId)

    // Opportunistic cleanup is a backstop to the scheduled cleanup.
    await pruneArchiveUploadRows(tx)
    await tx.$queryRaw`
      DELETE FROM "ArchiveRestoreUpload"
      WHERE "userId" = ${userId} AND (receipt IS NOT NULL OR "expiresAt" <= clock_timestamp())
      RETURNING id
    `
    const owned = await tx.$queryRaw`SELECT id FROM "ArchiveRestoreUpload" WHERE "userId" = ${userId}` as Array<{id: string}>
    if (owned.length) {
      throw new LlmRequestError('Finish or cancel your current upload first.', 409, 'ARCHIVE_UPLOAD_IN_PROGRESS')
    }

    const [capacity] = await tx.$queryRaw`
      SELECT count(*)::int AS slots, COALESCE(sum("totalBytes") FILTER (WHERE receipt IS NULL), 0)::int AS reserved
      FROM "ArchiveRestoreUpload"
    ` as Array<{ slots: number; reserved: number }>
    if (capacity.slots >= maxUploads || capacity.reserved + totalBytes > maxReservedBytes) {
      throw new LlmRequestError('Archive upload storage is busy. Try again later.', 503, 'ARCHIVE_UPLOAD_BUSY', 60)
    }

    const [created] = await tx.$queryRaw`
      INSERT INTO "ArchiveRestoreUpload" (id, "userId", "totalBytes", "expiresAt")
      VALUES (${id}, ${userId}, ${totalBytes}, clock_timestamp() + make_interval(mins => ${idleMinutes}::int))
      RETURNING "expiresAt"
    ` as Array<{ expiresAt: Date }>
    return { uploadId: id, totalBytes, expiresAt: created.expiresAt.toISOString() }
  }, { timeout: 12_000 })
}

export async function putArchiveUploadPart(userId: string, id: string, index: number, bytes: Uint8Array) {
  return prisma.$transaction(async tx => {
    await lockActiveOwner(tx, userId)
    const upload = await getUpload(tx, userId, id)
    if (upload.receipt !== null) throw new LlmRequestError('Archive upload already completed.', 409, 'ARCHIVE_UPLOAD_COMPLETE')

    let expected: number
    try { expected = getArchiveTransferChunkLength({ uploadId: id, totalBytes: upload.totalBytes }, index) + ARCHIVE_TRANSFER_PART_OVERHEAD_BYTES }
    catch { throw new LlmRequestError('Invalid archive part index.', 400, 'INVALID_ARCHIVE_PART') }
    if (bytes.byteLength !== expected) throw new LlmRequestError('Invalid encrypted part length.', 400, 'INVALID_ARCHIVE_PART')

    const [prior] = await tx.$queryRaw`
      SELECT bytes FROM "ArchiveRestorePart" WHERE "uploadId" = ${id} AND "partIndex" = ${index}
    ` as Array<{ bytes: Uint8Array }>
    if (prior) {
      if (prior.bytes.byteLength !== bytes.byteLength || !timingSafeEqual(prior.bytes, bytes)) {
        throw new LlmRequestError('This archive part was already set.', 409, 'ARCHIVE_PART_CONFLICT')
      }
      return { accepted: true }
    }
    await tx.$queryRaw`
      INSERT INTO "ArchiveRestorePart" ("uploadId", "partIndex", bytes)
      VALUES (${id}, ${index}, ${bytes}) RETURNING "partIndex"
    `
    return { accepted: true }
  }, { timeout: 12_000 })
}

export async function finishArchiveUpload(userId: string, id: string, keyText: string) {
  if (!keyPattern.test(keyText)) throw new LlmRequestError('Invalid archive transfer key.', 400, 'INVALID_ARCHIVE_KEY')
  const rawKey = Uint8Array.from(Buffer.from(keyText, 'base64url'))
  if (Buffer.from(rawKey).toString('base64url') !== keyText) {
    rawKey.fill(0)
    throw new LlmRequestError('Invalid archive transfer key.', 400, 'INVALID_ARCHIVE_KEY')
  }
  let key: CryptoKey
  try { key = await importArchiveTransferKey(rawKey) }
  finally { rawKey.fill(0) }
  return prisma.$transaction(async tx => {
    await lockActiveOwner(tx, userId)
    const upload = await getUpload(tx, userId, id)
    if (upload.receipt !== null) return receiptSchema.parse(upload.receipt)
    const parts = await tx.$queryRaw`
      SELECT "partIndex" AS index, bytes FROM "ArchiveRestorePart"
      WHERE "uploadId" = ${id} ORDER BY "partIndex"
    ` as Array<{ index: number; bytes: Uint8Array }>
    let value: unknown
    try {
      const plain = await assembleArchiveTransfer(
        { uploadId: id, totalBytes: upload.totalBytes },
        parts.map(part => ({ index: part.index, bytes: Uint8Array.from(part.bytes) })),
        key,
      )
      value = JSON.parse(plain)
    } catch {
      throw new LlmRequestError('Upload is incomplete or could not be authenticated.', 400, 'INVALID_ARCHIVE_PARTS')
    }
    const result = await prepareAccountHistoryRestore(userId, value)(tx)
    await tx.$queryRaw`DELETE FROM "ArchiveRestorePart" WHERE "uploadId" = ${id} RETURNING "partIndex"`
    await tx.$queryRaw`
      UPDATE "ArchiveRestoreUpload"
      SET receipt = ${JSON.stringify(result)}::jsonb, "expiresAt" = clock_timestamp() + interval '2 minutes'
      WHERE id = ${id} RETURNING id
    `
    return result
  }, { timeout: 20_000 })
}

export async function cancelArchiveUpload(userId: string, id: string) {
  return prisma.$transaction(async tx => {
    await lockActiveOwner(tx, userId)
    const upload = await getUpload(tx, userId, id)
    if (upload.receipt !== null) return { cancelled: false }
    await tx.$queryRaw`DELETE FROM "ArchiveRestoreUpload" WHERE id = ${id} RETURNING id`
    return { cancelled: true }
  }, { timeout: 12_000 })
}
