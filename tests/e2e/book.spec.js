import { test, expect } from '@playwright/test';
import { site } from '../../src/config.js';

async function fill(page, over = {}) {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const v = { name: 'Thandi Mokoena', phone: '082 123 4567', device: 'iPhone 12', issue: 'screen', date: iso, time: 'morning', notes: 'Screen cracked & dead #1?', ...over };
  await page.fill('#book-name', v.name);
  await page.fill('#book-phone', v.phone);
  await page.fill('#book-device', v.device);
  await page.selectOption('#book-issue', v.issue);
  await page.fill('#book-date', v.date);
  await page.selectOption('#book-time', v.time);
  await page.fill('#book-notes', v.notes);
  return v;
}

test.describe('booking ticket', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.locator('#book').scrollIntoViewIfNeeded();
  });

  test('heading, steps and labelled fields', async ({ page }) => {
    const s = page.locator('#book');
    await expect(s.locator('h2')).toHaveText(/Get your\s*booking ticket\./i);
    await expect(s.locator('.book__steps li')).toHaveCount(4);
    for (const l of ['Name', 'Phone', 'Device', 'What', 'Preferred date', 'Preferred time', 'Notes']) {
      await expect(s.locator('label', { hasText: new RegExp(l, 'i') }).first()).toBeVisible();
    }
    await expect(s.locator('#book-issue option')).toHaveCount(10);
    await expect(s.locator('#book-time option')).toHaveCount(3);
    await expect(s.locator('.ticket')).toBeHidden();
    const min = await page.getAttribute('#book-date', 'min');
    expect(min).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test('empty submit shows inline errors and no ticket', async ({ page }) => {
    await page.click('#book form button[type=submit]');
    for (const f of ['name', 'phone', 'device', 'issue', 'date']) {
      const el = page.locator(`#book-${f}`);
      await expect(el).toHaveAttribute('aria-invalid', 'true');
      const id = await el.getAttribute('aria-describedby');
      expect(id).toBeTruthy();
      await expect(page.locator('#' + id.split(' ').pop())).not.toBeEmpty();
    }
    await expect(page.locator('#book .ticket')).toBeHidden();
  });

  test('valid submit renders ticket with actions', async ({ page }) => {
    const v = await fill(page);
    await page.click('#book form button[type=submit]');
    const t = page.locator('#book .ticket');
    await expect(t).toBeVisible();
    await expect(t).toContainText(/HT-\d{6}/);
    await expect(t).toContainText(v.name);
    await expect(t).toContainText(v.device);
    await expect(t).toContainText('Cracked screen');
    await expect(t).toContainText('Morning');
    await expect(t).toContainText('Pending confirmation');
    const wa = await page.getAttribute('#book [data-action=whatsapp]', 'href');
    expect(wa.startsWith(`https://wa.me/${site.whatsapp}?text=`)).toBe(true);
    const text = new URL(wa).searchParams.get('text');
    expect(text).toContain('Screen cracked & dead #1?');
    expect(text).toMatch(/^HerTech booking HT-\d{6}/);
    await expect(page.locator('#book [data-action=call]')).toHaveAttribute('href', `tel:${site.phoneTel}`);
  });

  test('HTML in the form is shown literally', async ({ page }) => {
    const bad = '<img src=x onerror="window.__xss=1">';
    await fill(page, { name: bad, notes: bad });
    await page.click('#book form button[type=submit]');
    await expect(page.locator('#book .ticket')).toContainText(bad);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.__xss)).toBeUndefined();
    await expect(page.locator('#book .ticket img')).toHaveCount(0);
  });

  test('new booking clears and hides ticket', async ({ page }) => {
    await fill(page);
    await page.click('#book form button[type=submit]');
    // Let the ticket entrance finish before resetting, so load can't skew the order.
    await expect(page.locator('#book .ticket')).toBeVisible();
    await page.locator('#book .ticket').evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    await page.click('#book [data-action=new]');
    await expect(page.locator('#book .ticket')).toBeHidden();
    await expect(page.locator('#book-name')).toHaveValue('');
    await expect(page.locator('#book-issue')).toHaveValue('');
    await expect(page.locator('#book-time')).toHaveValue('morning');
  });

  test('print shows only the ticket', async ({ page }) => {
    await fill(page);
    await page.click('#book form button[type=submit]');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('#book .ticket')).toBeVisible();
    for (const sel of ['#top', '.nav', '.footer', '.mobilebar', '#book form', '#book h2', '#book .book__actions']) {
      await expect(page.locator(sel).first()).toBeHidden();
    }
    const leaks = await page.evaluate(() => {
      const t = document.querySelector('#book .ticket');
      return [...document.body.querySelectorAll('*')]
        .filter((el) => !t.contains(el) && !el.contains(t) && !['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName))
        .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
        .map((el) => el.tagName + '.' + el.className);
    });
    expect(leaks).toEqual([]);
  });

  test('no horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await fill(page);
    await page.click('#book form button[type=submit]');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('no usable form, fallback links shown, nothing navigates', async ({ page }) => {
    const navs = [];
    page.on('framenavigated', (f) => navs.push(f.url()));
    await page.goto('/');
    await expect(page.locator('#book form')).toBeHidden();
    await expect(page.locator('#book .book__nojs [href^="tel:"]')).toBeVisible();
    await expect(page.locator('#book .book__nojs [href^="https://wa.me/"]')).toBeVisible();
    await expect(page.locator('#book-name')).toBeHidden();
    await page.locator('#book-name').press('Enter', { force: true }).catch(() => {});
    expect(navs.filter((u) => /[?&](name|phone)=/.test(u))).toEqual([]);
  });
});

test('booking form hidden and fallback shown when main.js is blocked (JS enabled)', async ({ page }) => {
  await page.route('**/assets/*.js', (route) => route.abort());
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/\bjs\b/, { timeout: 6000 });
  for (const sel of ['#book form', '#book-name', '#book-phone', '#book-ticket']) await expect(page.locator(sel)).toBeHidden();
  await expect(page.locator('#book .book__nojs [href^="tel:"]')).toBeVisible();
  await expect(page.locator('#book .book__nojs [href^="https://wa.me/"]')).toBeVisible();
});
