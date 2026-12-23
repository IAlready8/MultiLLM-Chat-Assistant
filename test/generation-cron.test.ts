import { afterEach, describe, expect, it, vi } from 'vitest'
vi.mock('@/services/account-deletion-service', () => ({ recoverAccountDeletions: async () => ({ recovered: 0, more: false }) }))
const reconcile = vi.hoisted(() => vi.fn())
const prune = vi.hoisted(() => vi.fn())
const logs = vi.hoisted(() => ({ info: vi.fn(), error: vi.fn() }))
vi.mock('@/lib/logger', () => ({ logger: logs }))
vi.mock('@/services/archive-restore-upload-service', () => ({ pruneExpiredArchiveUploads: prune }))
vi.mock('@/services/generation-service', () => ({ reconcileExpiredGenerations: reconcile }))
import { GET } from '@/app/api/cron/generations/route'
afterEach(() => { vi.unstubAllEnvs(); vi.resetAllMocks() })
describe('recovery scheduler authorization', () => {
  it('fails closed without configuration and rejects untrusted callers', async () => {
    vi.stubEnv('CRON_SECRET', '')
    expect((await GET(new Request('http://localhost'))).status).toBe(503)
    vi.stubEnv('CRON_SECRET', 'synthetic-cron-secret-for-test')
    expect((await GET(new Request('http://localhost', { headers: { authorization: 'Bearer wrong' } }))).status).toBe(401)
    expect(reconcile).not.toHaveBeenCalled()
    expect(prune).not.toHaveBeenCalled()
  })
  it('recovers bounded batches under authenticated invocation', async () => {
    vi.stubEnv('CRON_SECRET', 'synthetic-cron-secret-for-test')
    prune.mockResolvedValue(null)
    reconcile.mockResolvedValue({ recovered: 2, batchFull: false })
    const response = await GET(new Request('http://localhost', { headers: { authorization: 'Bearer synthetic-cron-secret-for-test' } }))
    expect(await response.json()).toEqual({ recovered: 2, more: false, deletion: { recovered: 0, more: false } })
  })
})

it('prunes only on authorized maintenance and logs an aggregate', async () => {
  vi.stubEnv('CRON_SECRET', 'synthetic-cron-secret-for-test')
  prune.mockResolvedValue(2)
  reconcile.mockResolvedValue({ recovered: 0, batchFull: false })
  const response = await GET(new Request('http://localhost', { headers: { authorization: 'Bearer synthetic-cron-secret-for-test' } }))
  expect(response.status).toBe(200)
  expect(await response.json()).toMatchObject({ archiveUploadsPurged: 2 })
  expect(logs.info).toHaveBeenCalledWith('archive_upload_retention_completed', { route: '/api/cron/generations', purged: 2 })
})

it('still runs generation recovery when archive pruning fails, but reports failure', async () => {
  vi.stubEnv('CRON_SECRET', 'synthetic-cron-secret-for-test')
  prune.mockRejectedValue(Object.assign(new Error('sensitive detail omitted'), { code: 'P2028' }))
  reconcile.mockResolvedValue({ recovered: 2, batchFull: false })
  const response = await GET(new Request('http://localhost', { headers: { authorization: 'Bearer synthetic-cron-secret-for-test' } }))
  expect(response.status).toBe(503)
  expect(await response.json()).toMatchObject({ recovered: 2, archiveCleanupFailed: true })
  expect(logs.error).toHaveBeenCalledWith('archive_upload_retention_failed', { route: '/api/cron/generations', code: 'P2028' })
})


it('never passes unstructured archive error details through as a code', async () => {
  vi.stubEnv('CRON_SECRET', 'synthetic-cron-secret-for-test')
  prune.mockRejectedValue(Object.assign(new Error('do not log'), { code: 'do not log this either' }))
  reconcile.mockResolvedValue({ recovered: 0, batchFull: false })
  const request = new Request('http://localhost', { headers: { authorization: 'Bearer synthetic-cron-secret-for-test' } })
  expect((await GET(request)).status).toBe(503)
  expect(logs.error).toHaveBeenCalledWith('archive_upload_retention_failed', { route: '/api/cron/generations', code: 'unknown' })
})
