import { test, expect } from '@playwright/test';

const navTargets = ['#services', '#results', '#accessories', '#care', '#book', '#visit'];

test.describe('nav', () => {
  test('has section links, phone link and a Book a repair CTA', async ({ page }) => {
    await page.goto('/');
    const nav = page.locator('header.nav');
    for (const href of navTargets) {
      await expect(nav.locator(`a[href="${href}"]`).first(), href).toHaveCount(1);
    }
    await expect(nav.locator('a[href="tel:+27000000000"]').first()).toBeAttached();
    await expect(nav.locator('a[href="#book"]', { hasText: /Book a repair/i }).first()).toBeAttached();
  });

  test('mobile menu toggles and Escape closes it returning focus', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const toggle = page.locator('.nav__toggle');
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.nav__menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.nav__menu')).toBeHidden();
    await expect(toggle).toBeFocused();
  });
});

test.describe('hero content', () => {
  test('headline, CTAs and warranty chip', async ({ page }) => {
    await page.goto('/');
    const hero = page.locator('#top');
    await expect(hero.locator('h1')).toHaveText(/Fixed by\s*her\./i);
    await expect(hero.locator('a[href="#book"]').first()).toBeAttached();
    await expect(hero.locator('a[href^="https://wa.me/27000000000"]').first()).toBeAttached();
    await expect(hero.locator('.chip', { hasText: '90-day' }).first()).toBeAttached();
  });

  test('phone has 7 layers and 6 labels', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.phone__layer')).toHaveCount(7);
    await expect(page.locator('.phone__label')).toHaveCount(6);
  });

  test('back layer moves as the page scrolls', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('load');
    const back = page.locator('[data-part=back]');
    const before = await back.evaluate((el) => getComputedStyle(el).transform);
    await page.evaluate(() => window.scrollTo(0, window.innerHeight * 0.8));
    await page.waitForTimeout(600);
    const after = await back.evaluate((el) => getComputedStyle(el).transform);
    expect(after).not.toBe(before);
  });

  test('no horizontal scroll at 360px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/');
    await page.waitForLoadState('load');
    const { sw, iw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
    expect(sw).toBeLessThanOrEqual(iw);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('shows a static labelled exploded diagram with no pin', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('load');
    await expect(page.locator('.phone')).toHaveClass(/is-exploded/);
    const labels = page.locator('.phone__label');
    await expect(labels).toHaveCount(6);
    for (let i = 0; i < 6; i++) await expect(labels.nth(i)).toBeVisible();
    await expect(page.locator('.pin-spacer')).toHaveCount(0);
  });
});
