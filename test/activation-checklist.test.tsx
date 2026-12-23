import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@/test/test-utils'
import { ActivationChecklist } from '@/components/activation-checklist'

const fetchMock = vi.fn()

describe('ActivationChecklist', () => {
  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('does not offer an action before progress is known', () => {
    fetchMock.mockReturnValue(new Promise(() => {}))
    render(<ActivationChecklist />)
    expect(screen.getByRole('status')).toHaveTextContent('Checking your setup')
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it.each([
    [0, 0, 'Connect providers', '/settings'],
    [1, 0, 'Connect providers', '/settings'],
    [2, 0, 'Open Multi-Chat', '/multi-chat'],
    [2, 1, 'Open saved comparisons', '/comparison'],
    [0, 1, 'Open saved comparisons', '/comparison'],
  ])('offers one action for %i providers and %i saved comparisons', async (configuredProviders, savedComparisons, action, href) => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ configuredProviders, savedComparisons }),
    })
    render(<ActivationChecklist />)
    expect(await screen.findByRole('link', { name: action })).toHaveAttribute('href', href)
    expect(screen.getAllByRole('link')).toHaveLength(1)
  })

  it.each([false, true])('shows recovery rather than a false zero state (HTTP ok=%s)', async ok => {
    fetchMock.mockResolvedValue({ ok, json: async () => ({ configuredProviders: 2 }) })
    render(<ActivationChecklist />)
    expect(await screen.findByRole('link', { name: 'Open Settings' })).toHaveAttribute('href', '/settings')
    expect(screen.queryByRole('link', { name: 'Connect providers' })).not.toBeInTheDocument()
  })
})
