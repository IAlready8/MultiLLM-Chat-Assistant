import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

describe('analytics page copy', () => {
  const source = readFileSync(path.join(process.cwd(), 'app/analytics/page.tsx'), 'utf8');

  it('does not show hard-coded period-over-period changes', () => {
    expect(source).not.toMatch(/[+-]\d+%\s+from last period/);
    expect(source).not.toContain('+12%');
    expect(source).not.toContain('+8%');
  });

  it('does not present synthesized quality scores as measurements', () => {
    expect(source).not.toContain('Factual Accuracy');
    expect(source).not.toContain('factualAccuracy');
    expect(source).not.toMatch(/\bCreativity\b/);
    expect(source).not.toMatch(/\bHelpfulness\b/);
    expect(source).not.toMatch(/\bCoherence\b/);
    expect(source).not.toMatch(/\bConciseness\b/);
    expect(source).toContain('Success rate');
    expect(source).toContain('Requests');
  });
});
