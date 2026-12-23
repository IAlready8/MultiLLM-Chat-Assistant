import { logger } from '@/lib/logger'
import { pruneExpiredArchiveUploads } from '@/services/archive-restore-upload-service'
import { recoverAccountDeletions } from '@/services/account-deletion-service'
import { timingSafeEqual } from 'node:crypto'
import { reconcileExpiredGenerations } from '@/services/generation-service'
import { prunePostgresLimits } from '@/lib/postgres-rate-limit'

export const maxDuration = 60

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim()
  if (!secret || secret.length < 16) return Response.json({ error: 'Recovery scheduler is not configured' }, { status: 503 })
  const expected = Buffer.from(`Bearer ${secret}`)
  const actual = Buffer.from(request.headers.get('authorization') ?? '')
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  // Run retention even if a later recovery step fails, without exposing upload data.
  let archiveUploadsPurged: number | null = null
  let archiveCleanupFailed = false
  try {
    archiveUploadsPurged = await pruneExpiredArchiveUploads()
    if (archiveUploadsPurged !== null) {
      logger.info('archive_upload_retention_completed', {
        route: '/api/cron/generations', purged: archiveUploadsPurged,
      })
    }
  } catch (error) {
    archiveCleanupFailed = true
    // Log only an allowlisted class of driver code, never raw error details.
    const code = error instanceof Error && 'code' in error && typeof error.code === 'string' && /^P[0-9]{4}$/.test(error.code)
      ? error.code : 'unknown'
    logger.error('archive_upload_retention_failed', { route: '/api/cron/generations', code })
  }
  try {
    const deletion = await recoverAccountDeletions()
    const started = Date.now()
    let recovered = 0
    let batchFull = false
    do {
      const result = await reconcileExpiredGenerations()
      recovered += result.recovered
      batchFull = result.batchFull
    } while (batchFull && Date.now() - started < 15_000)
    if (process.env.RATE_LIMIT_BACKEND === 'postgres') await prunePostgresLimits()
    return Response.json({
      recovered, more: batchFull, deletion,
      ...(archiveUploadsPurged === null ? {} : { archiveUploadsPurged }),
      ...(archiveCleanupFailed ? { archiveCleanupFailed: true } : {}),
    }, { status: archiveCleanupFailed ? 503 : 200, headers: { 'Cache-Control': 'no-store' } })
  } catch {
    console.error('Generation reconciliation failed')
    return Response.json({ error: 'Recovery failed; retry the scheduled job' }, { status: 503 })
  }
}
