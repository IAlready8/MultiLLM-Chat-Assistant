import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NextResponse } from 'next/server'

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  configs: vi.fn(),
  comparisons: vi.fn(),
}))

vi.mock('@/lib/api-auth', () => ({ getAuthenticatedUser: mocks.auth }))
vi.mock('@/lib/api-key-service', () => ({ getUserProviderConfigs: mocks.configs }))
vi.mock('@/services/conversation-service.db', () => ({
  ConversationService: { getSavedBriefComparisonCountByUserId: mocks.comparisons },
}))

import { GET } from '@/app/api/activation-state/route'

describe('/api/activation-state', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    mocks.auth.mockResolvedValue({ user: { id: 'user-1' } })
    mocks.configs.mockResolvedValue([])
    mocks.comparisons.mockResolvedValue(0)
  })

  it('preserves auth errors without reading any workspace', async () => {
    mocks.auth.mockResolvedValue(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }))
    expect((await GET()).status).toBe(401)
    expect(mocks.configs).not.toHaveBeenCalled()
    expect(mocks.comparisons).not.toHaveBeenCalled()
  })

  it('returns only usable unique providers and complete comparison counts for this user', async () => {
    mocks.configs.mockResolvedValue([
      { provider: 'openai' }, { provider: 'openai' }, { provider: 'anthropic' },
      { provider: 'deepseek' },
    ])
    mocks.comparisons.mockResolvedValue(1)

    const response = await GET()
    expect(response.status).toBe(200)
    expect(response.headers.get('Cache-Control')).toBe('no-store')
    await expect(response.json()).resolves.toEqual({ configuredProviders: 2, savedComparisons: 1 })
    expect(mocks.configs).toHaveBeenCalledWith('user-1')
    expect(mocks.comparisons).toHaveBeenCalledWith('user-1')
  })

  it('reports an error if workspace state could not be read', async () => {
    mocks.comparisons.mockRejectedValue(new Error('db unavailable'))
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      expect((await GET()).status).toBe(500)
    } finally {
      log.mockRestore()
    }
  })
})
