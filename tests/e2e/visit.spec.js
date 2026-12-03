import { test, expect } from '@playwright/test';
import { site } from '../../src/config.js';

const enc = encodeURIComponent(site.mapQuery);

test.describe('visit and footer', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('visit shows about, contact cards and map', async ({ page }) => {
    await page.goto('/');
    const s = page.locator('#visit');
    await expect(s.locator('h2').first()).toContainText(/\S/);
    await expect(s.locator('h2').first().locator('em.accent')).toHaveCount(1);
    await expect(s).toContainText(/woman-owned/i);
    await expect(s).toContainText(/plain language/i);
    await expect(s).toContainText(/only fix/i);
    await expect(s.locator('img[src*="technician"]')).toHaveCount(1);
    await expect(s).toContainText(site.address.street);
    await expect(s).toContainText(site.address.suburb);
    await expect(s).toContainText(site.address.postcode);
    for (const h of site.hours) {
      await expect(s).toContainText(h.days);
      await expect(s).toContainText(h.time);
    }
    await expect(s.locator('[data-hours-row]')).toHaveCount(site.hours.length);
    await expect(s.getByRole('link', { name: /get directions/i })).toHaveAttribute(
      'href',
      'https://www.google.com/maps/search/?api=1&query=' + enc,
    );
    await expect(s.locator(`a[href^="https://wa.me/${site.whatsapp}"]`).first()).toBeVisible();
    await expect(s.locator(`a[href="tel:${site.phoneTel}"]`).first()).toBeVisible();
    const map = s.locator('iframe[loading="lazy"]');
    await expect(map).toHaveCount(1);
    expect(await map.getAttribute('src')).toContain(enc);
    await expect(map).toHaveAttribute('title', /\S/);
    await expect(map).toHaveAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
  });

  test('footer wordmark, links and credits', async ({ page }) => {
    await page.goto('/');
    const f = page.locator('.footer');
    await expect(f.locator('.footer__mark')).toContainText('HerTech.');
    await expect(f).toContainText('a division of iDigital Domain');
    await expect(f).toContainText(`© ${new Date().getFullYear()} HerTech, a division of iDigital Domain`);
    await expect(f.locator('nav a')).not.toHaveCount(0);
    const credited = Object.values(site.images).filter((i) => i.credit);
    const links = f.locator('a[target="_blank"][rel~="noopener"]');
    await expect(links).toHaveCount(credited.length);
    for (const [i, c] of credited.entries()) {
      await expect(links.nth(i)).toHaveAttribute('href', c.credit.url);
      await expect(links.nth(i)).toContainText(c.credit.author);
    }
  });

  for (const w of [360, 1440, 1920]) {
    test(`wordmark spans but fits its container at ${w}px`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto('/');
      const m = await page.locator('.footer__mark').evaluate((el) => {
        const r = document.createRange();
        r.selectNodeContents(el);
        const t = r.getBoundingClientRect();
        const p = el.parentElement.getBoundingClientRect();
        return { left: t.left, right: t.right, width: t.width, pl: p.left, pr: p.right, pw: p.width };
      });
      expect(m.width).toBeLessThanOrEqual(m.pw + 0.5);
      expect(m.right).toBeLessThanOrEqual(m.pr + 0.5);
      expect(m.left).toBeGreaterThanOrEqual(m.pl - 0.5);
      expect(m.width).toBeGreaterThanOrEqual(m.pw * 0.85);
    });
  }

  for (const w of [1440, 390]) test(`no .reveal stuck hidden at page bottom (${w}px)`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 844 });
    await page.goto('/');
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await page.waitForTimeout(1500);
    const low = await page.evaluate(() =>
      [...document.querySelectorAll('#visit .reveal, .footer .reveal, .mobilebar .reveal')]
        .map((el) => getComputedStyle(el).opacity)
        .filter((o) => parseFloat(o) < 1),
    );
    expect(low).toEqual([]);
    await expect(page.locator('.mobilebar .reveal')).toHaveCount(0);
    await expect(page.locator('.footer .reveal')).toHaveCount(0);
  });

  test('mobile bar hidden on desktop', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.mobilebar')).toBeHidden();
  });
});

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('mobile bar is hidden until the first scroll', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(500);
    const bar = page.locator('.mobilebar');
    await expect(bar).toBeHidden();
    await page.evaluate(() => window.scrollTo({ top: 200, behavior: 'instant' }));
    await expect(bar).toBeVisible();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(500);
    await expect(bar).toBeVisible(); // stays once shown
  });

  test('mobile bar shows without JS', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto('/');
    await expect(p.locator('.mobilebar')).toBeVisible();
    await ctx.close();
  });

  test('mobile bar, body padding and no overflow', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo({ top: 200, behavior: 'instant' }));
    const bar = page.locator('.mobilebar');
    await expect(bar).toBeVisible();
    await page.waitForTimeout(450);
    await expect(bar.locator(`a[href="tel:${site.phoneTel}"]`)).toBeVisible();
    await expect(bar.locator('a[href="#book"]')).toBeVisible();
    const h = (await bar.boundingBox()).height;
    const pb = await page.evaluate(() => parseFloat(getComputedStyle(document.body).paddingBottom));
    expect(pb).toBeGreaterThanOrEqual(h);
    const pos = await bar.evaluate((el) => getComputedStyle(el).position);
    expect(pos).toBe('fixed');
  });

  test('bar does not cover the booking submit button', async ({ page }) => {
    await page.goto('/');
    const btn = page.locator('#book-form [type="submit"]');
    await btn.scrollIntoViewIfNeeded();
    await expect(page.locator('.mobilebar')).toBeVisible();
    await page.waitForTimeout(450);
    const b = await btn.boundingBox();
    const bar = await page.locator('.mobilebar').boundingBox();
    expect(b.y + b.height).toBeLessThanOrEqual(bar.y);
  });

  test('no horizontal overflow at 360px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over).toBeLessThanOrEqual(0);
    const doc = await page.evaluate(() => Math.max(document.body.scrollWidth, document.documentElement.scrollWidth) - window.innerWidth);
    expect(doc).toBeLessThanOrEqual(0);
  });
});
