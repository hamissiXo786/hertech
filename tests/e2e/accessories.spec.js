import { test, expect } from '@playwright/test';
import { site } from '../../src/config.js';

test.describe('accessories', () => {
  test('accessories shows 8 labelled chips', async ({ page }) => {
    await page.goto('/');
    const s = page.locator('#accessories');
    await expect(s.locator('h2')).toHaveText(/Accessories,?\s*sorted\./i);
    const chips = s.locator('[data-accessory]');
    await expect(chips).toHaveCount(8);
    for (const [i, a] of site.accessories.entries()) {
      await expect(chips.nth(i)).toContainText(a.label);
      await expect(chips.nth(i).locator('svg')).toHaveCount(1);
    }
  });

  test('no horizontal overflow at 360px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    for (const id of ['accessories']) {
      const over = await page.locator('#' + id).evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(over).toBeLessThanOrEqual(0);
    }
  });
});
