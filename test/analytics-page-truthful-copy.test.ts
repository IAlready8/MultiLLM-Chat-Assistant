import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

describe('analytics page copy', () => {
  it('does not show hard-coded period-over-period changes', () => {
    const source = readFileSync(path.join(process.cwd(), 'app/analytics/page.tsx'), 'utf8');
    expect(source).not.toMatch(/[+-]\d+%\s+from last period/);
  });
});
