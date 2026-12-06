import { esc } from '../../lib/html.js';

// Flat-vector technician scene. Everything lives in one labelled <svg>.
// Default markup is the "repaired" pose (screen on, pill and sparkles visible),
// so no-JS and reduced-motion visitors get a finished frame. JS only drives the loop.
//
// Camera: elevated, front-right, looking down. Her head is bowed over the work,
// so the crown (herringbone cornrows) leads and the face reads in near-profile.

const SKIN = '#77472D';
const SKIN_SH = '#4A2A18';
const SKIN_HI = '#9A6444';
const LASH = '#170B07';
const BROW = '#21130C';
const NAIL = '#E7B3AA';

const lerp = (a, b, t) => a + (b - a) * t;
const n1 = (v) => (Math.round(v * 10) / 10).toString().replace(/^(-?)0\./, '$1.');
const pt = (p) => `${n1(p[0])} ${n1(p[1])}`;
// Smooth path through points (Catmull-Rom as cubic Beziers); `tail` is appended verbatim.
function smooth(P, tail = '') {
  let d = `M${pt(P[0])}`;
  for (let i = 0; i < P.length - 1; i += 1) {
    const a = P[Math.max(0, i - 1)];
    const b = P[i];
    const c = P[i + 1];
    const e = P[Math.min(P.length - 1, i + 2)];
    d += `C${pt([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${pt([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${pt(c)}`;
  }
  return d + tail;
}

// ---- Cornrows ---------------------------------------------------------------
const bez = (P, t) =>
  [0, 1].map((k) => {
    const m = 1 - t;
    return m * m * m * P[0][k] + 3 * m * m * t * P[1][k] + 3 * m * t * t * P[2][k] + t * t * t * P[3][k];
  });

// A braid along a cubic Bezier: a chain of overlapping plaits (<use> of one symbol).
function chain(P, w0, w1, step = 5.6, grow = 0) {
  const out = [];
  let acc = step;
  let len = 0;
  let prev = bez(P, 0);
  for (let t = 0.005; t <= 1.0001; t += 0.005) {
    const q = bez(P, t);
    const dl = Math.hypot(q[0] - prev[0], q[1] - prev[1]);
    acc += dl;
    len += dl;
    const a = Math.atan2(q[1] - prev[1], q[0] - prev[0]);
    prev = q;
    if (acc < step) continue;
    acc = 0;
    const w = lerp(w0, w1, t) * (grow ? Math.min(1, 0.45 + (0.55 * len) / grow) : 1);
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    out.push(`<use href="#ht-pl" transform="matrix(${n1(ca * step)} ${n1(sa * step)} ${n1(-sa * w)} ${n1(ca * w)} ${Math.round(q[0])} ${Math.round(q[1])})"/>`);
  }
  return out.join('');
}

// Central fishbone parting: front hairline (t=0) to the crown (t=1).
const PART = [[247, 206], [261, 166], [289, 127], [331, 101]];
// Where the right-side braids leave the head: behind the ear, round the nape, up the back.
const BACK = [[338, 268], [358, 262], [376, 230], [398, 254], [414, 262], [428, 258], [436, 230], [438, 196], [434, 162], [420, 128]];
const along = (pts, t) => {
  const f = t * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(f));
  return [0, 1].map((k) => lerp(pts[i][k], pts[i + 1][k], f - i));
};
const D = Math.PI / 180;
const unit = (a) => [Math.cos(a * D), Math.sin(a * D)];

function cornrows() {
  const R = 15;
  const L = 12;
  const plaits = [];
  const zig = [];
  for (let i = 0; i < R; i += 1) {
    const t = (i + 0.15) / R;
    const s = bez(PART, t);
    const S = [s[0] + 2.6, s[1] + 2];
    const E = along(BACK, t);
    const len = Math.hypot(E[0] - S[0], E[1] - S[1]);
    // leave the parting angled back toward the crown, then sweep round the skull to the nape
    const d0 = unit(lerp(40, -4, Math.sqrt(t)));
    const d1 = unit(lerp(40, 80, Math.min(1, t * 1.6)));
    const c1 = [S[0] + d0[0] * len * 0.5, S[1] + d0[1] * len * 0.5];
    const c2 = [E[0] - d1[0] * len * 0.3, E[1] - d1[1] * len * 0.3];
    const b = chain([S, c1, c2, E], 10.4, 9.6, 7.4, 18);
    plaits.push(b);
    zig.push(pt(S));
  }
  for (let j = 0; j < L; j += 1) {
    const t = (j + 0.25) / L;
    const s = bez(PART, t);
    const S = [s[0] - 2.6, s[1] - 2.2];
    const d = unit(-128 + 8 * t);
    const E = [S[0] + d[0] * 46, S[1] + d[1] * 46];
    const b = chain([S, [S[0] + d[0] * 14 + 2, S[1] + d[1] * 14 - 3], [E[0] - d[0] * 14 + 3, E[1] - d[1] * 14], E], 10, 8.8, 6.4, 6);
    plaits.push(b);
  }
  // a short row hugging the hairline from the forehead to the ear
  plaits.push(chain([[246, 213], [282, 224], [318, 258], [362, 244]], 8.4, 7.6, 6.2, 14));
  // zig-zag parting: alternate between the two sides' braid roots
  const z = [];
  for (let k = 0; k <= 24; k += 1) {
    const q = bez(PART, k / 24);
    const o = k % 2 ? 1.6 : -1.6;
    z.push(pt([q[0] + o, q[1] + o * 0.6]));
  }
  return { plaits: plaits.join(''), zig: z.join(' ') };
}

