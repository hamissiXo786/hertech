import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { findLaunchBlockers } from '../../scripts/check-launch.js';

const cleanText = `export const site = {\n  phoneDisplay: '012 345 6789',\n  services: [\n    { id: 'screen', priceFrom: 'R450' },\n  ],\n};\n`;
const cleanSite = () => ({
  phoneDisplay: '012 345 6789', phoneTel: '+27123456789', whatsapp: '27123456789',
  address: { street: '5 Main Rd', suburb: 'Sandton', city: 'Johannesburg', postcode: '2196' },
  mapQuery: '5 Main Rd, Sandton, Johannesburg, 2196, South Africa',
  services: [{ id: 'screen', priceFrom: 'R450' }],
  images: { og: { alt: 'x', credit: null } },
  launch: { noindex: false },
});
const run = (over = {}) =>
  findLaunchBlockers({ configText: cleanText, site: { ...cleanSite(), ...over.site }, imageExists: () => true, ...over.args });

describe('findLaunchBlockers', () => {
  it('returns [] for a clean fixture', () => {
    expect(run()).toEqual([]);
  });
  it('flags a marker comment (case-insensitive, not end-anchored)', () => {
    const t = cleanText.replace("'012 345 6789',", "'012 345 6789', // placeholder: swap me");
    const r = run({ args: { configText: t } });
    expect(r).toHaveLength(1);
    expect(r[0]).toContain('phoneDisplay');
  });
  it('flags R___ prices', () => {
    expect(run({ site: { services: [{ id: 'screen', priceFrom: 'R___' }] } }).join()).toContain('services[screen].priceFrom');
  });
  it('flags an all-zero phone, tel or whatsapp', () => {
    expect(run({ site: { phoneDisplay: '000 000 0000' } }).join()).toContain('phoneDisplay');
    expect(run({ site: { phoneTel: '+27000000000' } }).join()).toContain('phoneTel');
    expect(run({ site: { whatsapp: '0000' } }).join()).toContain('whatsapp');
  });
  it('flags placeholder address text', () => {
    expect(run({ site: { mapQuery: '1 Your Suburb Rd' } }).join()).toContain('mapQuery');
    expect(run({ site: { address: { street: '123 Placeholder Street' } } }).join()).toContain('address');
  });
  it('flags example.com', () => {
    expect(run({ args: { configText: cleanText + "// mail: a@example.com\n" } }).join()).toContain('example.com');
  });
  it('flags a credited stock image but accepts credit null', () => {
    const credited = run({ site: { images: { og: { alt: 'x', credit: { author: 'A', url: 'u' } } } } });
    expect(credited.join()).toContain('credited stock photo');
    expect(run()).toEqual([]);
  });
  it('flags a missing image file', () => {
    const r = run({ args: { imageExists: (f) => f !== 'og-640.webp' } });
    expect(r.join()).toContain('og-640.webp');
  });
  it('flags noindex true', () => {
    expect(run({ site: { launch: { noindex: true } } }).join()).toContain('noindex');
  });
  it('flags a relative og:image and accepts an absolute https one', () => {
    const rel = `'<meta property="og:image" content="/img/og-1280.jpg">'`;
    expect(run({ args: { headText: rel } }).join()).toContain('og:image');
    expect(run({ args: { headText: rel.replace('/img', 'https://www.hertech.co.za/img') } })).toEqual([]);
  });
  it('errors when the config text is unreadable', () => {
    expect(run({ args: { configText: '' } }).join()).toContain('could not be read');
  });
});

describe('booking inbox', () => {
  const php = (to) => `<?php\nreturn [\n    'to' => '${to}',\n    'from_local' => 'bookings',\n];\n`;
  it('flags an example.com inbox in public/api/config.php', () => {
    const r = run({ args: { apiConfigText: php('bookings@example.com') } });
    expect(r).toHaveLength(1);
    expect(r[0]).toContain('public/api/config.php');
  });
  it('passes a real inbox, and skips when the file text is absent', () => {
    expect(run({ args: { apiConfigText: php('bookings@hertech.co.za') } })).toEqual([]);
    expect(run()).toEqual([]);
  });
});

describe('check-launch CLI', () => {
  it('exits 0 or 1, with output matching the exit code', () => {
    const r = spawnSync(process.execPath, [resolve(process.cwd(), 'scripts/check-launch.js')], { encoding: 'utf8' });
    expect([0, 1]).toContain(r.status);
    if (r.status === 1) expect(r.stderr).toContain('Not ready to launch');
    else expect(r.stdout).toContain('Launch check passed');
  });
});
