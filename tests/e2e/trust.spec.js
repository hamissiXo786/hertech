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

  test('stats actually count up, then settle on final values', async ({ page }) => {
    await page.goto('/');
    await page.locator('#stats').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
    const differs = () =>
      [...document.querySelectorAll('#stats .stats__value')].some((v) => v.textContent !== v.dataset.final);
    await page.waitForFunction(differs, null, { timeout: 3000, polling: 'raf' });
    await page.waitForFunction(() => ![...document.querySelectorAll('#stats .stats__value')].some((v) => v.textContent !== v.dataset.final), null, { timeout: 5000 });
  });

  test('brands heading and every brand exactly once for assistive tech', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#brands h2')).toHaveText('Cracked, dead or soaked, we repair every major brand');
    await expect(page.locator('#brands h2 em.accent')).toHaveCount(1);
    expect(site.brands).toHaveLength(10);
    await expect(page.locator('#brands').getByRole('listitem')).toHaveCount(10);
    for (const b of site.brands) {
      await expect(page.locator('#brands').getByRole('listitem').filter({ hasText: new RegExp(`^${b}$`) }), b).toHaveCount(1);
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
      await expect(cards.nth(i).locator('.review__star.is-on')).toHaveCount(r.rating);
      await expect(cards.nth(i)).toContainText(r.quote);
      await expect(cards.nth(i)).toContainText(r.name);
    }
  });

  test('no horizontal overflow at 360px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    const doc = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(doc).toBeLessThanOrEqual(0);
  });

  test('why card hover lift applies after reveal', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const card = page.locator('#why .why__card').first();
    await card.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
    await page.waitForTimeout(1200);
    await card.hover();
    await expect.poll(() => card.evaluate((el) => getComputedStyle(el).transform)).toMatch(/matrix\(1, 0, 0, 1, 0, -4\)/);
  });
});

test.describe('trust sections, reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('marquee is static, duplicate hidden, stats final immediately', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#brands .brands__track')).toHaveCSS('animation-name', 'none');
    await expect(page.locator('#brands .brands__list[aria-hidden="true"]')).toBeHidden();
    await page.locator('#stats').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
    for (const [i, s] of site.stats.entries()) {
      await expect(page.locator('#stats .stats__value').nth(i)).toHaveText(s.value);
    }
  });
});
