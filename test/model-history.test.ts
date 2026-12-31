import { describe, expect, it } from 'vitest'
import { buildModelHistory, STOPPED_REPLY_NOTE } from '@/lib/model-history'

const rolesAlternate = (history: { role: string }[]) =>
  history.every((message, index) => index === 0 || message.role !== 'user' || history[index - 1].role !== 'user')
import { orderConversationMessages } from '@/services/generation-service'
import type { Message } from '@/types/prisma'

describe('model attribution and ordering', () => {
  const instance = { id: 'model-a', provider: 'openai', model: 'test-model' }
  it('keeps only this model’s latest completed answer per turn', () => {
    const messages = [
      { role: 'user' as const, content: 'prompt' },
      { role: 'assistant' as const, content: 'old', provider: 'openai', model: 'test-model', instanceId: 'model-a', turnId: 'turn' },
      { role: 'assistant' as const, content: 'other model', provider: 'anthropic', model: 'test-model' },
      { role: 'assistant' as const, content: 'partial', provider: 'openai', model: 'test-model', generationStatus: 'failed' },
      { role: 'assistant' as const, content: 'revised', provider: 'openai', model: 'test-model', instanceId: 'model-a', turnId: 'turn' },
      { role: 'user' as const, content: 'follow up' },
    ]
    expect(buildModelHistory(messages, instance).map(message => message.content)).toEqual(['prompt', 'revised', 'follow up'])
  })
  it('restores model-specific history when instance IDs change after reload', () => {
    expect(buildModelHistory([{ role: 'assistant', content: 'saved', provider: 'openai', model: 'test-model', instanceId: 'previous' }], instance)).toEqual([{ role: 'assistant', content: 'saved' }])
  })
  it('places a regenerated older answer with its original user turn before subsequent context', () => {
    const assistant = { role: 'assistant' as const, provider: 'openai', model: 'test-model', instanceId: 'model-a' }
    const history = buildModelHistory([
      { id: 'turn-1', role: 'user', content: 'First question' },
      { ...assistant, turnId: 'turn-1', content: 'Original answer' },
      { id: 'turn-2', role: 'user', content: 'Second question' },
      { ...assistant, turnId: 'turn-2', content: 'Second answer' },
      { ...assistant, turnId: 'turn-1', content: 'Regenerated first answer' },
      { id: 'turn-3', role: 'user', content: 'Follow up' },
    ], instance)
    expect(history.map(message => message.content)).toEqual(['First question', 'Regenerated first answer', 'Second question', 'Second answer', 'Follow up'])
  })

  it('retains history from before reload while excluding another instance on an owned failed turn', () => {
    const assistant = { role: 'assistant' as const, provider: 'openai', model: 'test-model' }
    const history = buildModelHistory([
      { id: 'turn-1', role: 'user', content: 'Before reload' },
      { ...assistant, turnId: 'turn-1', instanceId: 'old-instance', content: 'Historical answer' },
      { id: 'turn-2', role: 'user', content: 'After reload' },
      { ...assistant, turnId: 'turn-2', instanceId: 'model-a', content: 'Current answer' },
      { id: 'turn-3', role: 'user', content: 'Next question' },
      { ...assistant, turnId: 'turn-3', instanceId: 'model-a', content: 'Incomplete', generationStatus: 'failed' },
      { ...assistant, turnId: 'turn-3', instanceId: 'different-instance', content: 'Other instance answer' },
    ], instance)
    expect(history.map(message => message.content)).toEqual(['Before reload', 'Historical answer', 'After reload', 'Current answer', 'Next question'])
  })

  it('pairs prior turns with another model’s answers when a provider joins later', () => {
    const joining = { id: 'claude-1', provider: 'anthropic', model: 'claude-haiku-4-5-20251001' }
    const history = buildModelHistory([
      { id: 'turn-1', role: 'user', content: 'Say hello in one short sentence.' },
      { role: 'assistant', content: 'Hello there!', provider: 'openai', model: 'gpt-4o-mini', instanceId: 'openai-1', turnId: 'turn-1' },
      { id: 'turn-2', role: 'user', content: 'Write a 1,000-word story about a lighthouse keeper.' },
      { role: 'assistant', content: 'The lamp was already lit.', provider: 'openai', model: 'gpt-4o-mini', instanceId: 'openai-1', turnId: 'turn-2' },
      { id: 'turn-3', role: 'user', content: 'Compare solar and wind power in 3 short bullet points.' },
    ], joining)
    expect(history.map(message => message.content)).toEqual([
      'Say hello in one short sentence.',
      'Hello there!',
      'Write a 1,000-word story about a lighthouse keeper.',
      'The lamp was already lit.',
      'Compare solar and wind power in 3 short bullet points.',
    ])
    expect(history.filter(message => message.role === 'user').map(message => message.content)).toEqual([
      'Say hello in one short sentence.',
      'Write a 1,000-word story about a lighthouse keeper.',
      'Compare solar and wind power in 3 short bullet points.',
    ])
    expect(history.at(-1)).toEqual({ role: 'user', content: 'Compare solar and wind power in 3 short bullet points.' })
    expect(rolesAlternate(history)).toBe(true)
  })

  it('pairs a joining provider with a canceled partial reply instead of leaving the prior prompt unanswered', () => {
    const joining = { id: 'claude-1', provider: 'anthropic', model: 'claude-haiku-4-5-20251001' }
    const history = buildModelHistory([
      { id: 'turn-1', role: 'user', content: 'Name one planet in one word.' },
      { role: 'assistant', content: 'Mars.', provider: 'openai', model: 'gpt-4o-mini', instanceId: 'openai-1', turnId: 'turn-1', generationStatus: 'complete' },
      { id: 'turn-2', role: 'user', content: 'Write a 1,000-word story about a lighthouse keeper.' },
      { role: 'assistant', content: 'The lamp was already lit when', provider: 'openai', model: 'gpt-4o-mini', instanceId: 'openai-1', turnId: 'turn-2', generationStatus: 'canceled' },
      { id: 'turn-3', role: 'user', content: 'Compare solar and wind power in 3 short bullet points.' },
    ], joining)
    expect(history).toEqual([
      { role: 'user', content: 'Name one planet in one word.' },
      { role: 'assistant', content: 'Mars.' },
      { role: 'user', content: 'Write a 1,000-word story about a lighthouse keeper.' },
      { role: 'assistant', content: `The lamp was already lit when\n\n${STOPPED_REPLY_NOTE}` },
      { role: 'user', content: 'Compare solar and wind power in 3 short bullet points.' },
    ])
    expect(rolesAlternate(history)).toBe(true)
  })

  it('drops a prior turn whose only reply errored or is empty', () => {
    const joining = { id: 'claude-1', provider: 'anthropic', model: 'claude-haiku-4-5-20251001' }
    const history = buildModelHistory([
      { id: 'turn-1', role: 'user', content: 'Name one planet in one word.' },
      { role: 'assistant', content: 'Mars.', provider: 'openai', model: 'gpt-4o-mini', instanceId: 'openai-1', turnId: 'turn-1', generationStatus: 'complete' },
      { id: 'turn-2', role: 'user', content: 'Write a 1,000-word story about a lighthouse keeper.' },
      { role: 'assistant', content: '', provider: 'openai', model: 'gpt-4o-mini', instanceId: 'openai-1', turnId: 'turn-2', generationStatus: 'failed' },
      { id: 'turn-3', role: 'user', content: 'Compare solar and wind power in 3 short bullet points.' },
    ], joining)
    expect(history.map(message => message.content)).toEqual([
      'Name one planet in one word.',
      'Mars.',
      'Compare solar and wind power in 3 short bullet points.',
    ])
    expect(rolesAlternate(history)).toBe(true)
  })

  it('pairs canceled partials and drops empty failed turns in a mixed history', () => {
    const joining = { id: 'claude-1', provider: 'anthropic', model: 'claude-haiku-4-5-20251001' }
    const history = buildModelHistory([
      { id: 'turn-1', role: 'user', content: 'Name one planet in one word.' },
      { role: 'assistant', content: 'Mars.', provider: 'openai', model: 'gpt-4o-mini', instanceId: 'openai-1', turnId: 'turn-1', generationStatus: 'complete' },
      { id: 'turn-2', role: 'user', content: 'Write a 1,000-word story about a lighthouse keeper.' },
      { role: 'assistant', content: 'The lamp was already lit when', provider: 'openai', model: 'gpt-4o-mini', instanceId: 'openai-1', turnId: 'turn-2', generationStatus: 'canceled' },
      { id: 'turn-3', role: 'user', content: 'Summarize the story in one sentence.' },
      { role: 'assistant', content: '   ', provider: 'openai', model: 'gpt-4o-mini', instanceId: 'openai-1', turnId: 'turn-3', generationStatus: 'failed' },
      { id: 'turn-4', role: 'user', content: 'Compare solar and wind power in 3 short bullet points.' },
    ], joining)
    expect(history.map(message => [message.role, message.content])).toEqual([
      ['user', 'Name one planet in one word.'],
      ['assistant', 'Mars.'],
      ['user', 'Write a 1,000-word story about a lighthouse keeper.'],
      ['assistant', `The lamp was already lit when\n\n${STOPPED_REPLY_NOTE}`],
      ['user', 'Compare solar and wind power in 3 short bullet points.'],
    ])
    expect(rolesAlternate(history)).toBe(true)
  })

  it('drops a prior user turn that never received a reply', () => {
    const history = buildModelHistory([
      { id: 'turn-1', role: 'user', content: 'History turn 1' },
      { id: 'turn-2', role: 'user', content: 'History turn 2' },
      { role: 'assistant', content: 'answer:qa-fast', provider: 'openai', model: 'gpt-4o-mini', instanceId: 'openai-1', turnId: 'turn-2', generationStatus: 'complete' },
      { id: 'turn-3', role: 'user', content: 'History turn 3' },
    ], { id: 'openai-1', provider: 'openai', model: 'gpt-4o-mini' })
    expect(history.map(message => message.content)).toEqual(['History turn 2', 'answer:qa-fast', 'History turn 3'])
    expect(rolesAlternate(history)).toBe(true)
  })

  it('does not send consecutive user messages to the original provider after a canceled turn', () => {
    const history = buildModelHistory([
      { id: 'turn-1', role: 'user', content: 'Name one planet in one word.' },
      { role: 'assistant', content: 'Mars.', provider: 'openai', model: 'gpt-4o-mini', instanceId: 'openai-1', turnId: 'turn-1', generationStatus: 'complete' },
      { id: 'turn-2', role: 'user', content: 'Write a 1,000-word story about a lighthouse keeper.' },
      { role: 'assistant', content: 'The lamp was already lit when', provider: 'openai', model: 'gpt-4o-mini', instanceId: 'openai-1', turnId: 'turn-2', generationStatus: 'canceled' },
      { id: 'turn-3', role: 'user', content: 'Compare solar and wind power in 3 short bullet points.' },
    ], { id: 'openai-1', provider: 'openai', model: 'gpt-4o-mini' })
    expect(history.at(-1)).toEqual({ role: 'user', content: 'Compare solar and wind power in 3 short bullet points.' })
    expect(history.some(message => message.content.includes('The lamp was already lit when'))).toBe(true)
    expect(rolesAlternate(history)).toBe(true)
  })

  it('orders durable responses by the user turn and selected model position', () => {
    const base = { conversationId: 'conversation', createdAt: new Date() }
    const messages: Message[] = [
      { ...base, id: 'user', clientId: 'turn', role: 'user', content: 'prompt' },
      { ...base, id: 'b', role: 'assistant', content: 'fast', turnId: 'turn', position: 1 },
      { ...base, id: 'user-2', role: 'user', content: 'next' },
      { ...base, id: 'a', role: 'assistant', content: 'slow', turnId: 'turn', position: 0 },
    ]
    expect(orderConversationMessages(messages).map(message => message.id)).toEqual(['user', 'a', 'b', 'user-2'])
  })
})
