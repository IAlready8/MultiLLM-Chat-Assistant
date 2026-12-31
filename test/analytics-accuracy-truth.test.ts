import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

describe('analytics accuracy figures', () => {
  it('does not synthesize factual accuracy or related quality scores in the analytics API', () => {
    const source = readFileSync(path.join(process.cwd(), 'app/api/analytics/route.ts'), 'utf8');
    expect(source).not.toContain('factualAccuracy');
    expect(source).not.toContain('2.4 + successRate');
    expect(source).not.toContain('helpfulness');
    expect(source).not.toContain('creativity');
    expect(source).not.toContain('coherence');
    expect(source).not.toContain('conciseness');
  });

  it('does not convert synthesized scores into an Accuracy percentage on the comparison page', () => {
    const source = readFileSync(path.join(process.cwd(), 'app/comparison/page.tsx'), 'utf8');
    expect(source).not.toContain('factualAccuracy');
    expect(source).not.toMatch(/>Accuracy</);
    expect(source).not.toContain('Accuracy');
    expect(source).toContain('Success rate');
  });
});
