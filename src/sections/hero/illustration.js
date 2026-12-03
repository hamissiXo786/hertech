import { esc } from '../../lib/html.js';

// Flat-vector technician scene. Everything lives in one labelled <svg>.
// Default markup is the "repaired" pose (screen on, pill and sparkles visible),
// so no-JS and reduced-motion visitors get a finished frame. JS only drives the loop.

// Arms and hands keep their original palette.
const SKIN = '#7B4A31';
const SKIN_SH = '#5A3323';
const SKIN_HI = '#A06A4B';

// Face palette: warm deep brown base, shadow and highlight tones.
const F_BASE = '#77472D';
const F_SH = '#4A2A18';
const F_HI = '#9A6444';
const LASH = '#170B07';
const BROW = '#21130C';

const lerp = (a, b, t) => a + (b - a) * t;
const n1 = (v) => (Math.round(v * 10) / 10).toString();

// ---- Head model -------------------------------------------------------------
// The cranium is an ellipsoid turned toward the viewer's left (yaw) and tipped
// down toward the phone (pitch), projected orthographically into head-local
// SVG space. The cornrows are laid on it as straight-back rows, so they follow
// the skull's curve and converge at the ponytail.
const D = Math.PI / 180;
const YAW = 27 * D;
const PITCH = 14 * D;
// a/b/c: half width, height, depth; o: centre offset (the cranium sits back from the face)
const SK = { a: 60, b: 72, c: 80, o: [2, 2, -10], cx: 304, cy: 162 };
const cy_ = Math.cos(YAW);
const sy_ = Math.sin(YAW);
const cp_ = Math.cos(PITCH);
const sp_ = Math.sin(PITCH);

// rotate a 3D vector (x right, y up, z toward viewer) into view space
function rot([x, y, z]) {
  const x1 = x * cy_ - z * sy_;
  const z1 = x * sy_ + z * cy_;
  return [x1, y * cp_ - z1 * sp_, y * sp_ + z1 * cp_];
}
const toScreen = (v) => {
  const [x, y, z] = rot(v.map((c, i) => c + SK.o[i]));
  return [SK.cx + x, SK.cy - y, z];
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((c) => c / l);
};

// Hairline: where each row starts (degrees from the forward axis, over the top).
const hairStart = (u) => 25 - 30 * u * u;
// Rows draw together toward the ponytail at the back of the head.
const gather = (s) => {
  const t = Math.min(1, Math.max(0, (s - 100) / 115));
  return 1 - 0.45 * t * t * (3 - 2 * t);
};

function rowPoint(u, s) {
  const { a, b, c } = SK;
  const x = a * u * gather(s);
  const r = Math.sqrt(Math.max(0, 1 - (x / a) ** 2));
  return [x, b * r * Math.sin(s * D), c * r * Math.cos(s * D)];
}
const visible = ([x, y, z]) => rot([x / SK.a ** 2, y / SK.b ** 2, z / SK.c ** 2]);

// Projected outline of the cranium (orthographic projection of an ellipsoid is an ellipse).
function skullEllipse() {
  const { a, b, c } = SK;
  const cols = [rot([a, 0, 0]), rot([0, b, 0]), rot([0, 0, c])];
  const q = [cols.map((v) => v[0]), cols.map((v) => -v[1])];
  const sxx = q[0].reduce((t, v) => t + v * v, 0);
  const syy = q[1].reduce((t, v) => t + v * v, 0);
  const sxy = q[0].reduce((t, v, i) => t + v * q[1][i], 0);
  const tr = sxx + syy;
  const det = sxx * syy - sxy * sxy;
  const l1 = tr / 2 + Math.sqrt((tr * tr) / 4 - det);
  const l2 = tr / 2 - Math.sqrt((tr * tr) / 4 - det);
  const ang = Math.atan2(l1 - sxx, sxy) / D;
  const [x, y] = toScreen([0, 0, 0]);
  return { x, y, rx: Math.sqrt(l1), ry: Math.sqrt(l2), ang };
}

// Front hairline traced from the row starts, in screen space.
function hairline() {
  const pts = [];
  for (let u = -1; u <= 0.86; u += 0.05) {
    const p = rowPoint(u, hairStart(u));
    if (visible(p)[2] > 0) pts.push(toScreen(p));
  }
  return pts;
}

