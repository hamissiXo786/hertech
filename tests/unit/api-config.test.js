import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { site } from '../../src/config.js';

const php = readFileSync(resolve(import.meta.dirname, '../../public/api/config.php'), 'utf8');

// Parses `'key' => [ 'id' => 'Label', ... ]` out of config.php.
function list(key) {
  const m = new RegExp(`'${key}'\\s*=>\\s*\\[([\\s\\S]*?)\\]`).exec(php);
  if (!m) throw new Error(`${key} not found in public/api/config.php`);
  return [...m[1].matchAll(/'([^']+)'\s*=>\s*'([^']*)'/g)].map(([, id, label]) => ({ id, label }));
}

describe('public/api/config.php stays in sync with src/config.js', () => {
  it('allowed_issues matches site.issues (ids and labels, in order)', () => {
    expect(list('allowed_issues')).toEqual(site.issues.map(({ id, label }) => ({ id, label })));
  });
  it('allowed_times matches site.times (ids and labels, in order)', () => {
    expect(list('allowed_times')).toEqual(site.times.map(({ id, label }) => ({ id, label })));
  });
});
