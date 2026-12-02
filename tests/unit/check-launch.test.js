import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

describe('check-launch script', () => {
  const run = () =>
    spawnSync(process.execPath, [resolve(process.cwd(), 'scripts/check-launch.js')], { encoding: 'utf8' });

  it('exits 1 and names the remaining placeholders', () => {
    const r = run();
    expect(r.status).toBe(1);
    const out = r.stdout + r.stderr;
    expect(out).toContain('phoneDisplay');
    expect(out).toContain('noindex');
  });
});
