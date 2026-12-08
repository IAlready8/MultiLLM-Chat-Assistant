import { expect, it, vi } from 'vitest'
import { DATABASE_CONNECT_TIMEOUT_MS } from '@/lib/database-url'

const { transaction, query } = vi.hoisted(() => ({ transaction: vi.fn(), query: vi.fn() }))
vi.mock('@/lib/prisma', () => ({ default: { $transaction: transaction } }))
vi.mock('@/services/account-restore-service', () => ({ prepareAccountHistoryRestore: vi.fn() }))

import { pruneExpiredArchiveUploads } from '@/services/archive-restore-upload-service'

it('allows cold acquisition while keeping the retention transaction bounded', async () => {
  query.mockResolvedValueOnce([{ uploads: true, parts: true }]).mockResolvedValueOnce([{ count: 0 }])
  transaction.mockImplementation(async fn => fn({ $queryRaw: query }))
  await expect(pruneExpiredArchiveUploads()).resolves.toBe(0)
  expect(transaction).toHaveBeenCalledWith(expect.any(Function), {
    maxWait: DATABASE_CONNECT_TIMEOUT_MS + 2000,
    timeout: 5000,
  })
  expect(query).toHaveBeenCalledTimes(2)
})