// One braid: a chain of plait segments (<use> of a symbol) mapped onto the skull
// with an affine matrix, so each plait foreshortens with the surface.
function braidRow(u, step = 6.4, width = 8.6) {
  const s0 = hairStart(u);
  const uses = [];
  const line = [];
  const hi = [];
  let acc = step * 0.5;
  let prev = rowPoint(u, s0);
  for (let s = s0 + 0.5; s < 215; s += 0.5) {
    const p = rowPoint(u, s);
    acc += Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]);
    prev = p;
    if (acc < step) continue;
    acc = 0;
    const n = visible(p);
    const facing = n[2] / Math.hypot(...n);
    if (facing < 0.14) continue;
    const t = norm(rowPoint(u, s + 0.5).map((v, i) => v - rowPoint(u, s - 0.5)[i]));
    const k = norm(cross([p[0] / SK.a ** 2, p[1] / SK.b ** 2, p[2] / SK.c ** 2], t));
    const grow = Math.min(1, 0.3 + ((s - s0) / 20) * 0.7);
    const w = width * grow;
    const A = rot(t.map((v) => v * step));
    let K = rot(k.map((v) => v * w));
    // keep each plait's lit side toward the upper right
    if (K[1] + K[0] * 0.4 > 0) K = K.map((v) => -v);
    const [X, Y] = toScreen(p);
    uses.push(`<use href="#ht-pl" transform="matrix(${n1(A[0])} ${n1(-A[1])} ${n1(K[0])} ${n1(-K[1])} ${n1(X)} ${n1(Y)})"/>`);
    if (s - s0 > 9) line.push(`${n1(X)} ${n1(Y)}`);
    hi.push(`${n1(X - K[0] * 0.22)} ${n1(Y + K[1] * 0.22)}`);
  }
  return { uses: uses.join(''), line: line.join(' '), hi: hi.join(' ') };
}

function cornrows() {
  // rows evenly spaced over the scalp's cross-section (u = sin of the angle from the midline)
  const n = 13;
  const uAt = (t) => Math.sin(lerp(-58, 66, t) * D);
  const rows = [];
  const parts = [];
  for (let i = 0; i < n; i += 1) {
    rows.push(braidRow(uAt(i / (n - 1))));
    if (i < n - 1) {
      // scalp parting halfway to the next row
      const um = uAt((i + 0.5) / (n - 1));
      const pts = [];
      for (let s = hairStart(um); s < 215; s += 9) {
        const p = rowPoint(um, s);
        if (visible(p)[2] > 0) pts.push(toScreen(p).slice(0, 2).map(n1).join(' '));
      }
      if (pts.length > 1) parts.push(`M${pts.join('L')}`);
    }
  }
  const under = rows.map((r) => `<polyline points="${r.line}"/>`).join('');
  const plaits = rows.map((r) => r.uses).join('');
  const lites = rows.map((r) => `<polyline points="${r.hi}"/>`).join('');
  return { under, plaits, lites, parts: parts.join('') };
}

// A flat braid along a cubic Bezier: dark core plus a chain of plaits.
function chain(P, w0, w1, step = 5.6) {
  const at = (t) =>
    [0, 1].map((k) => {
      const m = 1 - t;
      return m * m * m * P[0][k] + 3 * m * m * t * P[1][k] + 3 * m * t * t * P[2][k] + t * t * t * P[3][k];
    });
  const out = [];
  const line = [];
  let acc = step;
  let prev = at(0);
  for (let t = 0.005; t <= 1.0001; t += 0.005) {
    const q = at(t);
    acc += Math.hypot(q[0] - prev[0], q[1] - prev[1]);
    const a = Math.atan2(q[1] - prev[1], q[0] - prev[0]);
    prev = q;
    if (acc < step) continue;
    acc = 0;
    const w = lerp(w0, w1, t);
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    line.push(`${n1(q[0])} ${n1(q[1])}`);
    out.push(`<use href="#ht-pl" transform="matrix(${n1(ca * step)} ${n1(sa * step)} ${n1(sa * w)} ${n1(-ca * w)} ${n1(q[0])} ${n1(q[1])})"/>`);
  }
  return `<polyline points="${line.join(' ')}" fill="none" stroke="#0E0712" stroke-width="${n1(w0 * 0.78)}" stroke-linecap="round" stroke-linejoin="round"/>${out.join('')}`;
}

