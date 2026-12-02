import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { site } from '../../src/config.js';

const out = (name) => resolve(process.cwd(), 'public/img', name);

describe('site.images', () => {
  for (const [key, img] of Object.entries(site.images)) {
    it(`${key}: full set + credit, or none (placeholder)`, () => {
      const files = [`${key}-640.webp`, `${key}-1280.webp`, `${key}-1280.jpg`].map((f) => existsSync(out(f)));
      const count = files.filter(Boolean).length;
      expect([0, 3]).toContain(count);
      if (count === 3) {
        expect(img.credit?.author).toBeTruthy();
        expect(img.credit?.url).toMatch(/^https:\/\/(unsplash|www\.pexels|pexels)\.com\//);
      }
    });
  }
});