// ---- Shapes -----------------------------------------------------------------
const HAIR = smooth(
  [[241, 211], [237, 190], [246, 160], [269, 129], [300, 108], [331, 99], [365, 101], [395, 119], [415, 146], [425, 178], [427, 212], [425, 246], [414, 242], [402, 230], [392, 221], [379, 216], [367, 221], [362, 236], [356, 250], [344, 257], [327, 257], [309, 246], [292, 234], [270, 222], [250, 214], [241, 211]],
  'Z',
);
const FACE = smooth(
  [[238, 196], [240, 212], [244, 226], [250, 240], [257.6, 249.6], [262, 254], [264.6, 258.6], [266.6, 263.6], [268.4, 269.6], [270, 275], [272, 279.4], [275, 282.2], [278.6, 283.4], [282, 284.4], [285, 286.2], [288.2, 288.4], [290.2, 291.2], [291.2, 294.2], [292.8, 297.4], [295.8, 299.6], [300, 301], [304, 303], [308, 305], [314, 306], [324, 304], [346, 296], [369, 281], [384, 266], [392, 250]],
  'L404 200L330 112L258 140Z',
);
const NECK_D = smooth([[300, 304], [324, 304], [346, 296], [369, 281], [386, 264], [404, 252], [420, 252], [432, 270], [426, 290], [408, 306], [380, 318], [350, 325], [320, 325], [296, 318]], 'Z');
const EAR = smooth([[368, 236], [370, 225], [379, 219.6], [388, 222], [394, 232], [393, 244], [388, 254], [382, 262], [376, 264], [371.6, 259], [369.6, 250], [368, 236]], 'Z');
// Sweatshirt: shoulders, back, chest and both upper arms as one silhouette.
const TORSO =
  'M292 312C282 316 258 326 240 344C222 362 204 384 192 402C184 414 178 424 176 432L204 442C222 446 238 452 252 460C268 470 284 480 300 490L332 600H548L544 470C543 420 540 380 532 346C524 322 510 308 492 300C470 290 446 280 424 272C414 286 392 302 362 310C340 315 316 316 292 312Z';

// ---- Phone and mat ----------------------------------------------------------
// The phone and mat are drawn flat in local boxes and laid on the desk with an affine map.
const MAT_M = 'matrix(1.55 -.32 .3 .76 88 505)';
const PHONE_M = 'matrix(.74 -.095 .36 .55 124 503.5)';
const PANEL_M = 'matrix(.6 -.12 .18 .4 224 484)';

function matCells() {
  let d = '';
  for (let y = 12; y < 128; y += 12) d += `<rect x="3" y="${y}" width="7" height="9" rx="2"/>`;
  for (let x = 14; x < 58; x += 11) d += `<rect x="${x}" y="3" width="8" height="6" rx="2"/>`;
  return d;
}

const heart = (fill, s = 1) =>
  `<path transform="scale(${s})" d="M0 9C-16 -3 -10 -17 0 -8C10 -17 16 -3 0 9Z" fill="${fill}"/>`;
const sparkle = (fill, s = 1) =>
  `<path transform="scale(${s})" d="M0 -12C1.4 -4 4 -1.4 12 0C4 1.4 1.4 4 0 12C-1.4 4 -4 1.4 -12 0C-4 -1.4 -1.4 -4 0 -12Z" fill="${fill}"/>`;

function decor() {
  const pieces = [
    { x: 92, y: 168, depth: 1.2, dur: 5.2, el: heart('url(#htHeart)', 1.5) },
    { x: 516, y: 222, depth: 0.7, dur: 6.4, el: heart('#FF8AC9', 1) },
    { x: 118, y: 86, depth: 1.6, dur: 4.6, el: sparkle('#FFD6EC', 1.2) },
    { x: 566, y: 270, depth: 1.0, dur: 5.8, el: sparkle('#E7C9FF', 0.9) },
    { x: 46, y: 300, depth: 0.5, dur: 6.8, el: sparkle('#C4A1FF', 0.8) },
    { x: 470, y: 102, depth: 1.4, dur: 5.5, el: sparkle('#FFFFFF', 0.7) },
    {
      x: 520,
      y: 62,
      depth: 1.8,
      dur: 6.2,
      el: `<path d="M-17 9L-20 -9L-8 0L0 -15L8 0L20 -9L17 9Z" fill="none" stroke="#FFD6EC" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="-20" cy="-11" r="2.2" fill="#FFD6EC"/><circle cx="0" cy="-17.5" r="2.2" fill="#FFD6EC"/><circle cx="20" cy="-11" r="2.2" fill="#FFD6EC"/>`,
    },
  ];
  return pieces
    .map(
      (p) =>
        `<g class="ht-dp" data-depth="${p.depth}"><g class="ht-dd" data-dur="${p.dur}"><g transform="translate(${p.x} ${p.y})">${p.el}</g></g></g>`,
    )
    .join('');
}

