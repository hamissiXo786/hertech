import { test, expect } from '@playwright/test';

// Scroll the whole page in steps (the hero pin changes layout as we go),
// calling `each` at every stop, then finish at the very bottom.
async function sweep(page, each) {
  const step = await page.evaluate(() => Math.round(innerHeight * 0.6));
  let y = 0;
  for (let i = 0; i < 400; i++) {
    await page.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), y);
    await page.waitForTimeout(60);
    if (each) await each(y);
    const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    if (y >= max) break;
    y = Math.min(y + step, max);
  }
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await page.waitForTimeout(150);
}

test.describe('whole page', () => {
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const bad = [];
      await sweep(page, async (y) => {
        const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth }));
        if (m.sw > m.iw) bad.push(`y=${y}: scrollWidth ${m.sw} > ${m.iw}`);
      });
      const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth }));
      if (m.sw > m.iw) bad.push(`bottom: scrollWidth ${m.sw} > ${m.iw}`);
      expect(bad).toEqual([]);
    });
  }

  test('no stubs remain', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-stub]')).toHaveCount(0);
  });

  test('every in-page anchor points at an existing id', async ({ page }) => {
    await page.goto('/');
    const missing = await page.evaluate(() =>
      [...document.querySelectorAll('a[href^="#"]')]
        .map((a) => a.getAttribute('href'))
        .filter((h) => h.length > 1 && !document.getElementById(h.slice(1))),
    );
    expect(missing).toEqual([]);
  });

  test('no console errors across a full scroll', async ({ page }) => {
    const errors = [];
    page.on('console', (m) => {
      if (m.type() === 'error' && !/^https?:\/\/(?!localhost)/.test(m.location().url || '')) errors.push(m.text());
    });
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('/');
    await sweep(page);
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });

  test('no .reveal element is left invisible after scrolling the page', async ({ page }) => {
    await page.goto('/');
    await sweep(page);
    await page.waitForTimeout(1500);
    const stuck = await page.evaluate(() =>
      [...document.querySelectorAll('.reveal')]
        .filter((el) => parseFloat(getComputedStyle(el).opacity) < 1)
        .map((el) => `${el.tagName}.${el.className} ${el.textContent.trim().slice(0, 30)}`),
    );
    expect(stuck).toEqual([]);
  });
});
