import { esc } from '../../lib/html.js';
// Local copy of the few Lucide icons used here. lib/icons.js relies on
// import.meta.glob, which is unavailable when build/assemble.js runs templates in Node.
const PATHS = {
  'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  'message-circle': '<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"/>',
  'shield-check': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  'arrow-down': '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
};
const icon = (name, { size = 24 } = {}) =>
  `<svg class="lucide lucide-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${PATHS[name]}</svg>`;

// Labels: which layer each points at, which side it sits on, and what it says.
const labels = [
  { for: 'glass', side: 'left', name: 'Screen', note: 'Cracks and dead touch' },
  { for: 'board', side: 'right', name: 'Logic board', note: 'Water damage, no power' },
  { for: 'battery', side: 'right', name: 'Battery', note: 'Dies by lunch?' },
  { for: 'camera', side: 'right', name: 'Camera', note: 'Blurry or cracked lens' },
  { for: 'back', side: 'right', name: 'Back glass', note: 'Shattered panel' },
  { for: 'port', side: 'left', name: 'Charging port', note: 'Loose or slow charging' },
];

const lens = (cx, cy, r) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#lensRing)"/><circle cx="${cx}" cy="${cy}" r="${r * 0.72}" fill="url(#lensGlass)"/><circle cx="${cx - r * 0.25}" cy="${cy - r * 0.28}" r="${r * 0.14}" fill="#fff" opacity=".7"/>`;

const board = `<svg viewBox="0 0 160 330" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="pcb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b1752"/><stop offset="1" stop-color="#150b2c"/></linearGradient>
    <linearGradient id="chip" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a4658"/><stop offset="1" stop-color="#1c1a26"/></linearGradient>
  </defs>
  <path d="M14 8h132a8 8 0 0 1 8 8v142a8 8 0 0 1-8 8h-86v140a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="url(#pcb)" stroke="#8B5CF6" stroke-opacity=".55" stroke-width="1.5"/>
  <g stroke="#d9b45a" stroke-opacity=".55" stroke-width="1" fill="none" stroke-linecap="round">
    <path d="M26 150h30l10-12h40M26 140h18l8-10M118 160v-24l12-12M30 220v90M44 230v70M30 60h20M30 72h16M108 40h36"/>
  </g>
  <rect x="48" y="38" width="64" height="64" rx="7" fill="url(#chip)" stroke="#ff3da5" stroke-opacity=".5"/>
  <rect x="58" y="48" width="44" height="44" rx="4" fill="none" stroke="#fff" stroke-opacity=".18"/>
  <text x="80" y="74" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="#fff" fill-opacity=".7">SoC</text>
  <rect x="24" y="30" width="16" height="22" rx="3" fill="url(#chip)"/>
  <rect x="122" y="30" width="22" height="14" rx="3" fill="url(#chip)"/>
  <rect x="120" y="108" width="24" height="20" rx="3" fill="url(#chip)"/>
  <rect x="24" y="112" width="30" height="14" rx="3" fill="url(#chip)"/>
  <rect x="68" y="116" width="40" height="22" rx="3" fill="url(#chip)"/>
  <circle cx="30" cy="20" r="3.5" fill="#0B0710" stroke="#d9b45a" stroke-opacity=".8"/>
  <circle cx="132" cy="150" r="3.5" fill="#0B0710" stroke="#d9b45a" stroke-opacity=".8"/>
  <circle cx="40" cy="316" r="3.5" fill="#0B0710" stroke="#d9b45a" stroke-opacity=".8"/>
</svg>`;

const camera = `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
  <defs>
    <radialGradient id="lensRing" cx=".35" cy=".3"><stop offset="0" stop-color="#8d8a9c"/><stop offset="1" stop-color="#26242f"/></radialGradient>
    <radialGradient id="lensGlass" cx=".4" cy=".35"><stop offset="0" stop-color="#5b3fa6"/><stop offset=".55" stop-color="#150d2e"/><stop offset="1" stop-color="#05030a"/></radialGradient>
    <linearGradient id="islet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2535"/><stop offset="1" stop-color="#100c19"/></linearGradient>
  </defs>
  <rect x="2" y="2" width="96" height="96" rx="24" fill="url(#islet)" stroke="#8B5CF6" stroke-opacity=".5" stroke-width="2"/>
  ${lens(33, 33, 17)}${lens(33, 68, 17)}${lens(70, 50, 17)}
  <circle cx="82" cy="18" r="5" fill="#ffe9a8"/>
</svg>`;