function headArt() {
  const r = cornrows();
  return `
        <!-- skin -->
        <use href="#ht-faceP" fill="url(#ht-skin)"/>
        <g clip-path="url(#ht-faceClip)">
          <ellipse cx="372" cy="262" rx="20" ry="34" transform="rotate(-30 372 262)" fill="url(#ht-sh)" opacity=".55"/>
          <ellipse cx="324" cy="304" rx="40" ry="8" transform="rotate(-24 324 304)" fill="url(#ht-sh)" opacity=".6"/>
          <ellipse cx="286" cy="262" rx="20" ry="7" transform="rotate(-14 286 262)" fill="url(#ht-sh)" opacity=".55"/>
          <ellipse cx="324" cy="274" rx="24" ry="13" transform="rotate(-28 324 274)" fill="url(#ht-hi)" opacity=".8"/>
          <ellipse cx="262" cy="230" rx="12" ry="20" transform="rotate(-20 262 230)" fill="url(#ht-hi)" opacity=".6"/>
          <ellipse cx="320" cy="282" rx="12" ry="7" transform="rotate(-20 320 282)" fill="url(#ht-blush)"/>
          <ellipse cx="300" cy="299" rx="6" ry="3" fill="url(#ht-hi)" opacity=".6"/>
          <path d="M240 202C240 216 244 230 250 240C254 246 258 250 262 254C264.6 258.6 266.6 263.6 268.4 269.6C269 272 269.6 274 270 275.4" fill="none" stroke="#C99BFF" stroke-opacity=".55" stroke-width="2.2"/>
          <path d="M318 305.4C334 302 352 293 368 281C376 274 382 268 386 262" fill="none" stroke="${SKIN_HI}" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/>
        </g>
        <!-- brow, lowered lid and lashes -->
        <path d="M262 252.6C272 249.4 291 250.6 303 258.8C291 255 275 254.2 263.2 255.6Z" fill="${BROW}"/>
        <path d="M285 266.2C291 265.4 298 263.4 302.6 260.2" fill="none" stroke="${SKIN_SH}" stroke-opacity=".75" stroke-width="1.1" stroke-linecap="round"/>
        <path d="M285.6 266.8C291 266.2 297.6 264.2 302 261.4" fill="none" stroke="${SKIN_HI}" stroke-opacity=".4" stroke-width="1.4" stroke-linecap="round" transform="translate(-.6 -2.4)"/>
        <path d="M286 273C291 272.6 296.4 270.8 300.4 268" fill="none" stroke="#1E0F08" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>
        <path d="M282.6 272.2C290 272.6 298.6 269.2 304.8 263.6C300 268.8 291 273.6 282.6 273.8Z" fill="${LASH}"/>
        <path d="M284.6 273.2q-1.6 2.4-3.4 3.6M287.4 273.2q-1.2 2.8-3 4.4M290.4 272.6q-1 3-2.6 4.8M293.4 271.6q-.6 3-2 5M296.4 270.4q-.4 3-1.4 4.8M299.2 268.8q0 2.8-.8 4.4M301.8 267q.4 2.4 0 3.8" fill="none" stroke="${LASH}" stroke-width=".85" stroke-linecap="round"/>
        <!-- blink lid, in a frame aligned with the sloping lash line so scaleY closes it along the lid -->
        <g transform="rotate(-20.5 293.5 267.7)"><g id="ht-eyelids" opacity="0"><g transform="rotate(20.5 293.5 267.7)">
          <path d="M282 272C290 272.4 298.6 269 305 263.4C304 268.6 298 274.6 291 276C287 276.6 284 275 282 272Z" fill="${SKIN}"/>
          <path d="M283.4 274.6C290 276.4 299 272.4 304 266" fill="none" stroke="${LASH}" stroke-width="1.4" stroke-linecap="round"/>
        </g></g></g>
        <!-- nose: rounded tip on the profile, broad wing, nostril in shade -->
        <path d="M266.6 262.4C268 266 269 270 269.8 273.4" fill="none" stroke="${SKIN_HI}" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>
        <ellipse cx="273" cy="276.4" rx="4" ry="3.4" fill="url(#ht-hi)"/>
        <path d="M285 270.6C290 271 293.4 274.6 293 279C292.6 282 290 284 286.4 284C289 282 290.4 279.6 290 277C289.6 274 287.6 272 285 270.6Z" fill="${SKIN_SH}" opacity=".5"/>
        <ellipse cx="284.4" cy="276" rx="4" ry="3" transform="rotate(24 284.4 276)" fill="url(#ht-hi)" opacity=".9"/>
        <path d="M277 282.4C279.4 279.8 284 279.8 286.4 282.6C283.8 284.2 279.8 284.2 277 282.4Z" fill="#2B140B"/>
        <path d="M276.6 270.4C278.4 268.8 281.4 268.6 284 269.6" fill="none" stroke="${SKIN_SH}" stroke-opacity=".35" stroke-width="1" stroke-linecap="round"/>
        <!-- lips -->
        <path d="M284.6 286.6C287.6 286.4 290 288 290.6 290.8C295 290.2 301 291 306.4 293.6C300 293.4 294 293.8 290.2 293.8C288.6 291.4 286.6 289 284.6 286.6Z" fill="url(#ht-lipU)"/>
        <path d="M290.2 293.8C295 294 301 294 306 294C304 298.4 299.6 300.6 295 300.4C292.4 299.6 290.8 297 290.2 293.8Z" fill="url(#ht-lipL)"/>
        <ellipse cx="297.6" cy="297.4" rx="3.6" ry="1.1" fill="#D08A91" opacity=".45"/>
        <path d="M290 293.6C295 294 300.6 293.8 306.6 293.8" fill="none" stroke="#4A1C22" stroke-width=".9" stroke-linecap="round"/>
        <!-- cornrows -->
        <g clip-path="url(#ht-hairClip)">
          <rect x="230" y="92" width="206" height="180" fill="url(#ht-scalp)"/>
          <polyline points="${r.zig}" fill="none" stroke="#D29A6E" stroke-width="2" stroke-linejoin="round"/>
          ${r.plaits}
          <path d="M240 178C252 146 286 114 336 101" fill="none" stroke="#C99BFF" stroke-opacity=".14" stroke-width="3" stroke-linecap="round"/>
        </g>
        <!-- soft hairline, baby hairs and a loose curl at the nape -->
        <path d="M241 211C252 214 268 220 290 233C304 242 314 252 330 256C340 258 350 256 357 249" fill="none" stroke="#24130D" stroke-opacity=".16" stroke-width="3" stroke-linecap="round"/>
        <path d="M249 213.6l1.6 2.6M253 215l1.2 2.8M286 231l1.4 2.6M290 233.4l1 2.8M322 255l.4 3M326 256l-.2 3M352 251.6l-1 2.6" fill="none" stroke="#140A0C" stroke-opacity=".7" stroke-width=".7" stroke-linecap="round"/>
        <path d="M422 240c-6 4-5 12 0 14s7-4 3-7c-3-2-6 1-4 4M428 252c4 6 2 13-3 14c-4 1-6-3-3-5M416 246c-3 5 0 9 3 9" fill="none" stroke="#120A10" stroke-width="1.6" stroke-linecap="round"/>
        <!-- near ear with a pearl stud -->
        <path d="${EAR}" fill="#704229"/>
        <path d="M372.6 234C375 227 384 225.4 388.6 231.4C391.2 238 388 247 383.6 253" fill="none" stroke="${SKIN_SH}" stroke-opacity=".85" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M375.4 239C379.4 237.4 383 240.6 382.4 246C381.8 250 379.4 253 376.6 253.2C375 249.4 374.2 242 375.4 239Z" fill="#3A1F12" opacity=".8"/>
        <path d="M376.4 229.6C381 229 385 231.6 386.4 236" fill="none" stroke="${SKIN_HI}" stroke-opacity=".6" stroke-width="1.1" stroke-linecap="round"/>
        <circle cx="374.8" cy="256.2" r="3.1" fill="url(#ht-pearl)"/>
        <circle cx="373.8" cy="255.2" r=".9" fill="#fff"/>`;
}