// Braided ponytail: three plaited braids hanging from a violet tie.
function tail() {
  const braids = [-8, 0, 8]
    .map((dx) => chain([[378 + dx * 0.3, 260], [404 + dx, 282], [410 + dx, 322], [398 + dx, 358]], 8.6, 7.4))
    .join('');
  return `${braids}<ellipse cx="381" cy="265" rx="7" ry="10" fill="#8B5CF6" transform="rotate(-38 381 265)"/><path d="M377 259q4 1 6 6" fill="none" stroke="#C4A1FF" stroke-width="1.4" stroke-linecap="round"/>`;
}

// Head-local geometry (before the head's roll toward the phone).
const FACE =
  'M262 112C254 122 249.6 138 247.8 151C246.8 157 244.6 162 243.2 166C242.2 171 244 176 246 182C247.4 186 246.2 189.5 245.6 193C245 198 244.6 203 245.4 208C245.6 214 246.4 226 248.6 238C249.8 244 251.2 250 254.4 255.4C257 261 261 267 267.4 271.6C271.4 274.6 275 276 279 276C290 276.4 302 273.4 314 266.6C323 260.6 330 253 335 245C339 238 344 232 349 226C356 224 364 222 370 214L374 160L330 108Z';
const EYE_N = 'M283.5 199.8C289 198.2 298 197.8 305 198.4C307.6 198.6 309.6 199 311 199.6C306 201.6 299 202.4 292 202.1C288 201.8 285.4 201 283.5 199.8Z';
const EYE_F = 'M269.5 198.2C266 196.4 261 195 257 194.6C255.6 194.5 254.6 194.6 253.8 195C256 197.4 260.5 198.8 264.5 199C266.5 199 268.2 198.8 269.5 198.2Z';
const NECK_D = 'M308 296C305 312 302 328 294 346C316 356 340 352 354 334C353 316 357 296 367 264L370 232L330 238Z';
// Place the head on the neck: drop, a slight roll toward the phone, and scale about the neck.
const HEAD_POSE = 'translate(0 23) rotate(-4 330 262) translate(330 262) scale(1.08) translate(-330 -262)';

