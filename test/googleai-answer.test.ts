// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockFetch = vi.hoisted(() => vi.fn())
vi.mock('@/lib/provider-endpoint', () => ({
  getProviderBaseUrl: () => 'https://generativelanguage.googleapis.com/v1beta',
  providerFetch: mockFetch,
}))

import { googleaiAdapter } from '@/lib/providers/googleai'
import type { ProviderRequest } from '@/lib/providers/types'

const request: ProviderRequest = { messages: [{ role: 'user', content: 'Hello' }] }
const config = { apiKey: 'not-a-real-key' }

const answer = (parts: unknown, finishReason?: string) => ({
  candidates: [{ content: { parts }, finishReason }],
})
const collect = async (chunks: AsyncIterable<string>) => {
  let text = ''
  for await (const chunk of chunks) text += chunk
  return text
}
const sse = (...frames: object[]) => new Response(
  frames.map((frame) => `data: ${JSON.stringify(frame)}\n\n`).join(''),
)

describe('Gemini answer text', () => {
  beforeEach(() => { mockFetch.mockReset() })

  it('returns every final-answer text part in order without thinking or other parts', async () => {
    mockFetch.mockResolvedValueOnce(Response.json({
      ...answer([
        { thought: true, text: 'thinking summary' },
        { text: 'Hello, ' },
        { inlineData: { mimeType: 'image/png', data: 'AA==' } },
        { thoughtSignature: 'opaque', text: 'world!' },
      ], 'STOP'),
      usageMetadata: { promptTokenCount: 7, candidatesTokenCount: 3, totalTokenCount: 10 },
    }))

    await expect(googleaiAdapter.chat(request, config)).resolves.toEqual({
      content: 'Hello, world!',
      finish_reason: 'STOP',
      usage: { prompt_tokens: 7, completion_tokens: 3, total_tokens: 10 },
    })
    expect(mockFetch.mock.calls[0]?.[1]).toContain('/models/gemini-3.5-flash-lite:generateContent')
  })

  it('streams only answer text and still reports final usage', async () => {
    const onUsage = vi.fn()
    mockFetch.mockResolvedValueOnce(sse(
      answer([{ thought: true, text: 'thinking summary' }, { text: 'Hello, ' }]),
      answer([{ text: 'world!' }, { thoughtSignature: 'opaque' }], 'STOP'),
      { usageMetadata: { promptTokenCount: 7, totalTokenCount: 10 } },
    ))

    await expect(collect(googleaiAdapter.stream({ ...request, onUsage }, config))).resolves.toBe('Hello, world!')
    expect(mockFetch.mock.calls[0]?.[1]).toContain('/models/gemini-3.5-flash-lite:streamGenerateContent')
    expect(onUsage).toHaveBeenCalledExactlyOnceWith({
      prompt_tokens: 7, completion_tokens: 3, total_tokens: 10,
    })
  })

  it('does not rewrite explicit model IDs', async () => {
    mockFetch.mockResolvedValueOnce(Response.json(answer([{ text: 'ok' }], 'STOP')))
    await googleaiAdapter.chat({ ...request, model: 'gemini-3.8-flash' }, config)
    expect(mockFetch.mock.calls[0]?.[1]).toContain('/models/gemini-3.8-flash:generateContent')
  })

  it('does not turn a thought-only result into a visible answer', async () => {
    const thought = answer([{ thought: true, text: 'thinking summary' }], 'STOP')
    mockFetch.mockResolvedValueOnce(Response.json(thought)).mockResolvedValueOnce(sse(thought))

    await expect(googleaiAdapter.chat(request, config)).resolves.toMatchObject({ content: '' })
    await expect(collect(googleaiAdapter.stream(request, config))).resolves.toBe('')
  })

  it('reports invalid text rather than converting it to a visible string', async () => {
    const malformed = answer([{ text: { message: 'not a string' } }], 'STOP')
    mockFetch.mockResolvedValueOnce(Response.json(malformed)).mockResolvedValueOnce(sse(malformed))

    await expect(googleaiAdapter.chat(request, config)).rejects.toBeInstanceOf(SyntaxError)
    await expect(collect(googleaiAdapter.stream(request, config))).rejects.toBeInstanceOf(SyntaxError)
  })
})
