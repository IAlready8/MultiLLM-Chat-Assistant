import { NextResponse } from 'next/server'
import { ARCHIVE_RESTORE_PRODUCTION_ORIGIN, ARCHIVE_RESTORE_STAGE_ORIGIN } from '@/lib/archive-restore-stage'
import { getDatabaseUrl } from '@/lib/database-url'
import { ARCHIVE_TRANSFER_CHUNK_BYTES, ARCHIVE_TRANSFER_PART_OVERHEAD_BYTES } from '@/lib/archive-restore-transfer'
import { getAuthenticatedUser } from '@/lib/api-auth'
import { LlmRequestError } from '@/lib/llm-request'
import { enforceRouteLimit } from '@/lib/route-rate-limit'

export const archiveUploadResponseHeaders = { 'Cache-Control': 'private, no-store' }

export function isArchiveUploadAvailable(requestUrl: string): boolean {
  if (process.env.NODE_ENV !== 'production') return true
  try {
    const origin = new URL(requestUrl).origin
    const db = new URL(getDatabaseUrl() ?? '')
    if (process.env.VERCEL_ENV === 'production') {
      return process.env.ARCHIVE_RESTORE_ENABLED === 'true' &&
        process.env.VERCEL_GIT_COMMIT_REF === 'main' &&
        origin === ARCHIVE_RESTORE_PRODUCTION_ORIGIN &&
        ['ep-wild-morning-aizgqp89.c-4.us-east-1.aws.neon.tech',
          'ep-wild-morning-aizgqp89-pooler.c-4.us-east-1.aws.neon.tech'].includes(db.hostname) &&
        db.pathname === '/neondb' && db.username === 'neondb_owner'
    }
    return process.env.VERCEL_ENV === 'preview' &&
      process.env.VERCEL_GIT_COMMIT_REF === 'release/v1-reconcile-20261117' &&
      origin === ARCHIVE_RESTORE_STAGE_ORIGIN &&
      new URL(process.env.NEXTAUTH_URL ?? '').origin === ARCHIVE_RESTORE_STAGE_ORIGIN &&
      ['ep-spring-wind-ai8vzldv.c-4.us-east-1.aws.neon.tech',
        'ep-spring-wind-ai8vzldv-pooler.c-4.us-east-1.aws.neon.tech'].includes(db.hostname) &&
      db.pathname === '/manyone_v1_reconcile' && db.username === 'manyone_reconcile_app'
  } catch {
    return false
  }
}

export async function withArchiveUploadUser(
  request: Request,
  action: 'start' | 'part' | 'finish' | 'cancel',
  work: (userId: string) => Promise<unknown>,
) {
  if (!isArchiveUploadAvailable(request.url)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404, headers: archiveUploadResponseHeaders })
  }
  const auth = await getAuthenticatedUser()
  if (auth instanceof NextResponse) {
    auth.headers.set('Cache-Control', archiveUploadResponseHeaders['Cache-Control'])
    return auth
  }
  try {
    const limit = await enforceRouteLimit({
      scope: `account-archive-upload-${action}`,
      userId: auth.user.id,
      max: { start: 3, part: 36, finish: 9, cancel: 9 }[action],
      windowMs: 15 * 60 * 1000,
      onUnavailable: 'deny',
    })
    if (limit) {
      limit.headers.set('Cache-Control', archiveUploadResponseHeaders['Cache-Control'])
      return limit
    }
    return NextResponse.json(await work(auth.user.id), { headers: archiveUploadResponseHeaders })
  } catch (error) {
    if (error instanceof LlmRequestError) {
      const headers: Record<string, string> = { ...archiveUploadResponseHeaders }
      if (error.retryAfterSeconds) headers['Retry-After'] = String(error.retryAfterSeconds)
      return NextResponse.json({ error: error.message, code: error.code }, { status: error.status, headers })
    }
    // Never log request bodies, archive text, or the final transfer key.
    console.error('archive_restore_upload_failed', { action })
    return NextResponse.json(
      { error: 'Unable to complete this archive upload. Please retry.', code: 'ARCHIVE_UPLOAD_UNAVAILABLE' },
      { status: 503, headers: archiveUploadResponseHeaders },
    )
  }
}

export async function readArchiveUploadPart(request: Request): Promise<Uint8Array<ArrayBuffer>> {
  const limit = ARCHIVE_TRANSFER_CHUNK_BYTES + ARCHIVE_TRANSFER_PART_OVERHEAD_BYTES
  const tooLarge = () => new LlmRequestError('Encrypted archive part is too large.', 413, 'REQUEST_TOO_LARGE')
  if (request.headers.get('content-type') !== 'application/octet-stream') {
    throw new LlmRequestError('Archive part must be binary data.', 415, 'INVALID_ARCHIVE_PART')
  }
  if (Number(request.headers.get('content-length')) > limit) throw tooLarge()
  const reader = request.body?.getReader()
  if (!reader) throw new LlmRequestError('Archive part is empty.', 400, 'INVALID_ARCHIVE_PART')
  const part = new Uint8Array(limit)
  let offset = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      if (offset + value.byteLength > limit) {
        await reader.cancel().catch(() => undefined)
        throw tooLarge()
      }
      part.set(value, offset)
      offset += value.byteLength
    }
    if (offset <= ARCHIVE_TRANSFER_PART_OVERHEAD_BYTES) {
      throw new LlmRequestError('Archive part is empty.', 400, 'INVALID_ARCHIVE_PART')
    }
    return part.subarray(0, offset)
  } finally {
    reader.releaseLock()
  }
}