export function renderIllustration(site) {
  const brand = esc(site.name);
  return `<svg id="ht-svg" class="hero__art" viewBox="0 0 600 600" role="img" aria-labelledby="ht-title" focusable="false">
  <title id="ht-title">A HerTech technician repairing a phone</title>
  <defs>
    <radialGradient id="htGlow" cx="50%" cy="48%" r="52%">
      <stop offset="0" stop-color="#FF3DA5" stop-opacity=".32"/>
      <stop offset=".38" stop-color="#8B5CF6" stop-opacity=".5"/>
      <stop offset=".75" stop-color="#3B0A6B" stop-opacity=".22"/>
      <stop offset="1" stop-color="#3B0A6B" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="htHeart" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF8AC9"/><stop offset="1" stop-color="#FF3DA5"/></linearGradient>
    <linearGradient id="htShirt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A2038"/><stop offset=".5" stop-color="#17101F"/><stop offset="1" stop-color="#0D0814"/></linearGradient>
    <linearGradient id="htSleeve" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2B2139"/><stop offset="1" stop-color="#120B1B"/></linearGradient>
    <linearGradient id="htSkin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8E5A3D"/><stop offset="1" stop-color="#6A3E29"/></linearGradient>
    <linearGradient id="htDesk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A1E68"/><stop offset="1" stop-color="#1B0E33"/></linearGradient>
    <linearGradient id="htMat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D9C2FF"/><stop offset="1" stop-color="#9B72F2"/></linearGradient>
    <linearGradient id="htFrame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E7E1F2"/><stop offset="1" stop-color="#9A91AE"/></linearGradient>
    <linearGradient id="htBoard" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4B3490"/><stop offset="1" stop-color="#2B1D58"/></linearGradient>
    <linearGradient id="htBatt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9E4F3"/><stop offset="1" stop-color="#B9B0CC"/></linearGradient>
    <linearGradient id="htScreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF6FC0"/><stop offset=".5" stop-color="#A855F7"/><stop offset="1" stop-color="#5B21B6"/></linearGradient>
    <linearGradient id="htPillG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF3DA5"/><stop offset="1" stop-color="#8B5CF6"/></linearGradient>
    <linearGradient id="htRose" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8CFC4"/><stop offset="1" stop-color="#D08F86"/></linearGradient>
    <linearGradient id="htHandle" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#A06BFF"/><stop offset="1" stop-color="#6D28D9"/></linearGradient>
    <linearGradient id="htArm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#30263F"/><stop offset="1" stop-color="#15101D"/></linearGradient>
    <radialGradient id="htBust"><stop offset="0" stop-color="#3A2F4C" stop-opacity=".55"/><stop offset="1" stop-color="#3A2F4C" stop-opacity="0"/></radialGradient>
    <radialGradient id="htScreenGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FF6FC0" stop-opacity=".55"/><stop offset="1" stop-color="#FF6FC0" stop-opacity="0"/></radialGradient>
    <symbol id="ht-pl" overflow="visible">
      <path d="M-.84 0C-.84-.56.5-.6.86 0C.5.6-.84.56-.84 0Z" fill="#120A17"/>
      <path d="M-.52-.36C-.12-.42.3-.28.52-.06C.14-.08-.2-.14-.52-.36Z" fill="#6A5690" fill-opacity=".8"/>
      <path d="M-.5.32C-.1.36.28.22.48.06C.12.1-.2.16-.5.32Z" fill="#3B2B4B" fill-opacity=".85"/>
    </symbol>
    <clipPath id="ht-hairClip"><path d="${HAIR}"/></clipPath>
    <path id="ht-faceP" d="${FACE}"/>
    <clipPath id="ht-faceClip"><use href="#ht-faceP"/></clipPath>
    <linearGradient id="ht-skin" x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stop-color="#6A3D25"/><stop offset=".35" stop-color="${SKIN}"/><stop offset=".75" stop-color="#7A4A2E"/><stop offset="1" stop-color="#5A331F"/></linearGradient>
    <radialGradient id="ht-sh"><stop offset="0" stop-color="${SKIN_SH}" stop-opacity=".9"/><stop offset="1" stop-color="${SKIN_SH}" stop-opacity="0"/></radialGradient>
    <radialGradient id="ht-hi"><stop offset="0" stop-color="${SKIN_HI}" stop-opacity=".8"/><stop offset="1" stop-color="${SKIN_HI}" stop-opacity="0"/></radialGradient>
    <linearGradient id="ht-lipU" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6E3338"/><stop offset="1" stop-color="#7A3B3F"/></linearGradient>
    <linearGradient id="ht-lipL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8C484E"/><stop offset="1" stop-color="#9C5258"/></linearGradient>
    <radialGradient id="ht-blush"><stop offset="0" stop-color="#C0585A" stop-opacity=".2"/><stop offset="1" stop-color="#C0585A" stop-opacity="0"/></radialGradient>
    <radialGradient id="ht-pearl" cx="35%" cy="35%" r="70%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#EDE6F2"/><stop offset="1" stop-color="#A99DB8"/></radialGradient>
    <radialGradient id="ht-scalp" gradientUnits="userSpaceOnUse" cx="290" cy="150" r="140"><stop offset="0" stop-color="#A06A48"/><stop offset=".55" stop-color="#6E432E"/><stop offset="1" stop-color="#341C14"/></radialGradient>
    <linearGradient id="ht-neck" gradientUnits="userSpaceOnUse" x1="0" y1="276" x2="0" y2="324"><stop offset="0" stop-color="#3A2014"/><stop offset="1" stop-color="#623923"/></linearGradient>
    <filter id="ht-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
  </defs>

  <g id="ht-scene">
    <circle cx="300" cy="290" r="300" fill="url(#htGlow)"/>
    <g id="ht-decor">${decor()}</g>

    <!-- desk -->
    <g id="ht-desk">
      <path d="M62 482L520 428L560 600H28L34 512Q36 486 62 482Z" fill="url(#htDesk)"/>
      <path d="M64 483.6L520 430" stroke="#C4A1FF" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>
    </g>

    <g id="ht-girl">
      <!-- torso: black crew-neck sweatshirt seen from above -->
      <path d="${TORSO}" fill="url(#htShirt)"/>
      <ellipse cx="338" cy="420" rx="56" ry="64" transform="rotate(-20 338 420)" fill="url(#htBust)"/>
      <path d="M262 452C284 470 316 480 350 478" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round"/>
      <!-- her left upper arm, hanging along the body -->
      <path d="M424 272C452 282 486 294 508 306C528 320 538 344 542 380L546 600H418C418 520 420 440 426 380C428 350 432 320 440 300Z" fill="url(#htSleeve)"/>
      <path d="M440 302C430 340 424 400 420 470C418 520 418 560 420 600" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>
      <path d="M452 286C470 300 482 320 486 346" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="2" stroke-linecap="round"/>
      <path d="M496 302C520 314 534 336 540 366" fill="none" stroke="#7A63A6" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M508 400q16 4 30 0M512 430q14 5 28 1M506 462q18 4 32 0M510 494q14 4 28 0M508 530q16 3 30 -1" fill="none" stroke="#000" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/>
      <path d="M508 397q16 4 30 0M510 427q14 5 28 1M506 459q18 4 32 0" fill="none" stroke="#5B4A78" stroke-opacity=".35" stroke-width="1.4" stroke-linecap="round"/>
      <!-- her right upper arm, reaching down to the work -->
      <path d="M300 306C280 314 252 334 230 356C212 374 196 394 184 412C178 422 174 432 176 440L206 444C216 436 226 428 236 420C252 404 268 380 280 360C288 346 296 330 300 306Z" fill="url(#htArm)"/>
      <path d="M294 310C274 320 250 338 232 356C214 374 200 392 188 410" fill="none" stroke="#7A63A6" stroke-opacity=".55" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M298 322C290 352 270 384 240 418" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
      <path d="M228 380q8 2 12 10M216 396q8 2 11 10M240 368q6 2 9 8" fill="none" stroke="#000" stroke-opacity=".4" stroke-width="1.8" stroke-linecap="round"/>
      <!-- neck in the shade of the bowed head -->
      <path d="${NECK_D}" fill="url(#ht-neck)"/>
      <path d="M312 306C334 305 356 296 372 283L388 268C391 272 392 276 391 279C380 292 360 304 338 310C326 312 318 310 312 306Z" fill="#1E0F08" opacity=".3" filter="url(#ht-soft)"/>
      <!-- collar rib -->
      <path d="M294 322C320 330 372 326 406 307C418 300 426 290 432 276" fill="none" stroke="#231A30" stroke-width="10" stroke-linecap="round"/>
      <path d="M296 317C322 325 370 321 403 302C414 295 422 286 428 273" fill="none" stroke="#5B4A78" stroke-opacity=".6" stroke-width="1.8" stroke-linecap="round"/>
      <!-- chest logo, foreshortened on her left chest -->
      <g id="ht-logo" transform="translate(370 366) rotate(10) skewX(-10) scale(.76 .7)">
        <g transform="translate(0 -13) scale(.82)">
          <path d="M0 0H9a5 5 0 1 1 10 0H28V9a5 5 0 1 1 0 10V28H19a5 5 0 1 0-10 0H0V19a5 5 0 1 0 0-10Z" fill="#8B5CF6" stroke="#C4A1FF" stroke-width="1.6"/>
        </g>
        <text x="27" y="7" font-size="21" textLength="62" lengthAdjust="spacingAndGlyphs" fill="#fff" style="font-family:var(--font-script);font-weight:700">${brand}</text>
      </g>

      <!-- head -->
      <g id="ht-head">${headArt()}
      </g>
    </g>

    <!-- lilac silicone repair mat with raised compartments -->
    <g transform="${MAT_M}">
      <rect x="0" y="0" width="100" height="130" rx="6" fill="url(#htMat)" stroke="#EBDDFF" stroke-width="1.4"/>
      <g fill="#C3A6FA" stroke="#F1E6FF" stroke-width=".6">${matCells()}</g>
      <rect x="62" y="4" width="26" height="4" rx="2" fill="#2B1D58"/>
    </g>

    <!-- phone: open, internals showing -->
    <g id="ht-phone">
      <g transform="${PHONE_M}">
        <rect x="3" y="4" width="100" height="150" rx="12" fill="#2B1D58" opacity=".35"/>
        <rect x="0" y="0" width="100" height="150" rx="12" fill="url(#htFrame)"/>
        <rect x="5" y="5" width="90" height="140" rx="8" fill="#1A1030"/>
        <rect x="9" y="9" width="44" height="80" rx="5" fill="url(#htBatt)"/>
        <rect x="9" y="9" width="44" height="14" rx="5" fill="#fff" opacity=".35"/>
        <rect x="16" y="40" width="28" height="3.4" rx="1.7" fill="#8B5CF6" opacity=".7"/><rect x="16" y="48" width="18" height="2.6" rx="1.3" fill="#8B7FA6" opacity=".7"/>
        <path d="M36 60l-5 8h5l-3 8l8-10h-5l3-6Z" fill="#FF3DA5"/>
        <path d="M57 9H91V50H74V58H57Z" fill="url(#htBoard)" stroke="#8B5CF6" stroke-opacity=".6" stroke-width="1" stroke-linejoin="round"/>
        <rect x="62" y="14" width="15" height="12" rx="2" fill="#7A6AA6"/><rect x="64.5" y="16.5" width="10" height="7" rx="1.5" fill="#3C2E6B"/>
        <rect x="80" y="14" width="8" height="7" rx="1.5" fill="#B9A9E0"/><rect x="62" y="32" width="9" height="7" rx="1.5" fill="#9C8BC9"/>
        <rect x="60" y="52" width="12" height="6" rx="1.5" fill="#F5C45A"/>
        <rect x="57" y="64" width="34" height="46" rx="4" fill="#DCD6E8"/>
        <path d="M62 70h4M70 70h4M78 70h4M62 78h4M74 78h4M66 86h4M78 86h4M62 94h4M70 94h4M82 98h4" stroke="#9A91AE" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M9 96H53V140H9Z" fill="url(#htBoard)" stroke="#8B5CF6" stroke-opacity=".5" stroke-width="1"/>
        <circle cx="22" cy="118" r="7" fill="#14091F" stroke="#C4A1FF" stroke-width="1.2"/><circle cx="22" cy="118" r="3.2" fill="#3B2B72"/>
        <path d="M36 104H48M36 112H46M58 116H90" stroke="#F5C45A" stroke-opacity=".75" stroke-width="1" fill="none" stroke-linecap="round"/>
        <circle cx="9" cy="9" r="1.8" fill="#F5C45A"/><circle cx="91" cy="9" r="1.8" fill="#F5C45A"/><circle cx="55" cy="62" r="1.8" fill="#E2E0EA"/><circle cx="91" cy="140" r="1.8" fill="#F5C45A"/>
      </g>
      <!-- the display, set aside on the mat, lit -->
      <g transform="${PANEL_M}">
        <rect x="0" y="0" width="100" height="70" rx="10" fill="#0F0818" stroke="#CFC6E0" stroke-width="3"/>
        <g id="ht-phone-screen">
          <rect x="5" y="5" width="90" height="60" rx="7" fill="url(#htScreen)"/>
          <path d="M5 12Q5 5 12 5H95V22H5Z" fill="#fff" opacity=".12"/>
          <circle cx="50" cy="32" r="13" fill="#fff" fill-opacity=".92"/>
          <path d="M43 32l5 5l9-10" fill="none" stroke="#8B1FA6" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="36" y="50" width="28" height="4" rx="2" fill="#fff" fill-opacity=".7"/>
        </g>
      </g>
      <ellipse id="ht-screen-glow" cx="254" cy="494" rx="58" ry="34" fill="url(#htScreenGlow)"/>
    </g>

    <!-- left arm (viewer's right): steadies the phone, pink-strap watch -->
    <g id="ht-arm-left">
      <path d="M356 526C380 516 412 520 440 540L470 600H352C350 580 350 550 356 526Z" fill="url(#htSleeve)"/>
      <path d="M372 522C398 520 420 528 438 544" fill="none" stroke="#7A63A6" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>
      <path d="M392 572q10 -8 12 -22M412 580q8 -10 8 -24" fill="none" stroke="#000" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/>
      <path d="M298 524C320 524 344 526 360 528L360 582C340 584 316 582 296 578Z" fill="url(#htSkin)"/>
      <path d="M358 525C352 542 352 566 356 584" stroke="#3A2D4F" stroke-width="9" stroke-linecap="round" fill="none"/>
      <path d="M320 528C334 528 346 529 354 531" fill="none" stroke="${SKIN_HI}" stroke-opacity=".55" stroke-width="2.6" stroke-linecap="round"/>
      <!-- hand: index along the phone's edge, other fingers curled over it -->
      <path d="M304 526C288 518 262 515 244 519C232 523 222 534 220 546C219 558 226 570 240 576C258 582 282 582 302 578Z" fill="url(#htSkin)"/>
      <path d="M232 541C222 541 213 546 212 552C212 558 219 560 228 557Z" fill="${SKIN}"/>
      <path d="M238 557C229 559 223 564 224 569C226 573 234 572 242 568Z" fill="${SKIN}"/>
      <path d="M226 531C216 530 205 531 198 532.4C193.6 533.4 193.8 538.6 198.4 539.4C207 540.4 217 540.4 228 540Z" fill="${SKIN}"/>
      <path d="M250 516C237 516 221 519.6 209 522.6C203.4 524 203.2 530.6 208 531.4C221 532.4 236 531.6 249 530Z" fill="${SKIN}"/>
      <path d="M248 518.4C236 518.6 222 521.4 212 524" fill="none" stroke="${SKIN_HI}" stroke-opacity=".6" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M248 530.6C236 532 220 532.4 208 531.6M226 540.4C214 541 204 540.6 198.6 539.6M230 541.4C221 542 214 546 212.4 551M240 557.6C232 559 226 563 224.4 567" fill="none" stroke="#3A2014" stroke-opacity=".5" stroke-width=".9" stroke-linecap="round"/>
      <path d="M262 524C276 520 292 522 302 528" fill="none" stroke="${SKIN_HI}" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="208" cy="527" rx="3.8" ry="2.8" transform="rotate(-8 208 527)" fill="${NAIL}"/>
      <ellipse cx="198.4" cy="535.8" rx="3" ry="2.4" fill="${NAIL}"/>
      <path d="M205 525.2q-1 1.8 0 3.6" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".9" stroke-linecap="round"/>
      <!-- watch: pink strap over the wrist, rose-gold case on the side -->
      <path d="M309 524.4C314 523.6 319 523.8 323 524.8L322 559H310Z" fill="url(#htRose)" stroke="#B9716A" stroke-width=".9"/>
      <path d="M311 533H321M311 541H321" stroke="#B9716A" stroke-opacity=".45" stroke-width=".8"/>
      <ellipse cx="308" cy="569" rx="14" ry="12" fill="#5B5368" stroke="#E9B4A4" stroke-width="3"/>
      <ellipse cx="305" cy="566" rx="6" ry="4" fill="#fff" opacity=".18"/>
      <path d="M308 569V562M308 569l4.6 2" stroke="#F6C3B1" stroke-width="1.4" stroke-linecap="round"/>
    </g>

    <!-- right arm (viewer's left): pinches a precision tool into the phone -->
    <g id="ht-arm-right">
      <path d="M176 396C186 390 206 392 214 402C220 410 214 422 206 428L168 424C166 414 168 402 176 396Z" fill="url(#htArm)"/>
      <path d="M166 420C178 418 196 422 208 428" stroke="#3A2D4F" stroke-width="9" stroke-linecap="round" fill="none"/>
      <path d="M168 418C180 416 196 419 206 424" stroke="#7A63A6" stroke-opacity=".6" stroke-width="1.2" fill="none"/>
      <g id="ht-driver">
        <path d="M160 456L174.4 488" stroke="url(#htHandle)" stroke-width="5.4" stroke-linecap="round"/>
        <path d="M161 458.6L170 478" stroke="#fff" stroke-opacity=".45" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M174.4 488L193 528" stroke="#E2DEEB" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M192 525L194 530" stroke="#8D85A0" stroke-width="1.3" stroke-linecap="round"/>
      </g>
      <!-- back of the hand; two fingers curled, index and thumb pinching -->
      <path d="M172 420C158 426 142 438 134 452C128 462 130 472 138 476C150 482 166 474 178 466C190 458 202 446 206 432C204 424 196 418 186 417Z" fill="url(#htSkin)"/>
      <path d="M136 458C131 468 133 481 139 487C143 490 148 487 148 482C146 474 146 466 147 460Z" fill="${SKIN}"/>
      <path d="M147 464C145 475 148 487 154 492C158 494 161 490 160 486C157 478 157 470 158 463Z" fill="${SKIN}"/>
      <path d="M140 482q3 3 7 2M151 488q3 2 7 0M147 462C146 472 148 482 152 489M157.4 462C159 474 162 486 165 494M196 440C192 456 186 470 179 482" fill="none" stroke="#3A2014" stroke-opacity=".45" stroke-width=".9" stroke-linecap="round"/>
      <path d="M157 460C159 474 163 486 165.6 494C167 499 172.4 499 173 495C172.4 486 170.4 472 169.4 460Z" fill="${SKIN}"/>
      <path d="M196 438C192 456 186 470 178.6 482C176 487 180.4 491.6 184 489C191 479 200 464 207 446Z" fill="${SKIN}"/>
      <path d="M200 442C196 456 190 468 184 478" fill="none" stroke="${SKIN_HI}" stroke-opacity=".6" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M158 464C160 474 163 482 165 488" fill="none" stroke="${SKIN_HI}" stroke-opacity=".45" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M176 426C186 424 196 424 202 428" fill="none" stroke="${SKIN_HI}" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
      <path d="M146 454C152 458 160 462 168 462M162 478h5" fill="none" stroke="#3A2014" stroke-opacity=".45" stroke-width="1.1" stroke-linecap="round"/>
      <ellipse cx="169.6" cy="494.4" rx="2.6" ry="3.6" transform="rotate(-12 169.6 494.4)" fill="${NAIL}"/>
      <ellipse cx="181.4" cy="486.6" rx="2.6" ry="3.4" transform="rotate(34 181.4 486.6)" fill="${NAIL}"/>
    </g>

    <g id="ht-sparkles">
      <g class="ht-spark"><g transform="translate(200 524)">${sparkle('#FFF3C9', 0.9)}</g></g>
      <g class="ht-spark"><g transform="translate(211 510)">${sparkle('#FFD6EC', 0.6)}</g></g>
      <g class="ht-spark"><g transform="translate(184 512)">${sparkle('#C4A1FF', 0.5)}</g></g>
    </g>

    <g id="ht-pill">
      <g transform="translate(112 374)">
        <rect x="-82" y="-21" width="164" height="42" rx="21" fill="url(#htPillG)"/>
        <rect x="-82" y="-21" width="164" height="42" rx="21" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6"/>
        <path d="M14 21L26 21L34 32Z" fill="#B24FD6"/>
        <text x="0" y="6" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" style="font-family:var(--font-sans)">&#10003; Repaired &#9825;</text>
      </g>
    </g>
  </g>
</svg>`;
}
