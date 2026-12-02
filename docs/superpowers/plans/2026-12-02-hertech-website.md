# HerTech Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Model:** the client asked that implementer subagents run on **Sonnet** (`model: "sonnet"`). Planning and review are done by the controller.

**Goal:** Build the HerTech (a division of iDigital Domain) one-page cellphone-repair marketing site: dark-first, purple/black/white + magenta accent, with a scroll-driven exploding-phone hero and a WhatsApp booking ticket, as a static Vite build for Netlify.

**Architecture:** Vite (vanilla JS). Every page section lives in `src/sections/<name>/` as a `template.js` (pure function `site → HTML string`), a `style.css`, and a `script.js` (`init()`). A small Vite plugin renders all templates **at build time** into `index.html`, so all content is static HTML. All business data lives in `src/config.js`. GSAP + ScrollTrigger drives motion.

**Tech Stack:** Node 22, Vite ^8, GSAP ^3.15 (+ ScrollTrigger), lucide-static (icons), sharp (image optimisation script), Vitest (unit), @playwright/test 1.63.0 (e2e), plain CSS custom properties.

**Spec:** `docs/superpowers/specs/2026-12-02-hertech-website-design.md` (read it; it carries the visual intent this plan does not repeat).

## Global Constraints

- Colour tokens exactly: `--ink #0B0710`, `--ink-2 #151020`, `--purple-900 #2A0A4A`, `--purple-700 #3B0A6B`, `--purple-400 #8B5CF6`, `--white #FFFFFF`, `--paper #F6F3FA`, `--muted #A79DB8`, `--accent #FF3DA5`. Small contrast tweaks allowed; body text must meet WCAG AA.
- Fonts (Google Fonts): **Manrope** 400–800 (headings + body), **Fraunces** italic (the accent word ending each headline, coloured `--accent`), **JetBrains Mono** (eyebrows, timeline, ticket number).
- Dark-first: sections on `--ink`; only `services` and `care` use the light `--paper` theme (`.section--light`).
- Headline pattern: last word(s) wrapped in `<em class="accent">`. Small uppercase mono eyebrow above each section heading.
- Wordmark: `HerTech` + `<span class="dot">.</span>` (dot in `--accent`); "a division of iDigital Domain" beneath it in hero and footer.
- No framework, no Tailwind, no WebGL/Three.js, no backend. All content present in built HTML (works with JS disabled).
- Only `transform` and `opacity` are animated. Every animation has a `prefers-reduced-motion: reduce` static fallback.
- Brand names in the ticker are styled **text**, never trademark logos.
- Do not copy Lesedi's markup, class names, or copy text verbatim.
- Must look intentional from 360px to 1920px; **no horizontal scroll at any width**.
- Every must-replace value in `src/config.js` sits on a line ending with `// PLACEHOLDER`. Prices are the literal string `R___`, never invented figures.
- Built page includes `<meta name="robots" content="noindex, nofollow">` while `site.launch.noindex` is `true`.
- Do not run `playwright install`; Chromium is preinstalled under `/opt/pw-browsers`.
- Each task touches only the files listed for it. Section tasks never edit `src/config.js`, `src/main.js`, `index.html`, or shared `src/lib/*`. If a section genuinely needs a config change, stop and report it.
- Every commit message ends with these two lines:
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
  `Claude-Session: https://claude.ai/code/session_01MLPxqayoyDHVQWdhYTSC3D`

## Review Focus

1. **Booking text with `&`, `#`, `?`, newlines or emoji** must survive into the WhatsApp message intact (owned by Task 8: `whatsappUrl` round-trip test).
2. **HTML typed into the booking form** (e.g. `<img src=x onerror=alert(1)>`) must show as literal text on the ticket, never execute (Task 8 e2e).
3. **A 360px-wide phone** must never get horizontal scroll from any section (Task 10 e2e across the whole page; each section task checks its own section at 360px).
4. **JavaScript disabled or slow** must still show all headings and content: `.reveal` hides content only when `<html class="js">` is set (Task 1 e2e).
5. **Reduced-motion users** get the exploded phone as a static labelled diagram with no pinning (Task 2 e2e).

---

## File Structure

