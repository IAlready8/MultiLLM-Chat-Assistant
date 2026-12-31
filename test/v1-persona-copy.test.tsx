import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import WorkspacePage from '@/app/workspace/page';
import TermsPage from '@/app/terms/page';
import { BILLING_PLANS } from '@/lib/billing-plans';
import { BillingClient } from '@/app/billing/billing-client';

vi.mock('@/components/activation-checklist', () => ({
  ActivationChecklist: () => <div>Next step panel</div>,
}));

describe('V1 persona wording', () => {
  it('does not tell workspace users they can choose personas for a comparison run', () => {
    render(<WorkspacePage />);
    const text = document.body.textContent ?? '';

    expect(text).not.toMatch(/models and personas/i);
    expect(text).not.toMatch(/run the same brief through each/i);
    expect(text).toMatch(/save|edit|delete/i);
    expect(screen.getByText(/Choose the models that should answer it/i)).toBeTruthy();
  });

  it('does not describe personas as reusable on billing plans', () => {
    for (const plan of BILLING_PLANS) {
      expect(plan.personaAccess.toLowerCase()).not.toContain('reusable');
      expect(plan.personaAccess.toLowerCase()).toMatch(/save|edit/);
    }
  });

  it('does not claim personas can be reused on the billing page', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) }));

    render(
      <BillingClient
        tier="FREE"
        periodEnd={null}
        plans={BILLING_PLANS}
        freePlanWeeklySavedBriefGuidance={3}
        weeklySavedBriefComparisons={0}
        checkoutEnabled={false}
        portalEnabled={false}
      />
    );

    expect(await screen.findAllByText(/Personas:/)).toHaveLength(BILLING_PLANS.length);
    expect(document.body.textContent ?? '').not.toMatch(/Reusable personas/i);
  });

  it('does not claim the terms of service include reusing personas', () => {
    vi.stubEnv('LEGAL_ENTITY_NAME', '');
    vi.stubEnv('SUPPORT_EMAIL', '');
    vi.stubEnv('LEGAL_GOVERNING_LAW', '');
    render(<TermsPage />);
    const text = document.body.textContent ?? '';

    expect(text).not.toMatch(/reusing personas/i);
    expect(text).toMatch(/saving personas/i);
  });
});
