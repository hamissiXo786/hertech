import { esc } from '../../lib/html.js';
import { icon } from '../../lib/icons.js';

// Site base path: '/' locally, '/hertech/' on GitHub Pages (same rule as src/lib/img.js).
const BASE = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');

const heart = (fill, s = 1) =>
  `<path transform="scale(${s})" d="M0 9C-16 -3 -10 -17 0 -8C10 -17 16 -3 0 9Z" fill="${fill}"/>`;
const sparkle = (fill, s = 1) =>
  `<path transform="scale(${s})" d="M0 -12C1.4 -4 4 -1.4 12 0C4 1.4 1.4 4 0 12C-1.4 4 -4 1.4 -12 0C-4 -1.4 -1.4 -4 0 -12Z" fill="${fill}"/>`;
const crown = `<path d="M-17 9L-20 -9L-8 0L0 -15L8 0L20 -9L17 9Z" fill="none" stroke="#FFD6EC" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="-20" cy="-11" r="2.2" fill="#FFD6EC"/><circle cx="0" cy="-17.5" r="2.2" fill="#FFD6EC"/><circle cx="20" cy="-11" r="2.2" fill="#FFD6EC"/>`;

// Overlay viewBox is 1000 x 1039 (the photo's 1230:1278 ratio).
const DECOR = [
  { x: 90, y: 230, depth: 1.2, dur: 5.2, el: heart('url(#htHeart)', 2.4) },
  { x: 930, y: 380, depth: 0.7, dur: 6.4, el: heart('#FF8AC9', 1.7) },
  { x: 140, y: 80, depth: 1.6, dur: 4.6, el: sparkle('#FFD6EC', 2) },
  { x: 940, y: 560, depth: 1.0, dur: 5.8, el: sparkle('#E7C9FF', 1.5) },
  { x: 50, y: 520, depth: 0.5, dur: 6.8, el: sparkle('#C4A1FF', 1.3) },
  { x: 880, y: 110, depth: 1.8, dur: 6.2, el: `<g transform="scale(1.9)">${crown}</g>` },
];
const decor = DECOR.map(
  (p) =>
    `<g class="ht-dp" data-depth="${p.depth}"><g class="ht-dd" data-dur="${p.dur}"><g transform="translate(${p.x} ${p.y})">${p.el}</g></g></g>`,
).join('');

// Sparkles burst at the tool tip (about 19.5% x, 84% y of the photo).
const TIP = [195, 873];
const sparks = [
  { dx: 0, dy: 0, s: 1.7, f: '#FFFFFF' },
  { dx: 30, dy: -34, s: 1.1, f: '#FFD6EC' },
  { dx: -26, dy: -24, s: 0.9, f: '#E7C9FF' },
  { dx: 34, dy: 20, s: 0.8, f: '#C4A1FF' },
]
  .map((p) => `<g class="ht-spark"><g transform="translate(${TIP[0] + p.dx} ${TIP[1] + p.dy})">${sparkle(p.f, p.s)}</g></g>`)
  .join('');

const photo = `<picture class="hero__photo">
        <source type="image/webp" srcset="${BASE}img/technician-hero-640.webp 640w, ${BASE}img/technician-hero-1000.webp 1000w" sizes="(max-width: 767px) 92vw, 600px">
        <img src="${BASE}img/technician-hero-1000.png" alt="A HerTech technician repairing a phone" width="1230" height="1278" fetchpriority="high" loading="eager" decoding="async">
      </picture>`;

const art = `<div class="hero__art">
      <div id="ht-scene" class="hero__scene">
        <div class="hero__glow" aria-hidden="true"></div>
        ${photo}
        <svg class="hero__fx" viewBox="0 0 1000 1039" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="htHeart" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF8AC9"/><stop offset="1" stop-color="#FF3DA5"/></linearGradient>
            <radialGradient id="htScreenGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FF6FC0" stop-opacity=".6"/><stop offset="1" stop-color="#FF6FC0" stop-opacity="0"/></radialGradient>
          </defs>
          <ellipse id="ht-screen-glow" cx="215" cy="940" rx="150" ry="95" fill="url(#htScreenGlow)"/>
          <g id="ht-decor">${decor}</g>
          <g id="ht-sparkles">${sparks}</g>
        </svg>
        <div id="ht-pill" class="hero__pill">&#10003; Repaired &#9825;</div>
      </div>
    </div>`;

export default function render(site) {
  const wa = `https://wa.me/${esc(site.whatsapp)}?text=${encodeURIComponent(`Hi ${site.name}, I'd like to book a repair.`)}`;

  return `<section id="top" class="hero" aria-labelledby="hero-title">
  <div class="hero__inner container">
    <div class="hero__copy">
      <p class="eyebrow">Fix. Upgrade. Stay connected.</p>
      <h1 id="hero-title" class="h-display hero__title">Fixed by <em class="accent">her.</em></h1>
      <p class="hero__sub">Android and iPhone repairs by ${esc(site.name)}, ${esc(site.tagline)}.</p>
      <div class="hero__ctas">
        <a class="btn btn--primary" href="#book">Book a repair ${icon('arrow-right', { size: 20 })}</a>
        <a class="btn btn--ghost" href="${wa}" target="_blank" rel="noopener">${icon('message-circle', { size: 20 })} WhatsApp us</a>
      </div>
      <p class="hero__proof"><span class="chip">${icon('shield-check', { size: 16 })} ${esc(site.warrantyDays)}-day repair warranty</span></p>
    </div>

    <div class="hero__stage">${art}</div>
  </div>
</section>`;
}
