import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import WorkspacePage from '@/app/workspace/page'

vi.mock('@/components/activation-checklist', () => ({
  ActivationChecklist: () => <div>Next step panel</div>,
}))

describe('workspace home', () => {
  it('links to every live workspace destination', () => {
    render(<WorkspacePage />)

    expect(
      screen.getByRole('heading', { name: 'One brief. Every angle.' })
    ).toBeTruthy()

    const expected = [
      ['Multi-Chat', '/multi-chat'],
      ['Comparison', '/comparison'],
      ['Personas', '/personas'],
      ['Analytics', '/analytics'],
      ['Settings & API keys', '/settings'],
      ['Billing & plan', '/billing'],
      ['Support', '/support'],
    ] as const

    for (const [name, href] of expected) {
      expect(screen.getByRole('link', { name: new RegExp(name) }).getAttribute('href')).toBe(href)
    }
  })

  it('does not link to deferred release features', () => {
    const { container } = render(<WorkspacePage />)
    const hrefs = [...container.querySelectorAll('a')].map(link =>
      link.getAttribute('href')
    )

    expect(hrefs).not.toContain('/ai-roundtable')
    expect(hrefs).not.toContain('/pipeline')
    expect(hrefs).not.toContain('/goal-hub')
  })
})
