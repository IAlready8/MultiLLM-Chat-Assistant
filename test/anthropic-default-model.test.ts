// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'

import { anthropicAdapter } from '@/lib/providers/anthropic'
import type { ProviderRequest } from '@/lib/providers/types'

const request: ProviderRequest = { messages: [{ role: 'user', content: 'Hello' }] }
const config = { apiKey: 'not-a-real-key' }

afterEach(() => vi.unstubAllGlobals())

describe('Claude default model', () => {
  it.each([false, true])('uses the active model when omitted (stream=%s)', async (stream) => {
    const fetchMock = vi.fn().mockResolvedValue(
      stream
        ? new Response('data: {"type":"content_block_delta","delta":{"text":"Hello"}}\n\ndata: {"type":"message_stop"}\n\n')
        : Response.json({ content: [{ type: 'text', text: 'Hello' }], stop_reason: 'end_turn' }),
    )
    vi.stubGlobal('fetch', fetchMock)

    if (stream) {
      const parts = []
      for await (const part of anthropicAdapter.stream(request, config)) parts.push(part)
      expect(parts.join('')).toBe('Hello')
    } else {
      await expect(anthropicAdapter.chat(request, config)).resolves.toMatchObject({ content: 'Hello' })
    }

    expect(JSON.parse(fetchMock.mock.calls[0]?.[1]?.body)).toMatchObject({
      model: 'claude-haiku-4-5-20251001',
    })
  })

  it('does not rewrite an explicitly selected model', async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ content: [] }))
    vi.stubGlobal('fetch', fetchMock)
    await anthropicAdapter.chat({ ...request, model: 'claude-sonnet-5' }, config)
    expect(JSON.parse(fetchMock.mock.calls[0]?.[1]?.body)).toMatchObject({ model: 'claude-sonnet-5' })
  })
})