const bolt = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M13 2 4 14h6l-1 8 9-12h-6z" fill="currentColor"/></svg>`;
const torch = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2h6v4l2 3v2H7V9l2-3zM10 11v11h4V11"/></svg>`;
const cam = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="3.5"/></svg>`;

export default function render(site) {
  const wa = `https://wa.me/${esc(site.whatsapp)}?text=${encodeURIComponent('Hi HerTech, I would like to book a repair.')}`;

  const labelHtml = labels
    .map(
      (l) => `<div class="phone__label" data-for="${l.for}" data-side="${l.side}">
          <span class="phone__label-text"><b>${esc(l.name)}</b><small>${esc(l.note)}</small></span>
          <span class="phone__label-line" aria-hidden="true"></span>
        </div>`,
    )
    .join('');

  return `<section id="top" class="hero" aria-labelledby="hero-title">
  <div class="hero__inner container">
    <div class="hero__copy">
      <p class="eyebrow reveal">Phone repair studio</p>
      <h1 id="hero-title" class="h-display hero__title reveal">Fixed by <em class="accent">her.</em></h1>
      <p class="hero__sub reveal">Android and iPhone repairs by ${esc(site.name)}, ${esc(site.tagline)}.</p>
      <div class="hero__ctas reveal">
        <a class="btn btn--primary" href="#book">Book a repair ${icon('arrow-right', { size: 20 })}</a>
        <a class="btn btn--ghost" href="${wa}" target="_blank" rel="noopener">${icon('message-circle', { size: 20 })} WhatsApp us</a>
      </div>
      <p class="hero__proof reveal"><span class="chip">${icon('shield-check', { size: 16 })} ${esc(site.warrantyDays)}-day repair warranty</span></p>
    </div>

    <div class="hero__stage">
      <div class="phone" aria-label="A phone taken apart: screen, display, frame, logic board, battery, camera and back glass" role="img">
        <div class="phone__glow" aria-hidden="true"></div>
        <div class="phone__float">
          <div class="phone__body">
            <div class="phone__layer" data-part="glass" style="--i:0">
              <i class="ls__island"></i>
              <p class="ls__date">Wednesday, 2 December</p>
              <p class="ls__time">9:41</p>
              <div class="ls__notif">
                <span class="ls__app">H</span>
                <div class="ls__msg"><p class="ls__title">HerTech <span>now</span></p><p class="ls__text">Your phone is repaired ✓</p></div>
              </div>
              <div class="ls__quick"><span>${torch}</span><span>${cam}</span></div>
              <i class="ls__bar"></i>
            </div>
            <div class="phone__layer" data-part="display" style="--i:1"><i class="disp__flex"></i></div>
            <div class="phone__layer" data-part="frame" style="--i:2">
              <i class="frame__btn frame__btn--power"></i><i class="frame__btn frame__btn--vol1"></i><i class="frame__btn frame__btn--vol2"></i><i class="frame__btn frame__btn--act"></i>
              <i class="frame__port"></i><i class="frame__grille frame__grille--l"></i><i class="frame__grille frame__grille--r"></i>
            </div>
            <div class="phone__layer" data-part="board" style="--i:3">${board}</div>
            <div class="phone__layer" data-part="battery" style="--i:4">
              <span class="batt__cap"></span>
              <span class="batt__bolt">${bolt}</span>
              <span class="batt__spec">Li-Ion<br>3.85 V</span>
            </div>
            <div class="phone__layer" data-part="camera" style="--i:5">${camera}</div>
            <div class="phone__layer" data-part="back" style="--i:6"><i class="back__cut"></i><span class="back__mark">${esc(site.name)}<span class="dot">.</span></span></div>
          </div>
        </div>
        <div class="phone__labels">${labelHtml}</div>
      </div>
    </div>
  </div>
  <p class="hero__hint" aria-hidden="true">Scroll to take it apart ${icon('arrow-down', { size: 16 })}</p>
</section>`;
}
