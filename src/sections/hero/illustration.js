import { esc } from '../../lib/html.js';

// Flat-vector technician scene. Everything lives in one labelled <svg>.
// Default markup is the "repaired" pose (screen on, pill and sparkles visible),
// so no-JS and reduced-motion visitors get a finished frame. JS only drives the loop.

const SKIN = '#7B4A31';
const SKIN_SH = '#5A3323';
const SKIN_HI = '#A06A4B';
const HAIR = '#140C1E';

const lerp = (a, b, t) => a + (b - a) * t;

// Cornrow rows: parallel curves from the hairline sweeping back to the nape.
function braids() {
  const rows = [];
  const n = 11;
  for (let i = 0; i < n; i += 1) {
    const t = i / (n - 1);
    const sx = lerp(250, 322, t);
    const sy = lerp(190, 92, t);
    const ex = lerp(356, 404, t);
    const ey = lerp(262, 196, t);
    const cx = lerp(268, 372, t) + 6;
    const cy = lerp(118, 70, t) - 6;
    rows.push(`M${sx.toFixed(1)} ${sy.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
  }
  const dark = rows.map((d) => `<path d="${d}" stroke="${HAIR}" stroke-width="6.4"/>`).join('');
  const lite = rows
    .map((d, i) => `<path d="${d}" transform="translate(-1.4 -1.6)" stroke="#6D5890" stroke-opacity="${0.5 - (i % 3) * 0.1}" stroke-width="1.3"/>`)
    .join('');
  const gaps = rows.map((d) => `<path d="${d}" transform="translate(4.2 2.4)" stroke="#2B2040" stroke-width="1.2"/>`).join('');
  return { dark, lite, gaps };
}

const heart = (fill, s = 1) =>
  `<path transform="scale(${s})" d="M0 9C-16 -3 -10 -17 0 -8C10 -17 16 -3 0 9Z" fill="${fill}"/>`;
const sparkle = (fill, s = 1) =>
  `<path transform="scale(${s})" d="M0 -12C1.4 -4 4 -1.4 12 0C4 1.4 1.4 4 0 12C-1.4 4 -4 1.4 -12 0C-4 -1.4 -1.4 -4 0 -12Z" fill="${fill}"/>`;

function decor() {
  const pieces = [
    { x: 92, y: 168, depth: 1.2, dur: 5.2, el: heart('url(#htHeart)', 1.5) },
    { x: 512, y: 214, depth: 0.7, dur: 6.4, el: heart('#FF8AC9', 1) },
    { x: 118, y: 86, depth: 1.6, dur: 4.6, el: sparkle('#FFD6EC', 1.2) },
    { x: 540, y: 332, depth: 1.0, dur: 5.8, el: sparkle('#E7C9FF', 0.9) },
    { x: 56, y: 330, depth: 0.5, dur: 6.8, el: sparkle('#C4A1FF', 0.8) },
    { x: 472, y: 118, depth: 1.4, dur: 5.5, el: sparkle('#FFFFFF', 0.7) },
    {
      x: 500,
      y: 70,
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

function matGrid() {
  let d = '';
  for (let x = 100; x <= 500; x += 28) d += `M${x} 440V590`;
  for (let y = 456; y <= 580; y += 22) d += `M70 ${y}H520`;
  return d;
}

export function renderIllustration(site) {
  const b = braids();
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
    <linearGradient id="htChair" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2A1A47"/><stop offset="1" stop-color="#150C26"/></linearGradient>
    <linearGradient id="htFrame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E7E1F2"/><stop offset="1" stop-color="#9A91AE"/></linearGradient>
    <linearGradient id="htBoard" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4B3490"/><stop offset="1" stop-color="#2B1D58"/></linearGradient>
    <linearGradient id="htBatt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9E4F3"/><stop offset="1" stop-color="#B9B0CC"/></linearGradient>
    <linearGradient id="htScreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF6FC0"/><stop offset=".5" stop-color="#A855F7"/><stop offset="1" stop-color="#5B21B6"/></linearGradient>
    <linearGradient id="htPillG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF3DA5"/><stop offset="1" stop-color="#8B5CF6"/></linearGradient>
    <linearGradient id="htRose" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6C3B1"/><stop offset="1" stop-color="#C77D6C"/></linearGradient>
    <linearGradient id="htHandle" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#A06BFF"/><stop offset="1" stop-color="#6D28D9"/></linearGradient>
    <radialGradient id="htScreenGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FF6FC0" stop-opacity=".55"/><stop offset="1" stop-color="#FF6FC0" stop-opacity="0"/></radialGradient>
    <clipPath id="htHairClip"><path d="M246 198C234 128 272 90 322 90C382 90 414 142 404 204C402 236 392 258 372 272C366 276 358 270 354 258C358 226 350 192 322 160C292 150 264 162 254 182C250 190 248 194 246 198Z"/></clipPath>
    <clipPath id="htMatClip"><path d="M122 446L470 442L510 574L82 580Z"/></clipPath>
  </defs>

  <g id="ht-scene">
    <circle cx="300" cy="290" r="300" fill="url(#htGlow)"/>
    <g id="ht-decor">${decor()}</g>

    <!-- chair back -->
    <g>
      <path d="M452 270C494 262 548 276 556 320L566 540L440 560Z" fill="url(#htChair)"/>
      <path d="M462 276C496 272 536 282 544 312" fill="none" stroke="#6D4CB0" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
    </g>

    <g id="ht-girl">
      <!-- braid tail hanging behind the neck -->
      <g id="ht-tail">
        <path d="M368 262C396 282 402 318 392 352" fill="none" stroke="${HAIR}" stroke-width="26" stroke-linecap="round"/>
        <path d="M368 262C396 282 402 318 392 352" fill="none" stroke="#4C3A6E" stroke-opacity=".6" stroke-width="2" stroke-linecap="round" transform="translate(-5 -1)"/>
        <path d="M368 262C396 282 402 318 392 352" fill="none" stroke="#2B2040" stroke-width="1.2" stroke-dasharray="5 6" stroke-linecap="round" transform="translate(4 0)"/>
      </g>

      <!-- torso: black crew-neck sweatshirt -->
      <path d="M194 600L198 396C198 354 226 330 272 322L350 320C412 326 460 352 466 404L476 600Z" fill="url(#htShirt)"/>
      <path d="M236 340C262 330 300 326 330 328" fill="none" stroke="#5B4A78" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M232 410C238 450 236 520 232 590M420 400C426 460 430 520 436 590" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>
      <!-- neck -->
      <path d="M278 232L336 232L342 322C322 340 296 340 272 322Z" fill="${SKIN_SH}"/>
      <path d="M278 232L318 232L322 318C304 326 288 322 274 314Z" fill="${SKIN}"/>
      <ellipse cx="305" cy="262" rx="40" ry="20" fill="#3E2216" opacity=".55"/>
      <!-- collar rib -->
      <path d="M262 322C282 350 328 356 354 324C358 338 346 362 308 366C270 366 254 346 262 322Z" fill="#241A33"/>
      <path d="M262 322C282 350 328 356 354 324" fill="none" stroke="#5B4A78" stroke-opacity=".7" stroke-width="2.2" stroke-linecap="round"/>
      <!-- chest logo -->
      <g id="ht-logo" transform="translate(290 392)">
        <g transform="translate(0 -13) scale(.82)">
          <path d="M0 0H9a5 5 0 1 1 10 0H28V9a5 5 0 1 1 0 10V28H19a5 5 0 1 0-10 0H0V19a5 5 0 1 0 0-10Z" fill="#8B5CF6"/>
          <path d="M0 0H9a5 5 0 1 1 10 0H28V9a5 5 0 1 1 0 10V28H19a5 5 0 1 0-10 0H0V19a5 5 0 1 0 0-10Z" fill="none" stroke="#C4A1FF" stroke-width="1.6"/>
          <path d="M3 3H9a5 5 0 1 1 10 0H25" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.4" stroke-linecap="round"/>
        </g>
        <text x="27" y="7" font-size="21" textLength="62" lengthAdjust="spacingAndGlyphs" fill="#fff" style="font-family:var(--font-script);font-weight:700">${brand}</text>
      </g>

      <!-- head -->
      <g id="ht-head"><g transform="translate(-6 24) rotate(-9 300 282)">
        <!-- ear -->
        <ellipse cx="350" cy="216" rx="10" ry="16" fill="${SKIN_SH}"/>
        <path d="M349 207C354 210 354 222 348 226" fill="none" stroke="#3E2216" stroke-width="2" stroke-linecap="round"/>
        <!-- face -->
        <path d="M252 150C250 176 244 196 246 212C238 220 236 232 246 238C246 246 250 252 256 258C264 276 288 288 314 280C340 270 354 246 356 214L358 150Z" fill="url(#htSkin)"/>
        <!-- jaw/cheek shading -->
        <path d="M304 284C334 276 354 254 356 214C350 244 330 266 300 270Z" fill="${SKIN_SH}" opacity=".35"/>
        <ellipse cx="274" cy="190" rx="22" ry="12" fill="${SKIN_HI}" opacity=".5" transform="rotate(-18 274 190)"/>
        <ellipse cx="282" cy="236" rx="15" ry="10" fill="${SKIN_HI}" opacity=".45"/>
        <ellipse cx="296" cy="240" rx="13" ry="8" fill="#FF3DA5" opacity=".14"/>
        <!-- brows -->
        <path d="M254 191Q266 184 281 188" fill="none" stroke="#1C100B" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M298 186Q313 179 330 186" fill="none" stroke="#1C100B" stroke-width="3.4" stroke-linecap="round"/>
        <!-- eyes looking down -->
        <path d="M259 205Q269 198 280 205Q270 213 259 205Z" fill="#F3EAE4"/>
        <path d="M300 203Q314 195 329 203Q314 212 300 203Z" fill="#F3EAE4"/>
        <ellipse cx="270" cy="207.2" rx="3.6" ry="3.2" fill="#2A1409"/>
        <ellipse cx="313" cy="205.6" rx="4.2" ry="3.6" fill="#2A1409"/>
        <circle cx="269" cy="206.2" r="1" fill="#fff" opacity=".8"/><circle cx="312" cy="204.6" r="1.1" fill="#fff" opacity=".8"/>
        <g id="ht-eyelids" opacity="0">
          <ellipse cx="269" cy="206" rx="13" ry="8" fill="${SKIN}"/>
          <ellipse cx="314" cy="205" rx="16" ry="8" fill="${SKIN}"/>
        </g>
        <path d="M258 205Q268 199 281 205M299 203Q313 195 329 203" fill="none" stroke="#1C100B" stroke-width="3" stroke-linecap="round"/>
        <path d="M259 205l-3 3M263 208l-3 4M327 203l4 3M323 207l3 4M319 209l2 4" fill="none" stroke="#1C100B" stroke-width="1.8" stroke-linecap="round"/>
        <!-- nose -->
        <path d="M264 214C262 220 258 225 253 230" fill="none" stroke="${SKIN_SH}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
        <path d="M246 228C250 236 258 238 264 234C262 230 256 232 252 230" fill="${SKIN_SH}" opacity=".75"/>
        <path d="M252 232q4 3 8 1" fill="none" stroke="#2A150D" stroke-width="2" stroke-linecap="round"/>
        <circle cx="249" cy="226" r="3" fill="${SKIN_HI}" opacity=".6"/>
        <!-- mouth -->
        <path d="M256 256C262 251 270 252 276 255C282 252 290 253 294 257C288 266 270 268 256 256Z" fill="#6E2C3F"/>
        <path d="M258 256C264 253 270 254 276 256C282 254 288 254 292 257" fill="none" stroke="#3E1623" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M262 262C268 265 278 265 284 262" fill="none" stroke="#E58AA6" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>
        <!-- hair -->
        <path d="M246 198C234 128 272 90 322 90C382 90 414 142 404 204C402 236 392 258 372 272C366 276 358 270 354 258C358 226 350 192 322 160C292 150 264 162 254 182C250 190 248 194 246 198Z" fill="#241833"/>
        <g clip-path="url(#htHairClip)" fill="none" stroke-linecap="round">
          ${b.dark}
          ${b.gaps}
          ${b.lite}
          <path d="M252 168Q290 112 330 92" stroke="#8D78B3" stroke-opacity=".7" stroke-width="2.2"/>
          <path d="M252 170Q290 118 330 96" stroke="#000" stroke-opacity=".35" stroke-width="1.6" transform="translate(3 3)"/>
        </g>
        <path d="M250 190C248 170 256 164 268 160" fill="none" stroke="#3B2C55" stroke-width="2" stroke-linecap="round" opacity=".8"/>
        <!-- gold stud -->
        <circle cx="347" cy="231" r="4.2" fill="#F5C45A"/>
        <circle cx="345.8" cy="229.8" r="1.4" fill="#FFF3C9"/>
      </g></g>
    </g>

    <!-- desk -->
    <g id="ht-desk">
      <ellipse cx="300" cy="590" rx="270" ry="22" fill="#000" opacity=".28"/>
      <rect x="36" y="428" width="528" height="160" rx="30" fill="url(#htDesk)"/>
      <path d="M62 429.5H538" stroke="#C4A1FF" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>
      <path d="M122 446L470 442L510 574L82 580Z" fill="url(#htMat)" stroke="#EBDDFF" stroke-width="5" stroke-linejoin="round"/>
      <g clip-path="url(#htMatClip)"><path d="${matGrid()}" stroke="#fff" stroke-opacity=".28" stroke-width="1.2" fill="none"/></g>
      <!-- parts tray and loose screws -->
      <g>
        <rect x="408" y="520" width="58" height="34" rx="9" fill="#5B21B6" stroke="#E7D5FF" stroke-width="2" transform="rotate(-3 437 537)"/>
        <circle cx="424" cy="536" r="4" fill="#F5C45A"/><circle cx="438" cy="538" r="3.2" fill="#E2E0EA"/><circle cx="451" cy="535" r="3.6" fill="#F5C45A"/>
        <circle cx="116" cy="540" r="3.4" fill="#F5C45A"/><circle cx="130" cy="552" r="2.8" fill="#2B1D58"/>
      </g>
    </g>

    <!-- phone: open, display hinged up -->
    <g id="ht-phone">
      <path d="M176 506L356 502L364 570L168 574Z" fill="#000" opacity=".25" transform="translate(4 8)"/>
      <!-- display flap -->
      <g id="ht-flap">
        <path d="M188 494L346 490L338 424L198 428Z" fill="#0F0818" stroke="#CFC6E0" stroke-width="5" stroke-linejoin="round"/>
        <g id="ht-phone-screen">
          <path d="M194 490L340 486L333 431L203 434Z" fill="url(#htScreen)"/>
          <path d="M203 434L333 431L330 448L200 452Z" fill="#fff" opacity=".12"/>
          <circle cx="268" cy="462" r="13" fill="#fff" fill-opacity=".92"/>
          <path d="M261 462l5 5l9-10" fill="none" stroke="#8B1FA6" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="254" y="476" width="28" height="3.2" rx="1.6" fill="#fff" fill-opacity=".7"/>
        </g>
      </g>
      <!-- body -->
      <rect x="176" y="496" width="188" height="74" rx="14" fill="url(#htFrame)" transform="rotate(-1.4 270 533)"/>
      <rect x="182" y="502" width="176" height="62" rx="10" fill="#1A1030" transform="rotate(-1.4 270 533)"/>
      <g transform="rotate(-1.4 270 533)">
        <path d="M186 506H262V526H238V560H186Z" fill="url(#htBoard)" stroke="#8B5CF6" stroke-opacity=".6" stroke-width="1.4" stroke-linejoin="round"/>
        <rect x="196" y="513" width="22" height="18" rx="3" fill="#7A6AA6"/><rect x="199" y="516" width="16" height="12" rx="2" fill="#3C2E6B"/>
        <rect x="224" y="512" width="12" height="10" rx="2" fill="#B9A9E0"/>
        <rect x="196" y="538" width="14" height="10" rx="2" fill="#9C8BC9"/><rect x="216" y="544" width="10" height="8" rx="2" fill="#7A6AA6"/>
        <circle cx="242" cy="542" r="9" fill="#14091F" stroke="#C4A1FF" stroke-width="1.6"/><circle cx="242" cy="542" r="4.2" fill="#3B2B72"/>
        <path d="M190 556H232M234 514H258M262 520H268" stroke="#F5C45A" stroke-opacity=".7" stroke-width="1.3" fill="none" stroke-linecap="round"/>
        <rect x="266" y="506" width="88" height="52" rx="7" fill="url(#htBatt)"/>
        <rect x="266" y="506" width="88" height="14" rx="7" fill="#fff" opacity=".35"/>
        <rect x="278" y="526" width="48" height="4" rx="2" fill="#8B5CF6" opacity=".7"/><rect x="278" y="535" width="34" height="3" rx="1.5" fill="#8B7FA6" opacity=".7"/>
        <path d="M338 524l-6 10h6l-4 10l10-13h-6l4-7Z" fill="#FF3DA5"/>
        <path d="M262 518H268M262 548H268" stroke="#F5C45A" stroke-width="3" stroke-linecap="round"/>
        <circle cx="190" cy="510" r="2.2" fill="#F5C45A"/><circle cx="256" cy="552" r="2.2" fill="#F5C45A"/><circle cx="352" cy="560" r="2.2" fill="#F5C45A"/>
      </g>
      <ellipse id="ht-screen-glow" cx="268" cy="458" rx="120" ry="60" fill="url(#htScreenGlow)"/>
    </g>

    <!-- left arm (viewer's right): steadies the phone, rose-gold watch -->
    <g id="ht-arm-left">
      <path d="M428 360L482 452L418 494" fill="none" stroke="url(#htSleeve)" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M418 494L392 506" fill="none" stroke="url(#htSleeve)" stroke-width="34" stroke-linecap="round"/>
      <path d="M440 372L486 446" fill="none" stroke="#5B4A78" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round"/>
      <!-- cuff -->
      <path d="M404 484L394 516" stroke="#3A2D4F" stroke-width="12" stroke-linecap="round"/>
      <!-- wrist + watch -->
      <path d="M388 500L372 510" fill="none" stroke="${SKIN}" stroke-width="30" stroke-linecap="round"/>
      <g transform="rotate(-26 382 504)">
        <rect x="372" y="488" width="18" height="34" rx="6" fill="url(#htRose)" stroke="#9C5547" stroke-width="1.2"/>
        <circle cx="381" cy="505" r="9.4" fill="#2A1830" stroke="#F6C3B1" stroke-width="2.4"/>
        <path d="M381 505V499M381 505l4 2" stroke="#F6C3B1" stroke-width="1.5" stroke-linecap="round"/>
      </g>
      <!-- hand pressing the phone -->
      <path d="M382 502C370 494 352 498 346 510C342 522 352 532 368 530C380 528 388 514 382 502Z" fill="url(#htSkin)"/>
      <path d="M350 508L330 506M350 517L328 520M354 526L336 534" fill="none" stroke="${SKIN}" stroke-width="9.5" stroke-linecap="round"/>
      <path d="M350 504L333 502M350 513L331 516" fill="none" stroke="${SKIN_HI}" stroke-opacity=".6" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M372 498C364 496 358 500 356 506" fill="none" stroke="${SKIN_HI}" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>
    </g>

    <!-- right arm (viewer's left): precision screwdriver -->
    <g id="ht-arm-right">
      <path d="M236 358L122 452L204 486" fill="none" stroke="url(#htSleeve)" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M204 486L226 494" fill="none" stroke="url(#htSleeve)" stroke-width="34" stroke-linecap="round"/>
      <path d="M222 372L132 444" fill="none" stroke="#5B4A78" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M222 482L228 504" stroke="#3A2D4F" stroke-width="12" stroke-linecap="round"/>
      <g id="ht-driver">
        <path d="M222 474L252 500" stroke="url(#htHandle)" stroke-width="15" stroke-linecap="round"/>
        <path d="M226 472L250 493" stroke="#fff" stroke-opacity=".38" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M252 500L296 534" stroke="#D5D0E0" stroke-width="4" stroke-linecap="round"/>
        <path d="M294 532L301 538" stroke="#8D85A0" stroke-width="2.8" stroke-linecap="round"/>
      </g>
      <!-- hand -->
      <path d="M226 490C236 482 254 486 260 498C264 510 254 520 240 518C226 514 220 498 226 490Z" fill="url(#htSkin)"/>
      <path d="M254 496L274 508M256 504L270 520M250 510L262 524" fill="none" stroke="${SKIN}" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M252 493L268 503" fill="none" stroke="${SKIN_HI}" stroke-opacity=".7" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M232 488L248 494" fill="none" stroke="${SKIN_HI}" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>
      <path d="M246 508C250 512 256 514 262 514" fill="none" stroke="${SKIN_SH}" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/>
    </g>

    <g id="ht-sparkles">
      <g class="ht-spark"><g transform="translate(304 526)">${sparkle('#FFF3C9', 1)}</g></g>
      <g class="ht-spark"><g transform="translate(320 508)">${sparkle('#FFD6EC', 0.7)}</g></g>
      <g class="ht-spark"><g transform="translate(290 510)">${sparkle('#C4A1FF', 0.55)}</g></g>
    </g>

    <g id="ht-pill">
      <g transform="translate(150 362)">
        <rect x="-82" y="-21" width="164" height="42" rx="21" fill="url(#htPillG)"/>
        <rect x="-82" y="-21" width="164" height="42" rx="21" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6"/>
        <path d="M-6 21L6 21L10 31Z" fill="#B24FD6"/>
        <text x="0" y="6" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" style="font-family:var(--font-sans)">&#10003; Repaired &#9825;</text>
      </g>
    </g>
  </g>
</svg>`;
}
