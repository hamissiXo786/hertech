import { test, expect } from '@playwright/test';
import { site } from '../../src/config.js';

const navTargets = ['#services', '#results', '#accessories', '#book', '#visit'];

test.describe('nav', () => {
  test('has section links, phone link and a Book a repair CTA', async ({ page }) => {
    await page.goto('/');
    const nav = page.locator('header.nav');
    for (const href of navTargets) {
      await expect(nav.locator(`a[href="${href}"]`).first(), href).toHaveCount(1);
    }
    await expect(nav.locator(`a[href="tel:${site.phoneTel}"]`).first()).toBeAttached();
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
    await expect(hero.locator(`a[href^="https://wa.me/${site.whatsapp}"]`).first()).toBeAttached();
    await expect(hero.locator('.chip', { hasText: '90-day' }).first()).toBeAttached();
  });

  test('hero shows the technician photo with its animated overlay', async ({ page }) => {
    await page.goto('/');
    const img = page.locator('#top picture img');
    await expect(img).toHaveCount(1);
    await expect(img).toHaveAttribute('alt', 'A HerTech technician repairing a phone');
    await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
    for (const id of ['ht-pill', 'ht-sparkles', 'ht-decor']) {
      await expect(page.locator(`#${id}`), id).toHaveCount(1);
    }
    await expect(page.locator('#top svg.hero__fx[aria-hidden="true"]')).toHaveCount(1);
  });

  test('the pill animates under normal motion and nothing is pinned', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('load');
    const pill = page.locator('#ht-pill');
    const seen = new Set();
    for (let i = 0; i < 10; i++) {
      seen.add(await pill.evaluate((el) => getComputedStyle(el).opacity + '|' + getComputedStyle(el).transform));
      await page.waitForTimeout(250);
    }
    expect(seen.size).toBeGreaterThan(1);
    await expect(page.locator('.pin-spacer')).toHaveCount(0);
  });

  test('nav marks only the in-view section link with aria-current', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('load');
    // Independent of how tall other tasks make #services: guarantee scrollable room around it.
    await page.addStyleTag({ content: '#services { min-height: 150vh; } #results { min-height: 100vh; }' });
    await page.evaluate(() => {
      const el = document.querySelector('#services');
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.47, behavior: 'instant' });
    });
    const link = page.locator('.nav__link[href="#services"]');
    await expect(link).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('.nav__link[aria-current="true"]')).toHaveCount(1);
  });

  test('warranty chip stays visible on a short 360x640 phone without overflow', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/');
    await page.waitForLoadState('load');
    await expect(page.locator('#top .chip', { hasText: '90-day' })).toBeVisible();
    const { sw, iw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
    expect(sw).toBeLessThanOrEqual(iw);
  });

  for (const width of [360, 1440]) {
    test(`no horizontal overflow and no console errors at ${width}px`, async ({ page }) => {
      const errors = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(String(e)));
      await page.setViewportSize({ width, height: width === 360 ? 740 : 900 });
      await page.goto('/');
      await page.waitForLoadState('load');
      await page.evaluate(() => window.scrollTo(0, window.innerHeight * 0.6));
      await page.waitForTimeout(500);
      const { sw, iw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
      expect(sw).toBeLessThanOrEqual(iw);
      expect(errors).toEqual([]);
    });
  }
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('shows a static finished frame: pill visible and still, no pin', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('load');
    await expect(page.locator('#ht-pill')).toBeVisible();
    const pill = page.locator('#ht-pill');
    const read = () => pill.evaluate((el) => getComputedStyle(el).opacity + '|' + getComputedStyle(el).transform);
    const before = await read();
    expect(before.split('|')[0]).toBe('1');
    await page.waitForTimeout(1500);
    expect(await read()).toBe(before);
    await expect(page.locator('.pin-spacer')).toHaveCount(0);
  });
});
