import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor } from '@/test/test-utils'
import userEvent from '@testing-library/user-event'
const mocks = vi.hoisted(() => ({ page: vi.fn(), messages: vi.fn() }))
vi.mock('@/lib/api-client', () => ({ apiClient: { getConversationPage: mocks.page, getConversationMessages: mocks.messages } }))
import ComparisonPage from '@/app/comparison/page'

type SampleMessage = {
  role: string
  content: string
  provider?: string
  model?: string
  generationStatus?: string
}
const sample = (content: string): { messages: SampleMessage[] } => ({ messages: [
  { role: 'user', content: `${content} prompt` },
  { role: 'assistant', content, provider: 'openai', model: 'gpt-4o' },
] })

beforeEach(() => {
  vi.resetAllMocks()
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ providerData: [], modelComparisonData: [], meta: { source: 'empty' } }) }))
  mocks.page.mockResolvedValue({ items: [{ id: 'first', title: 'First chat' }, { id: 'second', title: 'Second chat' }], nextCursor: null })
})

async function openComparison() {
  const user = userEvent.setup()
  render(<ComparisonPage />)
  expect(await screen.findByRole('tab', { name: 'Response Comparison' })).toHaveAttribute('aria-selected', 'true')
  return user
}

describe('saved response comparison', () => {
  it('loads one complete latest turn and keeps the most recent response for each model', async () => {
    const data = sample('Older answer')
    data.messages.push({ role: 'assistant', content: 'Regenerated answer', provider: 'openai', model: 'gpt-4o' })
    data.messages.push({ role: 'assistant', content: 'Interrupted retry', provider: 'openai', model: 'gpt-4o', generationStatus: 'interrupted' })
    mocks.messages.mockResolvedValue(data)
    await openComparison()
    expect(await screen.findByText('Regenerated answer')).toBeVisible()
    expect(screen.queryByText('Older answer')).not.toBeInTheDocument()
    expect(screen.queryByText('Interrupted retry')).not.toBeInTheDocument()
    expect(mocks.messages).toHaveBeenCalledWith('first', undefined, 1)
  })

  it.each(['success', 'failure'])('ignores a stale %s after switching conversations', async outcome => {
    let resolveFirst!: (value: ReturnType<typeof sample>) => void
    let rejectFirst!: (reason: Error) => void
    mocks.messages.mockImplementation((id: string) => id === 'first'
      ? new Promise((resolve, reject) => { resolveFirst = resolve; rejectFirst = reject })
      : Promise.resolve(sample('Current answer')))
    const user = await openComparison()
    await user.selectOptions(screen.getByLabelText('Conversation to compare'), 'second')
    expect(await screen.findByText('Current answer')).toBeVisible()
    await act(async () => {
      if (outcome === 'success') resolveFirst(sample('Stale answer'))
      else rejectFirst(new Error('Stale failure'))
    })
    expect(screen.getByText('Current answer')).toBeVisible()
    expect(screen.queryByText('Stale answer')).not.toBeInTheDocument()
    expect(screen.queryByText('Stale failure')).not.toBeInTheDocument()
    expect(screen.queryByText('Loading responses...')).not.toBeInTheDocument()
  })

  it('shows recorded success rate on model metrics instead of a synthesized accuracy score', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        providerData: [
          { provider: 'OpenAI', requests: 4, tokens: 800, errors: 1, avgResponseTime: 200 },
        ],
        modelComparisonData: [
          {
            provider: 'gpt-4o-mini',
            requests: 4,
            tokens: 800,
            errors: 1,
            avgResponseTime: 200,
            successRate: 75,
          },
        ],
        meta: { source: 'live' },
      }),
    }))
    mocks.messages.mockResolvedValue(sample('Answer'))
    const user = await openComparison()
    await user.click(screen.getByRole('tab', { name: 'Model Metrics' }))
    expect(await screen.findByRole('heading', { name: 'gpt-4o-mini' })).toBeVisible()
    expect(screen.getAllByText('Success rate').length).toBeGreaterThan(0)
    expect(screen.getAllByText('75%').length).toBeGreaterThan(0)
    expect(screen.queryByText('Accuracy')).not.toBeInTheDocument()
    expect(screen.getAllByText('$0.000375').length).toBeGreaterThan(0)
    expect(screen.queryByText('$0.0334')).not.toBeInTheDocument()
  })

  it('retries a failed selected conversation without reloading the page', async () => {
    mocks.messages.mockRejectedValueOnce(new Error('History unavailable')).mockResolvedValue(sample('Recovered answer'))
    const user = await openComparison()
    expect(await screen.findByText('History unavailable')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Retry responses' }))
    expect(await screen.findByText('Recovered answer')).toBeVisible()
    await waitFor(() => expect(screen.queryByText('History unavailable')).not.toBeInTheDocument())
  })
})
