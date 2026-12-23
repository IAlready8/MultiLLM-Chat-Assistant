import { describe, expect, it } from 'vitest'

import { defaultProviderModels } from '@/lib/config-schemas'
import {
  getDefaultModel,
  getModelsForProvider,
  isKnownModel,
} from '@/lib/model-catalog'
import { getContextWindowLimit } from '@/lib/token-counter'

describe('recent provider model catalog', () => {
  it('exposes the GPT-5.6 family without replacing the OpenAI default', () => {
    expect(getModelsForProvider('openai').map((model) => model.id)).toEqual(
      expect.arrayContaining([
        'gpt-5.6-sol',
        'gpt-5.6-terra',
        'gpt-5.6-luna',
      ]),
    )
    expect(defaultProviderModels.openai).toEqual(
      expect.arrayContaining([
        'gpt-5.6-sol',
        'gpt-5.6-terra',
        'gpt-5.6-luna',
      ]),
    )
    expect(getDefaultModel('openai')).toBe('gpt-4o')
  })

  it('defaults Claude to an active low-cost model and retains current options', () => {
    expect(getModelsForProvider('anthropic').map((model) => model.id)).toEqual(
      expect.arrayContaining([
        'claude-fable-5',
        'claude-opus-5',
        'claude-sonnet-5',
        'claude-haiku-4-5-20251001',
      ]),
    )
    expect(defaultProviderModels.anthropic).toEqual(
      expect.arrayContaining([
        'claude-fable-5',
        'claude-opus-5',
        'claude-sonnet-5',
        'claude-haiku-4-5-20251001',
      ]),
    )
    expect(getDefaultModel('anthropic')).toBe('claude-haiku-4-5-20251001')
  })

  it.each([
    ['anthropic', 'claude-haiku-4-5-20251001', 'claude-3-5-sonnet-20241022'],
    ['googleai', 'gemini-3.5-flash-lite', 'gemini-1.5-pro'],
  ])('sets a single active %s default while retaining historical IDs', (provider, active, historical) => {
    expect(getModelsForProvider(provider).filter((model) => model.isDefault).map((model) => model.id))
      .toEqual([active])
    expect(getDefaultModel(provider)).toBe(active)
    expect(isKnownModel(provider, historical)).toBe(true)
    expect(getModelsForProvider(provider).find((model) => model.id === historical)?.isDeprecated).toBe(true)
  })

  it('uses the providers published context windows for new models', () => {
    expect(getContextWindowLimit('googleai', 'gemini-3.5-flash-lite')).toBe(1_048_576)
    expect(getContextWindowLimit('openai', 'gpt-5.6-sol')).toBe(1_050_000)
    expect(getContextWindowLimit('openai', 'gpt-5.6-terra')).toBe(1_050_000)
    expect(getContextWindowLimit('openai', 'gpt-5.6-luna')).toBe(1_050_000)
    expect(getContextWindowLimit('anthropic', 'claude-fable-5')).toBe(1_000_000)
    expect(getContextWindowLimit('anthropic', 'claude-opus-5')).toBe(1_000_000)
    expect(getContextWindowLimit('anthropic', 'claude-sonnet-5')).toBe(1_000_000)
    expect(
      getContextWindowLimit('anthropic', 'claude-haiku-4-5-20251001'),
    ).toBe(200_000)
  })

  it('retains the historical DeepSeek model metadata as unavailable', () => {
    expect(getModelsForProvider('deepseek').map((model) => model.id)).toEqual([
      'deepseek-ai/DeepSeek-V4-Flash-0731',
    ])
    expect(defaultProviderModels.deepseek).toEqual([
      'deepseek-ai/DeepSeek-V4-Flash-0731',
    ])
    expect(getModelsForProvider('deepseek')[0]?.displayName).toBe(
      'DeepSeek V4 Flash 0731 (Unavailable)',
    )
    expect(getDefaultModel('deepseek')).toBe(
      'deepseek-ai/DeepSeek-V4-Flash-0731',
    )
    expect(
      getContextWindowLimit(
        'deepseek',
        'deepseek-ai/DeepSeek-V4-Flash-0731',
      ),
    ).toBe(
      393_216,
    )
  })
})
