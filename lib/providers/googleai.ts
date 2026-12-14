import { getDefaultModel } from '@/lib/model-catalog'
import { providerSignal } from './util'
/**
 * Google AI (Gemini) provider adapter.
 *
 * Google AI uses a different request/response shape and SSE format than
 * OpenAI-compatible providers. API keys are sent in x-goog-api-key headers.
 */

import type {
  ProviderAdapter,
  ProviderAdapterConfig,
  ProviderRequest,
  ChatCompletion,
  ProviderMessage,
} from './types'
import { throwUpstreamError, requireBody, parseSSEStream } from './util'
import { getProviderBaseUrl, providerFetch } from '@/lib/provider-endpoint'

const DEFAULT_MODEL = getDefaultModel('googleai')
const TIMEOUT_MS = 60_000

function buildGeminiPayload(messages: ProviderMessage[], request: ProviderRequest) {
  const systemInstruction = messages.filter(m => m.role === 'system').map(m => m.content).join('\n\n')
  const contents = messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }))

  return {
    contents,
    systemInstruction: systemInstruction
      ? { parts: [{ text: systemInstruction }] }
      : undefined,
    generationConfig: {
      temperature: request.temperature ?? 0.7,
      maxOutputTokens: request.max_tokens ?? 4096,
    },
  }
}

// Both Gemini response modes return an ordered list of parts. Thought
// summaries and non-text parts are not part of the user-visible answer.
function readGeminiAnswer(parts: unknown): string {
  if (parts === undefined) return ''
  if (!Array.isArray(parts)) throw new SyntaxError('Malformed Gemini content parts')

  return parts.map((part: unknown) => {
    if (!part || typeof part !== 'object' || Array.isArray(part)) {
      throw new SyntaxError('Malformed Gemini content part')
    }
    const { text, thought } = part as { text?: unknown; thought?: unknown }
    if (thought === true || text === undefined) return ''
    if (typeof text !== 'string') throw new SyntaxError('Malformed Gemini text part')
    return text
  }).join('')
}

export const googleaiAdapter: ProviderAdapter = {
  id: 'googleai',

  async testConnection(config: ProviderAdapterConfig): Promise<void> {
    const baseUrl = getProviderBaseUrl('googleai', config.baseUrl)
    const response = await providerFetch('googleai', `${baseUrl}/models`, {
      method: 'GET',
      headers: {
        ...config.extraHeaders,
        'x-goog-api-key': config.apiKey,
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })

    if (!response.ok) {
      await throwUpstreamError('googleai', response, false)
    }
  },

  async chat(
    request: ProviderRequest,
    config: ProviderAdapterConfig,
  ): Promise<ChatCompletion> {
    const model = request.model || DEFAULT_MODEL
    const payload = buildGeminiPayload(request.messages, request)
    const baseUrl = getProviderBaseUrl('googleai', config.baseUrl)

    const response = await providerFetch(
      'googleai',
      `${baseUrl}/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...config.extraHeaders, 'x-goog-api-key': config.apiKey },
        body: JSON.stringify(payload),
        signal: providerSignal(request.signal, TIMEOUT_MS),
      },
    )

    if (!response.ok) await throwUpstreamError('googleai', response, false)

    const data = await response.json()
    return {
      content: readGeminiAnswer(data.candidates?.[0]?.content?.parts),
      finish_reason: data.candidates?.[0]?.finishReason || 'stop',
      usage: {
        prompt_tokens: data.usageMetadata?.promptTokenCount ?? 0,
        completion_tokens: data.usageMetadata?.candidatesTokenCount ?? 0,
        total_tokens: data.usageMetadata?.totalTokenCount ?? 0,
      },
    }
  },

  async *stream(
    request: ProviderRequest,
    config: ProviderAdapterConfig,
  ): AsyncGenerator<string, void, undefined> {
    const model = request.model || DEFAULT_MODEL
    const payload = buildGeminiPayload(request.messages, request)
    const baseUrl = getProviderBaseUrl('googleai', config.baseUrl)

    // BUG FIX: Added AbortSignal.timeout that was previously missing for
    // Google AI streaming, which could hang indefinitely on network issues.
    const response = await providerFetch(
      'googleai',
      `${baseUrl}/models/${model}:streamGenerateContent?alt=sse`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...config.extraHeaders, 'x-goog-api-key': config.apiKey },
        body: JSON.stringify(payload),
        signal: providerSignal(request.signal, TIMEOUT_MS),
      },
    )

    if (!response.ok) await throwUpstreamError('googleai', response, true)
    const body = requireBody('googleai', response)

    yield* parseSSEStream(
      body,
      (parsed) => {
        const usage = parsed.usageMetadata
        if (typeof usage?.promptTokenCount === 'number' && typeof usage?.totalTokenCount === 'number') {
          request.onUsage?.({ prompt_tokens: usage.promptTokenCount, completion_tokens: usage.totalTokenCount - usage.promptTokenCount, total_tokens: usage.totalTokenCount })
        }
        return readGeminiAnswer(parsed.candidates?.[0]?.content?.parts)
      },
    )
  },
}
