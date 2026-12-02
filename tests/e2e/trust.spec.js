import { test, expect } from '@playwright/test';
import { site } from '../../src/config.js';

test.describe('trust sections', () => {
  test('stats shows one item per stat with its value', async ({ page }) => {
    await page.goto('/');
    const items = page.locator('#stats [data-stat]');
    await expect(items).toHaveCount(site.stats.length);
    for (const [i, s] of site.stats.entries()) {
      await expect(items.nth(i)).toContainText(s.label);
      await expect(items.nth(i).locator('.stats__value')).toHaveAttribute('data-final', s.value);
    }
  });

  test('stats count up and settle on the final value', async ({ page }) => {
    await page.goto('/');
    await page.locator('#stats').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
    const first = page.locator('#stats [data-stat] .stats__value').first();
    await expect(first).toHaveText(site.stats[0].value, { timeout: 5000 });
  });

  test('brands heading and every brand once for assistive tech', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#brands h2')).toHaveText('Cracked, dead or soaked, we repair every major brand');
    for (const b of site.brands) {
      await expect(page.locator('#brands .brands__list:not([aria-hidden="true"])').getByText(b, { exact: true })).toHaveCount(1);
    }
    expect(await page.locator('#brands .brands__track [aria-hidden="true"]').count()).toBeGreaterThan(0);
  });

  test('why has cards and a warranty badge', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#why .why__card')).toHaveCount(site.why.length);
    await expect(page.locator('#why .why__badge')).toContainText(`${site.warrantyDays}-day`);
  });

  test('reviews have star labels', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('#reviews .review');
    await expect(cards).toHaveCount(site.reviews.length);
    for (const [i, r] of site.reviews.entries()) {
      await expect(cards.nth(i).locator(`[aria-label="${r.rating} out of 5 stars"]`)).toHaveCount(1);
      await expect(cards.nth(i)).toContainText(r.quote);
      await expect(cards.nth(i)).toContainText(r.name);
    }
  });

  test('no horizontal overflow at 360px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    for (const id of ['stats', 'brands', 'why', 'reviews']) {
      const o = await page.locator(`#${id}`).evaluate((el) => ({ s: el.scrollWidth, c: el.clientWidth }));
      expect(o.s, id).toBeLessThanOrEqual(o.c);
    }
    const doc = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(doc).toBeLessThanOrEqual(0);
  });
});