function headDefs() {
  const sk = skullEllipse();
  const hl = hairline();
  const hairClip = `M${hl.map((p) => `${n1(p[0])} ${n1(p[1])}`).join('L')}L340 174L343.5 184L348 177L357 171L366 175L371 189L372 214L376 236L384 254L444 262L444 40L200 40L200 ${n1(hl[0][1])}Z`;
  return {
    sk,
    defs: `
    <path id="ht-hl" d="M${hl.map((p) => `${n1(p[0])} ${n1(p[1])}`).join('L')}L340 174L343.5 184"/>
    <symbol id="ht-pl" overflow="visible">
      <path d="M-.62-.5C0-.56.5-.26.66 0C.2.03-.42-.1-.62-.5ZM-.62.5C0 .56.5.26.66 0C.2-.03-.42.1-.62.5Z" fill="#150C1B"/>
      <path d="M-.42-.4C-.02-.42.32-.24.46-.1C.12-.12-.22-.2-.42-.4Z" fill="#6A5084" fill-opacity=".75"/>
      <path d="M-.4.36C-.06.36.26.22.4.1C.12.12-.2.2-.4.36Z" fill="#3B2B4B" fill-opacity=".7"/>
    </symbol>
    <clipPath id="ht-hairClip"><path d="${hairClip}"/></clipPath>
    <clipPath id="ht-faceClip"><path d="${FACE}"/></clipPath>
    <clipPath id="ht-eyeN"><path d="${EYE_N}"/></clipPath>
    <clipPath id="ht-eyeF"><path d="${EYE_F}"/></clipPath>
    <linearGradient id="ht-skin" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5E351F"/><stop offset=".3" stop-color="${F_BASE}"/><stop offset=".8" stop-color="#7A4A2E"/><stop offset="1" stop-color="#6A3D25"/></linearGradient>
    <radialGradient id="ht-sh"><stop offset="0" stop-color="${F_SH}" stop-opacity=".9"/><stop offset="1" stop-color="${F_SH}" stop-opacity="0"/></radialGradient>
    <radialGradient id="ht-hi"><stop offset="0" stop-color="${F_HI}" stop-opacity=".8"/><stop offset="1" stop-color="${F_HI}" stop-opacity="0"/></radialGradient>
    <radialGradient id="ht-iris" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#5A2E17"/><stop offset=".7" stop-color="#2E160A"/><stop offset="1" stop-color="#140904"/></radialGradient>
    <linearGradient id="ht-lipU" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6E3338"/><stop offset="1" stop-color="#7A3B3F"/></linearGradient>
    <linearGradient id="ht-lipL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#84434A"/><stop offset=".55" stop-color="#9C5258"/><stop offset="1" stop-color="#8A464C"/></linearGradient>
    <radialGradient id="ht-blush"><stop offset="0" stop-color="#C0585A" stop-opacity=".22"/><stop offset="1" stop-color="#C0585A" stop-opacity="0"/></radialGradient>
    <radialGradient id="ht-gold" cx="35%" cy="35%" r="70%"><stop offset="0" stop-color="#FFF0B8"/><stop offset=".5" stop-color="#E8B448"/><stop offset="1" stop-color="#9C6A1C"/></radialGradient>
    <linearGradient id="ht-scalp" gradientUnits="userSpaceOnUse" x1="0" y1="172" x2="30" y2="96"><stop offset="0" stop-color="#694129"/><stop offset=".3" stop-color="#4E2E1F"/><stop offset="1" stop-color="#24141A"/></linearGradient>
    <linearGradient id="ht-neck" gradientUnits="userSpaceOnUse" x1="298" y1="0" x2="362" y2="0"><stop offset="0" stop-color="#5E3621"/><stop offset=".35" stop-color="#70432A"/><stop offset=".72" stop-color="#77472D"/><stop offset="1" stop-color="#4C2B19"/></linearGradient>
    <filter id="ht-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.5"/></filter>`,
  };
}

