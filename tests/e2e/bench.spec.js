import { test, expect } from '@playwright/test';
import { site } from '../../src/config.js';

const toView = (page) =>
  page.locator('#process .bench__panel').evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));

test.describe('bench timeline', () => {
  test('heading, axis and stages render from config', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#process h2')).toBeVisible();
    for (const t of ['0h', '1h', '2h', '3h']) {
      await expect(page.locator('#process .bench__axis .bench__tick', { hasText: new RegExp(`^${t}$`) })).toHaveCount(1);
    }
    const stages = page.locator('#process .bench__stage');
    await expect(stages).toHaveCount(site.bench.length);
    for (const [i, s] of site.bench.entries()) {
      await expect(stages.nth(i)).toContainText(s.stage);
      await expect(stages.nth(i)).toContainText(s.label);
      await expect(stages.nth(i)).toContainText(s.at);
    }
    await expect(page.locator('#process button[aria-pressed]')).toHaveCount(1);
  });

  test('autoplays to Job complete, then replays', async ({ page }) => {
    await page.goto('/');
    const done = page.locator('#process .bench__done');
    await toView(page);
    await expect(done).toContainText('Job complete');
    await expect(page.locator('#process .bench')).toHaveClass(/is-done/, { timeout: 8000 });
    await expect(done).toBeVisible();
    await expect(done).toHaveCSS('opacity', '1');
    const btn = page.locator('#process button[aria-pressed]');
    await expect(btn).toHaveAttribute('aria-pressed', 'false');
    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#process .bench')).not.toHaveClass(/is-done/);
  });

  test('pause holds the playhead', async ({ page }) => {
    await page.goto('/');
    await toView(page);
    const btn = page.locator('#process button[aria-pressed]');
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'false');
    const a = await page.locator('#process .bench__playhead').evaluate((e) => e.style.transform);
    await page.waitForTimeout(600);
    const b = await page.locator('#process .bench__playhead').evaluate((e) => e.style.transform);
    expect(a).toBe(b);
  });

  test('no horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(o).toBeLessThanOrEqual(0);
  });
});

test.describe('bench reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('shows the final state immediately', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#process .bench__done')).toBeVisible();
    await expect(page.locator('#process .bench__done')).toContainText('Job complete');
    await expect(page.locator('#process .bench')).toHaveClass(/is-done/);
  });
});
