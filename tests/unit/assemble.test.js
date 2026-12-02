import { describe, it, expect } from 'vitest';
import { assemble } from '../../build/assemble.js';
import { sections } from '../../src/sections/registry.js';

const run = (src) => assemble().transformIndexHtml.handler(src);

describe('assemble plugin', () => {
  it('injects head and section markup', () => {
    const out = run('<!-- head --><!-- section:hero -->');
    expect(out).toContain('id="top"');
    expect(out).toContain('<title>');
  });
  it('throws on unknown section markers', () => {
    expect(() => run('<!-- section:bogus -->')).toThrow('Unknown section: bogus');
  });
  it('registers sections in page order', () => {
    expect(sections.map((s) => s.name)).toEqual([
      'nav', 'hero', 'stats', 'brands', 'bench', 'services', 'damage', 'why',
      'reviews', 'accessories', 'care', 'book', 'visit', 'footer', 'mobilebar',
    ]);
  });
});
