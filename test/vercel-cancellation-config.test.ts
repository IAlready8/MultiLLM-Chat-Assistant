import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('Vercel streaming cancellation config', () => {
  it('enables request cancellation for the chat stream routes', () => {
    const config = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
      functions?: Record<string, { supportsCancellation?: boolean }>
    }
    expect(config.functions?.['app/api/llm/stream/route.ts']?.supportsCancellation).toBe(true)
    expect(config.functions?.['app/api/llm/chat/route.ts']?.supportsCancellation).toBe(true)
  })
})