```
index.html                     skeleton: <!-- head --> and <!-- section:NAME --> markers (Task 1)
vite.config.js                 registers assemble() plugin (Task 1)
build/assemble.js              Vite plugin: renders head + sections into index.html (Task 1)
src/config.js                  `site` object — ALL business data and copy lists (Task 1)
src/head.js                    renderHead(site): meta, OG, JSON-LD, fonts, favicon (Task 1)
src/main.js                    imports all CSS + calls every section init() (Task 1)
src/styles/tokens.css          colour/type/space/radius tokens (Task 1)
src/styles/base.css            reset, typography, shared utility classes (Task 1)
src/lib/html.js                esc(), html`` tagged template (Task 1)
src/lib/icons.js               icon(name) → inline SVG string (Task 1)
src/lib/img.js                 picture(key, opts) → <picture> or placeholder frame (Task 1)
src/lib/motion.js              gsap, ScrollTrigger, prefersReducedMotion(), initReveal() (Task 1)
src/sections/registry.js       ordered list of {name, render} (Task 1)
src/sections/<name>/template.js|style.css|script.js   one folder per section (stubs in Task 1)
scripts/optimize-images.js     raw jpg → public/img/<key>-{640,1280}.{webp,jpg} (Task 3)
scripts/check-launch.js        fails while placeholders remain (Task 10)
public/img/                    optimised images (Task 3)
tests/unit/*.test.js           Vitest
tests/e2e/*.spec.js            Playwright, against `vite preview`
PLACEHOLDERS.md, netlify.toml, README.md
```

Section names, root elements and ids (fixed; registry order = page order):

| name | root element / id | built in |
|---|---|---|
| nav | `<header class="nav">` | Task 2 |
| hero | `<section id="top">` | Task 2 |
| stats | `<section id="stats">` | Task 4 |
| brands | `<section id="brands">` | Task 4 |
| bench | `<section id="process">` | Task 5 |
| services | `<section id="services">` (light) | Task 6 |
| damage | `<section id="results">` | Task 6 |
| why | `<section id="why">` | Task 4 |
| reviews | `<section id="reviews">` | Task 4 |
| accessories | `<section id="accessories">` | Task 7 |
| care | `<section id="care">` (light) | Task 7 |
| book | `<section id="book">` | Task 8 |
| visit | `<section id="visit">` | Task 9 |
| footer | `<footer class="footer">` | Task 9 |
| mobilebar | `<div class="mobilebar">` | Task 9 |

---

### Task 1: Foundation (scaffold, tokens, assembler, config, stubs)

**Files:**
- Create: `package.json`, `vite.config.js`, `build/assemble.js`, `index.html`, `netlify.toml`, `.gitignore`, `vitest.config.js`, `playwright.config.js`
- Create: `src/config.js`, `src/head.js`, `src/main.js`, `src/styles/tokens.css`, `src/styles/base.css`
- Create: `src/lib/html.js`, `src/lib/icons.js`, `src/lib/img.js`, `src/lib/motion.js`
- Create: `src/sections/registry.js` and, for **every** section in the table above, stub `template.js`, `style.css` (empty), `script.js` (`export function init() {}`)
- Test: `tests/unit/lib.test.js`, `tests/unit/assemble.test.js`, `tests/e2e/foundation.spec.js`

