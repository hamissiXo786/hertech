// Reads assets-src/<key>.jpg for every key in site.images and writes
// public/img/<key>-640.webp, -1280.webp and -1280.jpg. Skips keys without a source.
// `og` is centre-cropped to 1200x630 (as og-1280.jpg) plus the standard sizes.
import { existsSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { site } from '../src/config.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = resolve(root, 'assets-src');
const out = resolve(root, 'public/img');
mkdirSync(out, { recursive: true });

const Q = 78;
const resize = { withoutEnlargement: true };

for (const key of Object.keys(site.images)) {
  const input = resolve(src, `${key}.jpg`);
  if (!existsSync(input)) {
    console.log(`skip  ${key} (no source)`);
    continue;
  }
  const base = () => sharp(input).rotate();
  for (const w of [640, 1280]) {
    await base().resize({ width: w, ...resize }).webp({ quality: Q }).toFile(resolve(out, `${key}-${w}.webp`));
  }
  if (key === 'og') {
    await base().resize(1200, 630, { fit: 'cover', position: 'centre' }).jpeg({ quality: Q, mozjpeg: true }).toFile(resolve(out, 'og-1280.jpg'));
    // og webp variants keep the same 1200x630 crop so the three-file set stays consistent
    await base().resize(1200, 630, { fit: 'cover', position: 'centre' }).webp({ quality: Q }).toFile(resolve(out, 'og-1280.webp'));
    await base().resize(640, 336, { fit: 'cover', position: 'centre' }).webp({ quality: Q }).toFile(resolve(out, 'og-640.webp'));
  } else {
    await base().resize({ width: 1280, ...resize }).jpeg({ quality: Q, mozjpeg: true }).toFile(resolve(out, `${key}-1280.jpg`));
  }
  console.log(`wrote ${key}`);
}

// Client-supplied hero cut-out (transparent PNG): webp 640/1000 plus an alpha-preserving png fallback.
const hero = resolve(src, 'technician-hero.png');
if (existsSync(hero)) {
  for (const w of [640, 1000]) {
    await sharp(hero).resize({ width: w, ...resize }).webp({ quality: 80, alphaQuality: 80 }).toFile(resolve(out, `technician-hero-${w}.webp`));
  }
  await sharp(hero).resize({ width: 1000, ...resize }).png({ compressionLevel: 9, palette: true, quality: 80, effort: 10 }).toFile(resolve(out, 'technician-hero-1000.png'));
  console.log('wrote technician-hero');
}
