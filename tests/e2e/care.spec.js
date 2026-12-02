import { test, expect } from '@playwright/test';
import { site } from '../../src/config.js';

test.describe('accessories and care', () => {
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

  test('care is light with 10 numbered tips', async ({ page }) => {
    await page.goto('/');
    const s = page.locator('#care');
    await expect(s).toHaveClass(/section--light/);
    await expect(s.locator('h2')).toHaveText(/Look after it,?\s*and it will\s*last\./i);
    const btns = s.locator('button[aria-expanded][aria-controls]');
    await expect(btns).toHaveCount(10);
    for (const [i, t] of site.careTips.entries()) {
      await expect(btns.nth(i)).toContainText(String(i + 1).padStart(2, '0'));
      await expect(btns.nth(i)).toContainText(t.title);
      const panelId = await btns.nth(i).getAttribute('aria-controls');
      const panel = page.locator('#' + panelId);
      await expect(panel).toHaveAttribute('role', 'region');
      expect(await panel.evaluate((el) => el.textContent)).toContain(t.body);
    }
  });

  test('first open by default, one at a time', async ({ page }) => {
    await page.goto('/');
    const btns = page.locator('#care button[aria-expanded]');
    await expect(btns.nth(0)).toHaveAttribute('aria-expanded', 'true');
    await expect(btns.nth(2)).toHaveAttribute('aria-expanded', 'false');
    await btns.nth(2).scrollIntoViewIfNeeded();
    await btns.nth(2).click();
    await expect(btns.nth(2)).toHaveAttribute('aria-expanded', 'true');
    await expect(btns.nth(0)).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#' + (await btns.nth(2).getAttribute('aria-controls')))).toBeVisible();
    await expect(page.locator('#' + (await btns.nth(0).getAttribute('aria-controls')))).toBeHidden();
  });

  test('keyboard Enter and Space toggle', async ({ page }) => {
    await page.goto('/');
    const btns = page.locator('#care button[aria-expanded]');
    await btns.nth(4).scrollIntoViewIfNeeded();
    await btns.nth(4).focus();
    await page.keyboard.press('Enter');
    await expect(btns.nth(4)).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Space');
    await expect(btns.nth(4)).toHaveAttribute('aria-expanded', 'false');
  });

  test('no horizontal overflow at 360px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    for (const id of ['accessories', 'care']) {
      const over = await page.locator('#' + id).evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(over).toBeLessThanOrEqual(0);
    }
  });
});
