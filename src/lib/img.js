import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { site } from '../config.js';
import { esc } from './html.js';

const HEIGHT = 853; // 3:2 at 1280 wide; CSS object-fit handles other crops

// Runs at build time only (templates render inside the Vite plugin, in Node).
export function picture(key, { sizes = '100vw', className = '', eager = false } = {}) {
  const alt = site.images[key]?.alt ?? key;
  const cls = className ? ` ${esc(className)}` : '';
  if (existsSync(resolve(process.cwd(), 'public/img', `${key}-1280.jpg`))) {
    return `<picture class="img${cls}"><source type="image/webp" srcset="/img/${key}-640.webp 640w, /img/${key}-1280.webp 1280w" sizes="${esc(sizes)}"><img src="/img/${key}-1280.jpg" alt="${esc(alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" width="1280" height="${HEIGHT}"></picture>`;
  }
  return `<div class="ph-frame${cls}" role="img" aria-label="${esc(alt)}"><span>Photo: ${esc(alt)}</span></div>`;
}
