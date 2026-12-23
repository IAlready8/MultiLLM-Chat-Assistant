// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest'
import { ARCHIVE_RESTORE_STAGE_ORIGIN } from '@/lib/archive-restore-stage'
import { ARCHIVE_TRANSFER_CHUNK_BYTES, ARCHIVE_TRANSFER_PART_OVERHEAD_BYTES } from '@/lib/archive-restore-transfer'

const auth = vi.hoisted(() => vi.fn())
vi.mock('@/lib/api-auth', () => ({ getAuthenticatedUser: auth }))
vi.mock('@/lib/route-rate-limit', () => ({ enforceRouteLimit: async () => null }))
import { isArchiveUploadAvailable, readArchiveUploadPart, withArchiveUploadUser } from '@/lib/archive-restore-upload-request'

afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks() })

it('keeps large archive endpoints disabled in production builds', async () => {
  vi.stubEnv('NODE_ENV', 'production')
  const work = vi.fn()
  const result = await withArchiveUploadUser(new Request('https://multi-llm-chat-assistant.vercel.app/api/account/restore/uploads'), 'start', work)
  expect(result.status).toBe(404)
  expect(result.headers.get('cache-control')).toBe('private, no-store')
  expect(auth).not.toHaveBeenCalled()
  expect(work).not.toHaveBeenCalled()
})

it('permits the draft only for the isolated Vercel preview and database', () => {
  const stageUrl = ARCHIVE_RESTORE_STAGE_ORIGIN + '/api/account/restore/uploads'
  vi.stubEnv('NODE_ENV', 'production')
  vi.stubEnv('VERCEL_ENV', 'preview')
  vi.stubEnv('VERCEL_GIT_COMMIT_REF', 'release/v1-reconcile-20261117')
  vi.stubEnv('NEXTAUTH_URL', ARCHIVE_RESTORE_STAGE_ORIGIN)
  vi.stubEnv('DATABASE_URL', 'postgresql://manyone_reconcile_app@ep-spring-wind-ai8vzldv-pooler.c-4.us-east-1.aws.neon.tech/manyone_v1_reconcile')
  expect(isArchiveUploadAvailable(stageUrl)).toBe(true)
  expect(isArchiveUploadAvailable('https://multi-llm-chat-assistant.vercel.app/api/account/restore/uploads')).toBe(false)
  vi.stubEnv('DATABASE_URL', 'postgresql://test@other-example.neon.tech/production')
  expect(isArchiveUploadAvailable(stageUrl)).toBe(false)
  vi.stubEnv('VERCEL_ENV', 'production')
  expect(isArchiveUploadAvailable(stageUrl)).toBe(false)
})

it('rejects oversized encrypted parts even when no length header is sent', async () => {
  const startSize = ARCHIVE_TRANSFER_CHUNK_BYTES + ARCHIVE_TRANSFER_PART_OVERHEAD_BYTES
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new Uint8Array(startSize))
      controller.enqueue(Uint8Array.of(1))
      controller.close()
    },
  })
  const request = new Request('http://localhost', {
    method: 'PUT', headers: { 'Content-Type': 'application/octet-stream' }, body,
    duplex: 'half',
  } as RequestInit & { duplex: string })
  await expect(readArchiveUploadPart(request)).rejects.toMatchObject({ status: 413, code: 'REQUEST_TOO_LARGE' })
})

it('rejects the wrong content type and accepts a bounded binary part', async () => {
  const invalid = new Request('http://localhost', { method: 'PUT', body: 'not a part' })
  await expect(readArchiveUploadPart(invalid)).rejects.toMatchObject({ status: 415 })
  const bytes = new Uint8Array(512)
  bytes[511] = 22
  const valid = new Request('http://localhost', {
    method: 'PUT', headers: { 'Content-Type': 'application/octet-stream' }, body: bytes,
  })
  await expect(readArchiveUploadPart(valid)).resolves.toEqual(bytes)
})

it('only advertises a production upload on the authorized host, main, and exact database with the flag on', () => {
  const url = 'https://multi-llm-chat-assistant.vercel.app/api/account/restore/uploads'
  vi.stubEnv('NODE_ENV', 'production')
  vi.stubEnv('VERCEL_ENV', 'production')
  vi.stubEnv('VERCEL_GIT_COMMIT_REF', 'main')
  vi.stubEnv('DATABASE_URL', 'postgresql://neondb_owner@ep-wild-morning-aizgqp89-pooler.c-4.us-east-1.aws.neon.tech/neondb')
  vi.stubEnv('ARCHIVE_RESTORE_ENABLED', '')
  expect(isArchiveUploadAvailable(url)).toBe(false)
  vi.stubEnv('ARCHIVE_RESTORE_ENABLED', 'true')
  expect(isArchiveUploadAvailable(url)).toBe(true)
  expect(isArchiveUploadAvailable('https://other.example.test/api/account/restore/uploads')).toBe(false)
  vi.stubEnv('VERCEL_GIT_COMMIT_REF', 'not-main')
  expect(isArchiveUploadAvailable(url)).toBe(false)
  vi.stubEnv('VERCEL_GIT_COMMIT_REF', 'main')
  vi.stubEnv('DATABASE_URL', 'postgresql://neondb_owner@other.example.test/neondb')
  expect(isArchiveUploadAvailable(url)).toBe(false)
})
