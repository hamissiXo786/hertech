import { describe, it, expect } from 'vitest';
import { esc, html } from '../../src/lib/html.js';
import { icon } from '../../src/lib/icons.js';
import { picture } from '../../src/lib/img.js';
import { site } from '../../src/config.js';

describe('html helpers', () => {
  it('esc escapes & < > " and apostrophe', () => {
    expect(esc('<a href="x">&\'</a>')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;');
  });
  it('html joins arrays without escaping', () => {
    expect(html`<ul>${['<li>a</li>', '<li>b</li>']}</ul>`).toBe('<ul><li>a</li><li>b</li></ul>');
  });
});

describe('icon', () => {
  it('renders an aria-hidden inline svg', () => {
    const svg = icon('smartphone');
    expect(svg).toContain('<svg');
    expect(svg).toContain('aria-hidden="true"');
  });
  it('throws on unknown names', () => {
    expect(() => icon('nope')).toThrow();
  });
  it('resolves every icon named in config', () => {
    for (const item of [...site.services, ...site.why, ...site.accessories]) {
      expect(() => icon(item.icon), item.icon).not.toThrow();
    }
  });
});

describe('picture', () => {
  it('falls back to a placeholder frame when no image exists', () => {
    const out = picture('does-not-exist');
    expect(out).toContain('class="ph-frame"');
    expect(out).toContain('role="img"');
  });
});

describe('config images', () => {
  it('has alt text for every referenced image key', () => {
    const keys = [
      ...site.damage.map((d) => d.img),
      ...site.bench.map((b) => b.img).filter(Boolean),
      'accessories',
      'technician',
      'og',
    ];
    for (const key of keys) {
      expect(site.images[key]?.alt, key).toBeTruthy();
    }
  });
});
