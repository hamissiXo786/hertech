import { test, expect } from '@playwright/test';

const ids = ['top', 'stats', 'brands', 'process', 'services', 'results', 'why', 'reviews', 'accessories', 'care', 'book', 'visit'];

const isLocal = (url) => /^https?:\/\/(localhost|127\.0\.0\.1)/.test(url);

test('loads with zero local console errors and correct head', async ({ page }) => {
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error' && isLocal(msg.location().url)) errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('/');
  await page.waitForLoadState('load');
  await expect(page).toHaveTitle(/HerTech/);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex, nofollow');
  expect(errors).toEqual([]);
});

test('every section id exists exactly once', async ({ page }) => {
  await page.goto('/');
  for (const id of ids) {
    await expect(page.locator(`#${id}`), id).toHaveCount(1);
  }
  await expect(page.locator('header.nav')).toHaveCount(1);
  await expect(page.locator('footer.footer')).toHaveCount(1);
  await expect(page.locator('.mobilebar')).toHaveCount(1);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('every .reveal element is fully visible', async ({ page }) => {
    await page.goto('/');
    const reveals = page.locator('.reveal');
    expect(await reveals.count()).toBeGreaterThan(0);
    const opacities = await reveals.evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity));
    for (const o of opacities) expect(o).toBe('1');
  });
});

test('content stays visible when main.js is blocked (JS enabled)', async ({ page }) => {
  await page.route('**/assets/*.js', (route) => route.abort());
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/js/);
  const reveals = page.locator('.reveal');
  expect(await reveals.count()).toBeGreaterThan(0);
  await expect
    .poll(
      async () => (await reveals.evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity))).every((o) => o === '1'),
      { timeout: 6000 },
    )
    .toBe(true);
});

test.describe('reveal vs hover', () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test('revealed cards still respond to CSS :hover transforms', async ({ page }) => {
    await page.goto('/');
    const card = page.locator('#services .services__card').first();
    await card.scrollIntoViewIfNeeded();
    await expect.poll(() => card.evaluate((el) => getComputedStyle(el).opacity), { timeout: 5000 }).toBe('1');
    await page.waitForTimeout(1200); // let the reveal tween finish
    await card.hover();
    await expect
      .poll(() => card.evaluate((el) => getComputedStyle(el).transform), { timeout: 3000 })
      .not.toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
    await page.mouse.move(0, 0);
    await expect.poll(() => card.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  });
});