function headArt(h) {
  const { sk } = h;
  const r = cornrows();
  return `
        <!-- skin -->
        <path d="${FACE}" fill="url(#ht-skin)"/>
        <g clip-path="url(#ht-faceClip)">
          <ellipse cx="236" cy="212" rx="20" ry="86" fill="url(#ht-sh)"/>
          <ellipse cx="312" cy="273" rx="50" ry="11" transform="rotate(-34 312 273)" fill="url(#ht-sh)"/>
          <ellipse cx="324" cy="234" rx="18" ry="9" transform="rotate(-32 324 234)" fill="url(#ht-sh)" opacity=".5"/>
          <ellipse cx="338" cy="192" rx="14" ry="26" fill="url(#ht-sh)" opacity=".35"/>
          <ellipse cx="342" cy="232" rx="13" ry="26" transform="rotate(-12 342 232)" fill="url(#ht-sh)" opacity=".45"/>
          <ellipse cx="297" cy="197" rx="17" ry="7" fill="url(#ht-sh)" opacity=".4"/>
          <ellipse cx="261" cy="195" rx="11" ry="7" fill="url(#ht-sh)" opacity=".45"/>
          <ellipse cx="290" cy="246" rx="3.5" ry="8" transform="rotate(-25 290 246)" fill="url(#ht-sh)" opacity=".35"/>
          <ellipse cx="292" cy="160" rx="30" ry="16" fill="url(#ht-hi)" opacity=".7"/>
          <ellipse cx="313" cy="211" rx="15" ry="6" transform="rotate(-18 313 211)" fill="url(#ht-hi)"/>
          <ellipse cx="249" cy="206" rx="5" ry="9" fill="url(#ht-hi)" opacity=".4"/>
          <ellipse cx="276" cy="269" rx="8" ry="4.5" fill="url(#ht-hi)"/>
          <ellipse cx="302" cy="225" rx="14" ry="9" fill="url(#ht-blush)"/>
          <ellipse cx="300" cy="220" rx="9" ry="5" fill="url(#ht-hi)" opacity=".5"/>
          <ellipse cx="282" cy="216" rx="4" ry="12" fill="url(#ht-sh)" opacity=".35"/>
          <ellipse cx="268.6" cy="213" rx="2.6" ry="14" transform="rotate(14 268.6 213)" fill="url(#ht-sh)" opacity=".75"/>
          <ellipse cx="271" cy="241" rx="11" ry="3.4" fill="url(#ht-sh)" opacity=".7"/>
          <ellipse cx="274.6" cy="263.6" rx="9" ry="2.8" fill="url(#ht-sh)" opacity=".7"/>
          <!-- rim light from the violet room glow, and the screen's pink from below -->
          <path d="M247.8 151C246.8 157 244.6 162 243.2 166C242.2 171 244 176 246 182C247.4 186 246.2 189.5 245.6 193C245 198 244.6 203 245.4 208C245.6 214 246.4 226 248.6 238C249.8 244 251.2 250 254.4 255.4C257 261 261 267 267.4 271.6" fill="none" stroke="#C99BFF" stroke-opacity=".45" stroke-width="2.6"/>
          <path d="M262 268.6C268 273.6 273 276.6 282 276.6C296 275.6 318 262.6 335 245" fill="none" stroke="#FF7CC8" stroke-opacity=".2" stroke-width="2.4"/>
        </g>
        <!-- brows -->
        <path d="M281.4 191.8C282.6 187.6 290 185 298 184.2C304.6 183.7 311.4 185.4 318.4 189.6C311.6 187.8 305 187.6 298.6 188.2C291 188.8 285.6 190 281.4 191.8Z" fill="${BROW}"/>
        <path d="M267.2 190C265 186 260.5 183.6 256 182.8C253.4 182.4 250.6 182.9 248.6 184.4C251.5 184.6 254 185.4 256.5 186.1C260.5 187.2 264 188.4 267.2 190Z" fill="${BROW}"/>
        <path d="M283 191l.8-3M285.2 190.4l1-3.2M287.6 189.8l1.2-3" stroke="${BROW}" stroke-width=".8" stroke-linecap="round"/>
        <!-- far eye, partly behind the bridge -->
        <path d="${EYE_F}" fill="#D4BFB3"/>
        <g clip-path="url(#ht-eyeF)">
          <ellipse cx="262.8" cy="199.8" rx="4" ry="4.8" fill="url(#ht-iris)"/>
          <circle cx="263" cy="200.4" r="1.7" fill="#0B0503"/>
          <path d="M270 198C266 196 260 194.6 254 195.2" fill="none" stroke="#2A160D" stroke-opacity=".5" stroke-width="2"/>
        </g>
        <circle cx="264.4" cy="197.6" r=".55" fill="#fff" fill-opacity=".85"/>
        <path d="M270 198.4C266 196 260.5 194.3 256.5 194C255 193.9 253.4 194.2 252 194.8C254 195 255.5 195.3 257 195.5C261.5 196.1 266 197.2 270 198.4Z" fill="${LASH}"/>
        <path d="M254.6 194.6q-1.8 1.2-2.6 2.8M257 195q-1.4 1.4-1.8 3M259.6 195.4q-1 1.4-1.2 3" fill="none" stroke="${LASH}" stroke-width=".75" stroke-linecap="round"/>
        <path d="M269 195C265 192 259.5 190.2 255.5 190.2C254 190.2 253 190.8 252.2 191.6" fill="none" stroke="${F_SH}" stroke-opacity=".6" stroke-width="1"/>
        <path d="M268.5 199C265 200.2 259 200 254.6 196" fill="none" stroke="#3A1F12" stroke-opacity=".5" stroke-width=".8"/>
        <!-- near eye: heavy lid, gaze lowered to the phone -->
        <path d="${EYE_N}" fill="#DCC8BC"/>
        <g clip-path="url(#ht-eyeN)">
          <ellipse cx="297.6" cy="202.6" rx="5.8" ry="5.8" fill="url(#ht-iris)"/>
          <circle cx="297.8" cy="203.2" r="2.4" fill="#0B0503"/>
          <path d="M284 200C290 198 300 197.6 311 199.4" fill="none" stroke="#2A160D" stroke-opacity=".5" stroke-width="2.4"/>
        </g>
        <circle cx="300.2" cy="199.9" r=".8" fill="#fff" fill-opacity=".9"/>
        <path d="M282.4 200.2C288.5 197 297.5 196.2 305 196.8C308.8 197.1 311.8 198.2 314 200C310.6 199.6 307.4 199.4 305 199.3C297.5 199 288.5 199.4 282.4 200.2Z" fill="${LASH}"/>
        <path d="M300 198.9q.8 2 .9 3.6M303.4 199q1.2 1.8 1.6 3.8M306.6 199.2q1.6 1.6 2.6 3.8M309.6 199.5q2 1.4 3.4 3.2M312.2 199.9q1.8.9 3.4 2.2" fill="none" stroke="${LASH}" stroke-width=".8" stroke-linecap="round"/>
        <path d="M283 196.4C288.5 192.4 297 191.2 304 191.8C308 192.2 311.2 194 312.8 196.6" fill="none" stroke="${F_SH}" stroke-opacity=".65" stroke-width="1.1"/>
        <ellipse cx="298" cy="194.6" rx="9" ry="1.6" fill="${F_HI}" opacity=".35"/>
        <path d="M284.5 200.6C289 202.6 298 203.2 305 201.8C307.5 201.2 309.5 200.4 311 199.6" fill="none" stroke="#3A1F12" stroke-opacity=".55" stroke-width=".9"/>
        <path d="M287 203.6C293 205.6 301 205.6 307 203" fill="none" stroke="${F_HI}" stroke-opacity=".35" stroke-width="1.2"/>
        <!-- eyelids for the blink: they grow down from the upper lash line -->
        <g transform="rotate(3.8 297.5 197.6)"><g id="ht-eyelids" opacity="0"><g transform="rotate(-3.8 297.5 197.6)">
          <path d="M282.2 199.6C288 196.6 297 196 305 196.6C308.6 196.9 311.6 198 313.4 199.6C308 203 300 204.4 292 204C288 203.6 285 202.4 282.2 199.6Z" fill="${F_BASE}"/>
          <path d="M283.4 201C289 203.6 299 204.4 306 202.8C308.6 202 310.6 201 312.4 199.8" fill="none" stroke="${LASH}" stroke-width="1.3" stroke-linecap="round"/>
          <path d="M270.6 198.4C266 195.6 260 193.8 255.6 193.4C254 193.3 252.6 193.7 251.4 194.6C254 198.4 259.6 200.8 264.6 200.8C267 200.8 269 200 270.6 198.4Z" fill="${F_BASE}"/>
          <path d="M269.6 199.8C265.6 201.4 259 201.2 253 195.8" fill="none" stroke="${LASH}" stroke-width="1.1" stroke-linecap="round"/>
        </g></g></g>
        <!-- nose: soft bridge shadow on the far side, rounded tip, broad nostril wings -->
        <path d="M273.4 209C272.8 215 271.4 220 269.2 225" fill="none" stroke="${F_HI}" stroke-opacity=".32" stroke-width="2.2" stroke-linecap="round"/>
        <g transform="translate(0 -1.6)">
        <ellipse cx="266.4" cy="231" rx="7" ry="6.2" fill="url(#ht-hi)" opacity=".75"/>
        <ellipse cx="267.6" cy="228.6" rx="2" ry="1.4" fill="#B27C5A" opacity=".5"/>
        <ellipse cx="267" cy="237.4" rx="6" ry="2.2" fill="url(#ht-sh)" opacity=".8"/>
        <path d="M261.4 229.6C258.8 231.4 258.2 234.8 260.2 237" fill="none" stroke="${F_SH}" stroke-opacity=".45" stroke-width="1.1" stroke-linecap="round"/>
        <path d="M280.2 229C285.4 228.4 289.4 231.6 289.4 235.8C289.4 237.6 288.8 239 287.6 240" fill="none" stroke="${F_SH}" stroke-opacity=".5" stroke-width="1.3" stroke-linecap="round"/>
        <ellipse cx="284" cy="231.4" rx="3.2" ry="2" fill="${F_HI}" opacity=".4"/>
        <path d="M268 238.2C271 240.6 276 241.2 280.2 239.6C277 237.2 272 236.6 268 238.2Z" fill="#2B140B"/>
        <path d="M259.6 236.4C261.4 237.8 263.2 237.8 264.6 236.9C263 235.8 261.2 235.7 259.6 236.4Z" fill="#2B140B" opacity=".7"/>
        </g>
        <!-- lips: calm, softly closed -->
        <path d="M267.6 239.6L273.6 239.6C274.8 241.2 275.8 242.2 276.6 242.8L270.2 244.6L266.2 243.2C266.8 242.2 267.2 241 267.6 239.6Z" fill="${F_SH}" opacity=".18"/>
        <g transform="translate(-.4 -2)">
        <path d="M259.5 251C261.6 248.4 264 245.8 266.6 245.2C268.4 244.9 269.4 246.4 270.6 246.6C272 245.8 274.4 244.6 277.2 244.8C282.6 245.4 287.4 249.2 291 253.4C287 253.4 283 253.2 279 253.6C276 254 273.6 254.6 271.4 254.4C266.4 254 262.6 252.8 259.5 251Z" fill="url(#ht-lipU)"/>
        <path d="M260.4 251.6C264 253.4 268 254.4 271.4 254.8C274 255 277 254.2 280 254C284 253.8 287.6 253.8 290.4 253.8C287.6 259.4 281.6 263.6 273.8 263.8C266.4 263.8 262.2 258.4 260.4 251.6Z" fill="url(#ht-lipL)"/>
        <ellipse cx="274.5" cy="258.2" rx="5" ry="1.4" transform="rotate(4 274.5 258.2)" fill="#D08A91" opacity=".4"/>
        <path d="M259 251C263 253 267.6 254.6 271.4 254.6C275 254.6 278 253.8 281 253.8C285 253.6 289 253.6 292 253.2" fill="none" stroke="#4A1C22" stroke-width="1.1" stroke-linecap="round"/>
        <path d="M277.2 245C282.6 245.6 287.2 249 290.6 252.6" fill="none" stroke="${F_HI}" stroke-opacity=".3" stroke-width=".8"/>
        <path d="M291.6 253.4c1.6-.3 2.6-1.4 3-2.6" fill="none" stroke="${F_SH}" stroke-opacity=".45" stroke-width="1.1" stroke-linecap="round"/>
        </g>
        <!-- cornrows -->
        <g clip-path="url(#ht-hairClip)">
          <ellipse cx="${n1(sk.x)}" cy="${n1(sk.y)}" rx="${n1(sk.rx)}" ry="${n1(sk.ry)}" transform="rotate(${n1(sk.ang)} ${n1(sk.x)} ${n1(sk.y)})" fill="url(#ht-scalp)"/>
          <path d="${r.parts}" fill="none" stroke="#8A5A40" stroke-opacity=".55" stroke-width="1.2" stroke-linejoin="round"/>
          <g fill="none" stroke="#0E0712" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round">${r.under}</g>
          ${r.plaits}
        </g>
        <!-- soft hairline edge and baby hairs at the temples -->
        <g fill="none" stroke-linecap="round" stroke-linejoin="round"><use href="#ht-hl" stroke="#3A2117" stroke-opacity=".22" stroke-width="5"/><use href="#ht-hl" stroke="#2A1712" stroke-opacity=".35" stroke-width="2"/></g>
        <path d="M247 161q2-4 5-5.4M250 158q1.6-3.4 4.6-4.6M332.4 172.4q2.6 1.6 3.2 5M335.6 172q2.4 2 2.6 5.4M338.6 174.6q1.6 2.6 1.4 6" fill="none" stroke="#1C0F12" stroke-opacity=".7" stroke-width=".7" stroke-linecap="round"/>
        <!-- the lowest row sweeps behind the ear to the nape -->
        ${chain([[350, 171], [366, 172], [374, 196], [375.5, 243]], 6.4, 8.2, 5.2)}
        <!-- near ear with a gold stud -->
        <path d="M349.5 180C351 175 356 172.5 360.5 173.5C365.5 175 367.5 181 366.8 188C366 196 363 202 361 208C359 214 358.5 220 354.5 224.5C351.5 227.5 347.5 226 347.2 221.5C347 217.5 349 214 348.4 209C347.8 203 347.6 186 349.5 180Z" fill="#6E4129"/>
        <path d="M351.5 181C354 177 360 176.5 362.6 181C364.4 185 363.6 192 361.6 197.5C360 202 358.6 206 357.8 210" fill="none" stroke="${F_SH}" stroke-opacity=".8" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M352.6 194C355.8 192.6 358.6 195.6 358.2 200.6C357.8 205 356 209.6 352.8 210.4C351 207 350.6 198.6 352.6 194Z" fill="#3A1F12" opacity=".8"/>
        <path d="M354 185.5C357.8 186 360 190 359.4 195" fill="none" stroke="${F_HI}" stroke-opacity=".55" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M349.4 203.4C351.4 204 351.8 207 350.2 208.6" fill="none" stroke="${F_HI}" stroke-opacity=".5" stroke-width="1.1" stroke-linecap="round"/>
        <circle cx="351.4" cy="220" r="2.6" fill="url(#ht-gold)"/>
        <circle cx="350.6" cy="219.2" r=".8" fill="#FFF6D6"/>`;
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
  const h = headDefs();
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
    ${h.defs}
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
      <!-- braided ponytail hanging behind the neck -->
      <g id="ht-tail">${tail()}</g>

      <!-- torso: black crew-neck sweatshirt -->
      <path d="M194 600L198 396C198 354 226 330 272 322L350 320C412 326 460 352 466 404L476 600Z" fill="url(#htShirt)"/>
      <path d="M236 340C262 330 300 326 330 328" fill="none" stroke="#5B4A78" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M232 410C238 450 236 520 232 590M420 400C426 460 430 520 436 590" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>
      <!-- neck: a shaded cylinder under the jaw -->
      <path id="ht-neckShape" d="${NECK_D}" fill="url(#ht-neck)"/>
      <clipPath id="ht-neckClip"><use href="#ht-neckShape"/></clipPath>
      <g clip-path="url(#ht-neckClip)">
      <path d="M288 302C306 302 326 288 337 272L349 252L358 254C358 278 346 312 314 328C304 330 292 318 288 302Z" fill="#2A160C" opacity=".62" filter="url(#ht-soft)"/>
      <path d="M350 262C344 284 330 310 318 334" fill="none" stroke="${F_HI}" stroke-opacity=".12" stroke-width="7" stroke-linecap="round"/>
        <path d="M272 334C290 348 326 352 352 334" fill="none" stroke="#2A160C" stroke-opacity=".45" stroke-width="6"/>
      </g>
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
      <g id="ht-head"><g transform="${HEAD_POSE}">${headArt(h)}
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
      <path d="M424 360L470 446L420 490" fill="none" stroke="url(#htSleeve)" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M420 490L396 504" fill="none" stroke="url(#htSleeve)" stroke-width="34" stroke-linecap="round"/>
      <path d="M432 374L462 428" fill="none" stroke="#5B4A78" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M458 432Q450 440 448 452M452 462Q440 462 432 470" fill="none" stroke="#000" stroke-opacity=".4" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M462 438Q456 446 454 454" fill="none" stroke="#6B5A88" stroke-opacity=".4" stroke-width="1.6" stroke-linecap="round"/>
      <!-- cuff -->
      <path d="M417 507L399 487" stroke="#3A2D4F" stroke-width="11" stroke-linecap="round"/>
      <path d="M413 504L397 487M417 502L402 485" stroke="#6B5A88" stroke-opacity=".6" stroke-width="1.2"/>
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
      <path d="M240 360L180 448L220 490" fill="none" stroke="url(#htSleeve)" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M220 490L228 496" fill="none" stroke="url(#htSleeve)" stroke-width="34" stroke-linecap="round"/>
      <path d="M232 374L194 430" fill="none" stroke="#5B4A78" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M190 436Q200 440 202 452M200 462Q212 462 220 470" fill="none" stroke="#000" stroke-opacity=".4" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M186 440Q194 444 197 452" fill="none" stroke="#6B5A88" stroke-opacity=".4" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M211 499L229 481" stroke="#3A2D4F" stroke-width="11" stroke-linecap="round"/>
      <path d="M214 500L232 484M209 496L227 478" stroke="#6B5A88" stroke-opacity=".6" stroke-width="1.2"/>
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
