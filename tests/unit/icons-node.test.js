import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';

// Templates run in plain Node inside vite.config, with no Vite transform.
describe('icon() outside Vite', () => {
  it('works in a plain Node process', () => {
    const out = execFileSync(
      process.execPath,
      ['--input-type=module', '-e', "import('./src/lib/icons.js').then(m => console.log(m.icon('smartphone').startsWith('<svg') && m.icon('flower-2').includes('aria-hidden')))"],
      { cwd: process.cwd(), encoding: 'utf8' },
    );
    expect(out.trim()).toBe('true');
  });
});