**Interfaces:**
- Produces:
  - `src/config.js`: `export const site` with exactly these keys (copy written in the spec's tone; South African context, Rands, "cellphone"):
    - `name: 'HerTech'`, `parent: 'iDigital Domain'`, `tagline: 'a division of iDigital Domain'`
    - `phoneDisplay: '000 000 0000'`, `phoneTel: '+27000000000'`, `whatsapp: '27000000000'` (all `// PLACEHOLDER`)
    - `address: { street: '123 Placeholder Street', suburb: 'Your Suburb', city: 'City', postcode: '0000', country: 'ZA' }` (`// PLACEHOLDER`), `mapQuery: string` (`// PLACEHOLDER`)
    - `hours: Array<{ days: string, time: string }>` (3 rows, `// PLACEHOLDER`)
    - `warrantyDays: 90` (`// PLACEHOLDER`)
    - `stats: Array<{ value: string, label: string }>`: `2,000+` Phones repaired, `8` Years on the bench, `90-day` Repair warranty, `4.9★` Average rating (each `// PLACEHOLDER`)
    - `brands: string[]`: Samsung, iPhone, Huawei, Xiaomi, Oppo, Vivo, Hisense, Tecno, Nokia, Motorola
    - `services: Array<{ id, title, blurb, icon, priceFrom: 'R___' }>` — 8, in order: screen "Cracked screens", backglass "Back glass", battery "Batteries", port "Charging ports", water "Water damage", camera "Cameras & lenses", audio "Sound & mic", software "Software issues". `icon` is a Lucide kebab name.
    - `issues: Array<{ id, label }>` for the booking select: screen Cracked screen, backglass Back glass, battery Battery, port Charging port, water Water damage, camera Camera, audio Speaker or mic, software Software problem, other Something else
    - `times: Array<{ id, label }>`: morning Morning, midday Midday, afternoon Afternoon
    - `damage: Array<{ img, title, caption }>` — 6, `img` keys: `damage-screen`, `damage-back`, `damage-shattered`, `damage-water`, `damage-board`, `damage-trio`
    - `why: Array<{ icon, title, body }>` — 4: warranty, quality parts, honest diagnosis first, woman-owned
    - `reviews: Array<{ name, suburb, rating: 1–5, quote }>` — 6 (each `// PLACEHOLDER`)
    - `accessories: Array<{ icon, label }>`: Back covers, Screen protectors, Power banks, Chargers & cables, Earphones, Earbuds, Headphones, Ask what's in stock
    - `careTips: Array<{ title, body }>` — 10 practical tips (screen protector, raised-edge case, 20–80% charging, proper charger, heat, water: power off and no rice, clean port gently, update software, back up, warning signs incl. swollen battery)
    - `bench: Array<{ stage, at, img, label }>` — 5 stages Drop-off (0h), Diagnose (0h30), Parts (1h), Fix (1h30–2h30), Quality check (2h45); `img` keys `bench-dropoff`, `bench-parts`, `bench-check` (or `null`)
    - `images: Record<key, { alt: string, credit: { author: string, url: string } | null }>` for every image key above plus `accessories`, `technician`, `og`
    - `launch: { noindex: true }`
  - `src/lib/html.js`: `esc(value: unknown): string` (escapes `& < > " '`); `html(strings, ...values): string` — tagged template that joins arrays and does **not** escape (callers `esc()` user/config text).
  - `src/lib/icons.js`: `icon(name: string, opts?: { size?: number, className?: string }): string` — inline SVG from `lucide-static`, `aria-hidden="true"`; throws on unknown name.
  - `src/lib/img.js`: `picture(key: string, opts?: { sizes?: string, className?: string, eager?: boolean }): string`. If `public/img/<key>-1280.jpg` exists → `<picture>` with webp srcset `/img/<key>-640.webp 640w, /img/<key>-1280.webp 1280w`, `<img src="/img/<key>-1280.jpg" alt=site.images[key].alt loading="lazy|eager" decoding="async" width="1280" height>`. Otherwise → `<div class="ph-frame" role="img" aria-label="…"><span>Photo: {alt}</span></div>`.
  - `src/lib/motion.js`: exports `gsap`, `ScrollTrigger` (registered), `prefersReducedMotion(): boolean`, `initReveal(): void` (animates every `.reveal` element in on scroll; no-op under reduced motion).
  - `build/assemble.js`: `export function assemble(): import('vite').Plugin` — `transformIndexHtml` replaces `<!-- head -->` with `renderHead(site)` and `<!-- section:NAME -->` with that section's `render(site)`; throws `Unknown section: NAME` for an unregistered marker.
  - `src/sections/registry.js`: `export const sections: Array<{ name: string, render: (site) => string }>` in table order.
  - Each section `template.js`: `export default function render(site): string` — one root element with the table's id. Stub renders `<section id="…" data-stub><div class="container"><p class="eyebrow">{name}</p></div></section>` (nav/footer/mobilebar stubs use their own root element).
  - Each section `script.js`: `export function init(): void`.
  - Shared CSS classes in `base.css` that sections use: `.container` (max ~1280px, 16px side gutter on mobile), `.section`, `.section--light`, `.eyebrow`, `.h-display`, `.h2`, `.lead`, `em.accent`, `.btn`, `.btn--primary` (accent bg), `.btn--ghost`, `.btn--light`, `.card`, `.chip`, `.reveal`, `.ph-frame`, `.visually-hidden`, `.wordmark`. `html { scroll-behavior: smooth; scroll-padding-top: <nav height> }` (disabled under reduced motion); visible `:focus-visible` ring in `--purple-400`.
  - `index.html`: `<html lang="en-ZA">`, inline `<script>document.documentElement.classList.add('js')</script>` in head, `<!-- head -->`, skip link to `#main`, `<!-- section:nav -->`, `<main id="main">` containing hero…visit markers, then footer and mobilebar markers, `<script type="module" src="/src/main.js">`.
  - `package.json` scripts: `dev`, `build` (`vite build`), `preview` (`vite preview --port 4173 --strictPort`), `test` (`vitest run`), `e2e` (`playwright test --trace off`), `images` (Task 3), `check:launch` (Task 10).
  - `playwright.config.js`: `testDir: tests/e2e`, `webServer: { command: 'npm run build && npm run preview', port: 4173, reuseExistingServer: true }`, projects `desktop` (1440×900) and `mobile` (390×844).
  - `netlify.toml`: `command = "npm run build"`, `publish = "dist"`.

- [ ] **Step 1:** `npm init -y`, install deps: `vite@^8 gsap@^3.15 lucide-static` and dev `vitest @playwright/test@1.63.0 sharp`. Set `"type": "module"`. Add `.gitignore` (`node_modules`, `dist`, `test-results`, `playwright-report`).
- [ ] **Step 2: Write failing unit tests** in `tests/unit/lib.test.js`:
  - `esc('<a href="x">&\'</a>')` → `'&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;'`
  - `html` joins arrays: ``html`<ul>${['<li>a</li>','<li>b</li>']}</ul>` `` → `'<ul><li>a</li><li>b</li></ul>'`
  - `icon('smartphone')` contains `<svg` and `aria-hidden="true"`; `icon('nope')` throws
  - `picture('does-not-exist')` contains `class="ph-frame"` and `role="img"`
  - every `site.services[i].icon`, `site.why[i].icon`, `site.accessories[i].icon` resolves via `icon()` without throwing
  - every image key referenced in `site.damage`, `site.bench`, plus `accessories`, `technician`, `og` has an entry in `site.images` with non-empty `alt`
- [ ] **Step 3: Write failing assemble tests** in `tests/unit/assemble.test.js`: calling the plugin's `transformIndexHtml` on `'<!-- head --><!-- section:hero -->'` returns a string containing `id="top"` and `<title>`; on `'<!-- section:bogus -->'` it throws `Unknown section: bogus`; registry names equal the table order exactly.
- [ ] **Step 4:** Run `npx vitest run` → FAIL (modules missing).
- [ ] **Step 5:** Implement config, libs, head, assembler, registry, stubs, tokens, base CSS, index.html, main.js (imports `tokens.css`, `base.css`, every section `style.css`, then on `DOMContentLoaded` calls every section `init()` and `initReveal()`). `renderHead(site)` emits: title "HerTech | Cellphone Repairs — a division of iDigital Domain", meta description, `robots noindex,nofollow` when `site.launch.noindex` (with comment "Remove on launch day"), `theme-color #0B0710`, OG title/description/image `/img/og-1280.jpg`, `MobilePhoneStore` JSON-LD from config, SVG data-URI favicon (italic "H" on `#3B0A6B`), Google Fonts preconnect + stylesheet for the three families.
- [ ] **Step 6:** Run `npx vitest run` → PASS.
- [ ] **Step 7: Write e2e** `tests/e2e/foundation.spec.js`:
  - page loads with **zero console errors**; title contains "HerTech"; `meta[name=robots]` content is `noindex, nofollow`
  - every id in the table exists exactly once
  - **(Review Focus 4)** with `javaScriptEnabled: false`, every `.reveal` element present on the page has computed `opacity` `1`
- [ ] **Step 8:** Run `npm run e2e` → PASS on both projects. Run `npm run build` → `dist/index.html` contains `id="services"` (static HTML check).
- [ ] **Step 9:** Commit `feat: scaffold HerTech site foundation`.

---

### Task 2: Nav + exploding-phone hero

**Files:**
- Modify (replace stubs): `src/sections/nav/*`, `src/sections/hero/*`
- Test: `tests/e2e/hero.spec.js`

**Interfaces:**
- Consumes: `site`, `esc`, `html`, `icon`, `gsap`, `ScrollTrigger`, `prefersReducedMotion` (Task 1).
- Produces: `.nav` sets `aria-current="true"` on the link whose section is in view; mobile menu button `.nav__toggle[aria-expanded]`. Hero phone root `.phone` with layer children `.phone__layer[data-part]` where `data-part ∈ {glass, display, frame, board, battery, camera, back}` and labels `.phone__label[data-for]` for `glass, board, battery, camera, back, port` (`port` points at the bottom edge of `frame`). Class `.phone.is-exploded` = final exploded state (used by reduced motion).

- [ ] **Step 1: Write failing e2e** `tests/e2e/hero.spec.js`:
  - nav contains links to `#services #results #accessories #care #book #visit`, a `tel:+27000000000` link and a "Book a repair" link to `#book`
  - at 390px, `.nav__toggle` toggles `aria-expanded` and the menu; Escape closes it and returns focus to the toggle
  - hero `h1` text matches `/Fixed by\s*her\./i`; hero has a link to `#book` and a `https://wa.me/27000000000` link; a chip contains "90-day"
  - `.phone__layer` count is 7; `.phone__label` count is 6
  - normal motion: after `window.scrollTo(0, innerHeight * 0.8)` and 600ms, computed `transform` of `[data-part=back]` ≠ its value at scroll 0
  - **(Review Focus 5)** with `reducedMotion: 'reduce'`: `.phone` has class `is-exploded`, all 6 labels visible, and the hero section has no `.pin-spacer` parent
  - at 360px, `document.documentElement.scrollWidth <= innerWidth`
- [ ] **Step 2:** Run `npx playwright test hero` → FAIL.
- [ ] **Step 3:** Build the nav: floating dark glass pill (backdrop blur), wordmark, links, phone, accent "Book a repair" button; collapses to toggle + sheet under 900px; active-link via `IntersectionObserver`.
- [ ] **Step 4:** Build the hero. Headline `Fixed by <em class="accent">her.</em>` (h-display, ~120px desktop via `clamp`), sub-copy "Android and iPhone repairs by HerTech, a division of iDigital Domain.", CTAs (Book a repair → `#book`; WhatsApp us → `wa.me`), chip `${site.warrantyDays}-day repair warranty`. Phone built from CSS/inline SVG layers in a `perspective` container; the glass layer shows a lock screen (time, "HerTech" notification "Your phone is repaired ✓"). Purple/magenta radial glow behind the phone; idle float on load.
- [ ] **Step 5:** Hero `init()`: `gsap.matchMedia()` — desktop: pin hero `end: '+=120%'`, scrub layers apart on `z`/`y` with slight `rotateX/rotateY`, fade labels + leader lines in; mobile (<768px): shorter pin (`+=80%`) and smaller offsets; reduced motion: add `is-exploded`, no ScrollTrigger. Whether parts reassemble at the end is your call.
- [ ] **Step 6:** Run `npx playwright test hero` → PASS. Take 1440 and 390 screenshots of the hero at scroll 0 and mid-pin into `test-results/review/` for the controller's design checkpoint.
- [ ] **Step 7:** Commit `feat: nav and exploding-phone hero`.

---

### Task 3: Placeholder images (parallel with Task 2)

**Files:**
- Create: `scripts/optimize-images.js`, `assets-src/*.jpg` (raw downloads), `public/img/*`
- Modify: `src/config.js` — **only** the `images[*].credit` values (the single exception to the config rule)
- Test: `tests/unit/images.test.js`

**Interfaces:**
- Consumes: image keys + alts from `site.images` (Task 1).
- Produces: for every key in `site.images`: `public/img/<key>-640.webp`, `-1280.webp`, `-1280.jpg` (and `og-1280.jpg` cropped 1200×630). `picture()` then emits real `<picture>` elements automatically.
- `optimize-images.js`: `node scripts/optimize-images.js` reads `assets-src/<key>.jpg`, uses sharp to write the three outputs (quality ~78, `withoutEnlargement`), skips keys with no source file.

- [ ] **Step 1: Write failing test** `tests/unit/images.test.js`: for every key in `site.images`, either all three output files exist **and** `credit` is non-null with `author` and `url`, or none exist (placeholder frame) — never a partial set.
- [ ] **Step 2:** Run `npx vitest run tests/unit/images.test.js` → PASS trivially (no outputs yet). It guards against partial output in Step 5.
- [ ] **Step 3:** Find royalty-free photos (Unsplash or Pexels licence) matching each alt: damaged screens/back glass, water-damaged phone, logic board, three phones, tools/parts at a bench, phone accessories, a technician's hands at a repair bench. Prefer dark, moody, purple-compatible shots. Download into `assets-src/<key>.jpg` via their direct image URLs. Record author + photo page URL in `site.images[key].credit`. If a fitting photo can't be found for a key, leave it as a placeholder frame.
- [ ] **Step 4:** Implement and run `npm run images` (`node scripts/optimize-images.js`).
- [ ] **Step 5:** Run `npx vitest run tests/unit/images.test.js` → PASS. Total `public/img` size < 3 MB.
- [ ] **Step 6:** Commit `feat: placeholder imagery`.

---

### ⛔ Checkpoint: design review with the client

Controller runs `npm run build && npm run preview`, screenshots nav + hero (desktop 1440 at deviceScaleFactor 2, mobile 390) and the image set, checks them against the spec's anti-goals, and **shows the client before Tasks 4–9 start**. Changes to tokens/base/hero requested here are made before parallel work begins.

---

Tasks 4–9 are independent and may run in parallel. Each touches only its own section folders and its own test file.

### Task 4: Trust sections — stats, brands, why, reviews

**Files:** `src/sections/{stats,brands,why,reviews}/*`; Test: `tests/e2e/trust.spec.js`

**Interfaces:** Consumes `site.stats`, `site.brands`, `site.why`, `site.reviews`, `site.warrantyDays`, `icon`, `gsap`.

- [ ] **Step 1: Write failing e2e:** `#stats` shows one item per `site.stats` (4) with values; `#brands` has the heading "Cracked, dead or soaked, we repair every major brand" and all 10 brand names as text (duplicated marquee copies marked `aria-hidden="true"`, so accessible names appear once); `#why` has 4 cards and a badge containing `90-day`; `#reviews` has 6 cards, each with `aria-label` like "5 out of 5 stars"; each section has no horizontal overflow at 360px.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Stats: big numbers count up on enter (static under reduced motion; final values always in HTML). Brands: infinite CSS marquee, paused under reduced motion. Why: 2×2 grid with a large circular warranty badge. Reviews: card grid / horizontal scroll-snap on mobile. Layouts must handle any item count.
- [ ] **Step 4:** Run → PASS. Commit `feat: trust sections`.

### Task 5: "On the bench" repair timeline

**Files:** `src/sections/bench/*`; Test: `tests/e2e/bench.spec.js`

**Interfaces:** Consumes `site.bench`, `picture`, `gsap`, `ScrollTrigger`.

- [ ] **Step 1: Write failing e2e:** `#process` heading present; a 0h–3h axis with tick labels; 5 stage items with labels matching `site.bench`; a play/pause `button[aria-pressed]`; a `.bench__done` card with "Job complete" visible after the playhead finishes (scroll section fully into view, wait ≤ 8s) and immediately under reduced motion; no overflow at 360px (axis may scroll inside its own container but not the page).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement dark rounded panel, mono time axis, playhead with live timer, stage cards with images, autoplay on enter (driver is your call), pause button, completion card "Job complete — collection message sent". Mobile: vertical layout.
- [ ] **Step 4:** Run → PASS. Commit `feat: repair timeline`.

### Task 6: Services + damage gallery

**Files:** `src/sections/{services,damage}/*`; Test: `tests/e2e/services.spec.js`

**Interfaces:** Consumes `site.services`, `site.damage`, `icon`, `picture`.

- [ ] **Step 1: Write failing e2e:** `#services` uses `.section--light`; heading text matches `/Whatever broke,?\s*we\s*fix it\./i`; 8 service cards in config order, each containing its title and the text `from R___`; meta chips "Android & iPhone", "By appointment"; `#results` has 6 figures each with a `figcaption` matching `site.damage` titles; no overflow at 360px.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Services: light section, 4-col → 2-col → 1-col card grid with icons and price. Damage: editorial masonry-style grid of photos with captions, hover lift on desktop.
- [ ] **Step 4:** Run → PASS. Commit `feat: services and damage sections`.

### Task 7: Accessories + phone-care accordion

**Files:** `src/sections/{accessories,care}/*`; Test: `tests/e2e/care.spec.js`

**Interfaces:** Consumes `site.accessories`, `site.careTips`, `icon`, `picture`.

- [ ] **Step 1: Write failing e2e:** `#accessories` shows 8 chips with labels; `#care` is `.section--light`, heading matches `/Look after it,?\s*and it will\s*last\./i`, 10 tips numbered `01`–`10`, each a `button[aria-expanded][aria-controls]`; first open by default; clicking tip 3 opens it and closes tip 1 (one open at a time); keyboard Enter/Space toggles; panels have content in HTML even when collapsed.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement split panel (image left, chip grid right; stacked on mobile) and the accordion.
- [ ] **Step 4:** Run → PASS. Commit `feat: accessories and care tips`.

### Task 8: Booking ticket

**Files:** `src/sections/book/{template.js,style.css,script.js,ticket.js}`; Test: `tests/unit/ticket.test.js`, `tests/e2e/book.spec.js`

**Interfaces:**
- Consumes: `site.issues`, `site.times`, `site.whatsapp`, `site.phoneTel`, `esc`.
- Produces in `ticket.js` (pure, no DOM):
  - `validateBooking(data: { name, phone, device, issue, date, time, notes }, today: Date = new Date()): Record<string, string>` — empty object when valid. Rules: name trimmed ≥ 2 chars; phone digits (after removing spaces `+ - ( )`) length 9–13; device non-empty; issue ∈ `site.issues` ids; date `YYYY-MM-DD` not before `today` in **local** time; time ∈ `site.times` ids; notes ≤ 500 chars.
  - `makeTicketId(now: number = Date.now(), rand: () => number = Math.random): string` → matches `/^HT-\d{6}$/`.
  - `ticketSummary(ticket: { id, name, phone, device, issue, date, time, notes }): string` — multi-line text with issue/time **labels** (not ids), starting `HerTech booking ${id}`.
  - `whatsappUrl(number: string, text: string): string` → `` `https://wa.me/${number}?text=${encodeURIComponent(text)}` ``.

- [ ] **Step 1: Write failing unit tests** `tests/unit/ticket.test.js`:
  - valid input → `{}`; each rule violation → that key present (`name`, `phone`, `device`, `issue`, `date`, `time`, `notes`)
  - date: with `today = new Date(2026, 11, 2)`, `'2026-12-01'` → error, `'2026-12-02'` → ok
  - `makeTicketId(0, () => 0.5)` matches `/^HT-\d{6}$/`; deterministic for same inputs
  - `ticketSummary` contains "Cracked screen" for `issue: 'screen'` and "Morning" for `time: 'morning'`
  - **(Review Focus 1)** `new URL(whatsappUrl('27000000000', 'A & B #1 ?x\nline2 📱')).searchParams.get('text')` equals `'A & B #1 ?x\nline2 📱'`, and the URL's pathname is `/27000000000`
- [ ] **Step 2:** Run `npx vitest run tests/unit/ticket.test.js` → FAIL.
- [ ] **Step 3:** Implement `ticket.js`. Run → PASS.
- [ ] **Step 4: Write failing e2e** `tests/e2e/book.spec.js`:
  - 4 numbered steps visible; form fields labelled; issue select has 9 options + placeholder; time has 3 options
  - submitting empty shows inline errors (`aria-invalid="true"`, error text linked via `aria-describedby`) and no ticket
  - valid submit shows `.ticket` with id `/HT-\d{6}/`, the entered details, status "Pending confirmation"; WhatsApp button `href` starts `https://wa.me/27000000000?text=`; call button `href="tel:+27000000000"`
  - **(Review Focus 2)** name `<img src=x onerror="window.__xss=1">` appears as literal text in the ticket and `window.__xss` is undefined
  - "New booking" clears the form and hides the ticket
  - print: with `page.emulateMedia({ media: 'print' })`, only `.ticket` is visible among `main > section`
- [ ] **Step 5:** Run → FAIL. Implement template (steps, form, ticket preview card with mono ticket number and perforated "stub" styling) and `script.js` (submit → validate → render ticket via `textContent` only → actions; Print uses `window.print()` with `@media print` rules in `style.css`).
- [ ] **Step 6:** Run unit + e2e → PASS. Commit `feat: booking ticket`.

### Task 9: Visit, footer, mobile action bar

**Files:** `src/sections/{visit,footer,mobilebar}/*`; Test: `tests/e2e/visit.spec.js`

**Interfaces:** Consumes `site.address`, `site.hours`, `site.mapQuery`, `site.phoneDisplay`, `site.phoneTel`, `site.whatsapp`, `site.images`, `picture`.

- [ ] **Step 1: Write failing e2e:** `#visit` has an About heading, technician image/frame, full address, hours rows, "Get directions" link to `https://www.google.com/maps/search/?api=1&query=` + encoded `mapQuery`, WhatsApp link, and a lazy `iframe[loading=lazy]` map whose `src` contains the encoded `mapQuery`; footer shows the giant wordmark, "a division of iDigital Domain", nav links, `© 2026`, and one credit link per image with non-null credit; at 390px `.mobilebar` is visible with Call (`tel:`) and Book (`#book`) and the page's last content isn't hidden behind it (body has bottom padding ≥ bar height); at 1440px `.mobilebar` is hidden.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement: about copy (woman-owned, plain-language explanations, only fixes what's needed), contact cards, map embed (`https://www.google.com/maps?q=<encoded>&output=embed`) in a rounded frame, footer with oversized "HerTech." wordmark spanning the width, mobile bar with safe-area inset padding.
- [ ] **Step 4:** Run → PASS. Commit `feat: visit, footer and mobile bar`.

---

### Task 10: Integration, launch check, verification

**Files:**
- Create: `scripts/check-launch.js`, `PLACEHOLDERS.md`, `README.md`, `tests/e2e/page.spec.js`
- Modify: any section CSS only to fix cross-section issues found here

**Interfaces:**
- `scripts/check-launch.js` (`npm run check:launch`): exits 1 listing every `// PLACEHOLDER` line in `src/config.js`, every `site.images` key still rendering a placeholder frame, and `noindex` if `site.launch.noindex` is true; exits 0 when none remain. **Not** part of `npm run build`.

- [ ] **Step 1: Write failing e2e** `tests/e2e/page.spec.js`:
  - **(Review Focus 3)** at widths 360, 390, 768, 1024, 1440, 1920: after scrolling through the whole page in steps, `document.documentElement.scrollWidth <= innerWidth`
  - no `[data-stub]` remains in the page
  - every `a[href^="#"]` points at an existing id
  - zero console errors across a full scroll on both projects
- [ ] **Step 2:** Write a unit test `tests/unit/check-launch.test.js`: running the script against the current config exits 1 and its output contains `phoneDisplay` and `noindex`.
- [ ] **Step 3:** Implement `check-launch.js`; run both tests → PASS (fix any overflow/console issues found).
- [ ] **Step 4:** Write `PLACEHOLDERS.md` (every placeholder field, every image key, the noindex tag, and "run `npm run check:launch` before going live") and `README.md` (dev, build, test, images, deploy to Netlify by dragging `dist/` or connecting the repo).
- [ ] **Step 5:** Run Lighthouse against `npm run preview`: `npx -y lighthouse http://localhost:4173 --form-factor=mobile --only-categories=performance,accessibility --chrome-flags="--headless --no-sandbox" --output=json --output-path=test-results/lh.json` with `CHROME_PATH` set to the Chromium binary under `/opt/pw-browsers`. Expected: performance ≥ 85, accessibility ≥ 95. Fix and re-run if below.
- [ ] **Step 6:** Full-page screenshots at 1440 and 390 into `test-results/review/` for the controller's final review against the spec's anti-goals.
- [ ] **Step 7:** `npm test && npm run e2e && npm run build` all green. Commit `chore: launch check, docs, final verification`.
