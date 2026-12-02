import { test, expect } from '@playwright/test';
import { site } from '../../src/config.js';

test.describe('services and damage', () => {
  test('services is a light section with the headline and meta chips', async ({ page }) => {
    await page.goto('/');
    const s = page.locator('#services');
    await expect(s).toHaveClass(/section--light/);
    await expect(s.locator('h2')).toHaveText(/Whatever broke,?\s*we\s*fix it\./i);
    await expect(s.locator('h2 em.accent')).toHaveCount(1);
    await expect(s.locator('.chip', { hasText: 'Android & iPhone' })).toHaveCount(1);
    await expect(s.locator('.chip', { hasText: 'By appointment' })).toHaveCount(1);
  });

  test('8 service cards in config order with price placeholder', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('#services [data-service]');
    await expect(cards).toHaveCount(8);
    for (const [i, svc] of site.services.entries()) {
      await expect(cards.nth(i)).toContainText(svc.title);
      await expect(cards.nth(i)).toContainText('from R___');
      await expect(cards.nth(i).locator('svg')).toHaveCount(1);
    }
  });

  test('results gallery has 6 captioned figures', async ({ page }) => {
    await page.goto('/');
    const figs = page.locator('#results figure');
    await expect(figs).toHaveCount(6);
    for (const [i, d] of site.damage.entries()) {
      await expect(figs.nth(i).locator('figcaption')).toContainText(d.title);
    }
  });

  test('no horizontal overflow at 360px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    for (const id of ['services', 'results']) {
      const over = await page.locator('#' + id).evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(over).toBeLessThanOrEqual(0);
    }
    const doc = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(doc).toBeLessThanOrEqual(0);
  });
});
