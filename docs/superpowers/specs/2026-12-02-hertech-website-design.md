# HerTech Website: Design

**Client:** iDigital Domain, HerTech Division
**Date:** 2026-12-02
**Status:** Draft for approval

## 1. Intent

HerTech is a woman-run cellphone repair business operating as the HerTech
division of iDigital Domain. She needs a one-page marketing site whose main
job is to make the business **look established**: credible, professional, and
a step above the typical local repair shop. This is the deciding factor for
every tradeoff. Bookings are the action the page drives toward, but trust
comes first.

The reference is https://lesedi-care.netlify.app/, a phone repair site with
oversized type, italic serif accent words, a scroll-driven phone animation,
a repair timeline, and a booking form that makes a "ticket" to send on
WhatsApp. HerTech keeps that structure and feel. It must have **its own
identity, not read as a recoloured Lesedi**.

## 2. Goals, non-goals, anti-goals

**Goals**
- Visitors immediately read HerTech as an established, trustworthy repair
  business.
- A signature hero: a phone that **breaks apart into its components as you
  scroll**, with labelled parts (an "exploded diagram") that shows skill at
  a glance.
- A clear path to booking: a booking form that makes a HerTech ticket and
  sends it via WhatsApp, plus call and WhatsApp buttons everywhere.
- Fast and smooth on budget Android phones as well as desktop.
- Ready to drop onto Netlify as a static site.

**Non-goals**
- No backend, database, CMS, accounts, payments, or online shop.
- No multi-page routing. It's a single page with anchor navigation.
- No real 3D model or WebGL.
- No real business data yet (see §7, Placeholders).

**Anti-goals** (the site fails if any of these happen, even if it works)
- It looks like a template, homemade, or cheap.
- It looks like Lesedi with the colours swapped.
- The hero animation stutters or makes the page slow on a low-end phone.
- Placeholder content (fake reviews, fake stats) ships to the public as if
  it were real.

## 3. Approaches considered

| | Approach | Tradeoff |
|---|---|---|
| A | Plain HTML/CSS/JS + GSAP, single file (how Lesedi is built) | Simplest, but one big file makes parallel build work hard |
| **B** | **Vite + vanilla JS + GSAP, sections as separate files, static output** | **Chosen.** Same result as A, plus parallel-friendly structure and automatic image optimisation. Needs a build step (Node). |
| C | Three.js with a real 3D phone model | Most cinematic, but needs a licensed model, is heavy, and stutters on cheap phones. Rejected because it works against "established" and "fast". |

The client picked **B**.

## 4. Brand and visual system

**Colours** (the client set dark purple, black and white, plus one extra
accent. The specific values are my call.)

| Token | Value | Use |
|---|---|---|
| `--ink` | `#0B0710` (near-black, purple-tinted) | Main background |
| `--ink-2` | `#151020` | Raised panels and cards on dark |
| `--purple-900` | `#2A0A4A` | Deep brand panels, gradients |
| `--purple-700` | `#3B0A6B` | Primary brand purple |
| `--purple-400` | `#8B5CF6` | Lines, glows, focus rings |
| `--white` | `#FFFFFF` | Primary text on dark, light sections |
| `--paper` | `#F6F3FA` | Light-section background (off-white) |
| `--muted` | `#A79DB8` | Secondary text on dark |
| `--accent` | `#FF3DA5` (electric magenta-pink) | Italic accent words, primary buttons, highlights. Use sparingly. |

The builder may tune these values for contrast. Body text must meet WCAG AA.

**Mode:** dark-first. Most sections are on `--ink`, with one or two light
`--paper` sections for rhythm (suggested: Repairs and Phone care). This is
the reverse of Lesedi (light page, dark panels) and is the main thing that
gives HerTech its own look.

**Type** (my call; chosen to differ from Lesedi's Inter Tight + Instrument
Serif):
- Sans for headings and body: **Manrope** (Google Fonts), weights 400–800.
  Headings very large and tight (hero around 120px desktop, `clamp()` down
  to mobile).
- Accent serif italic: **Fraunces Italic**, for the one emphasised word that
  ends each headline, in `--accent`.
- Mono/label: **JetBrains Mono** for small eyebrow labels, the timeline,
  and the ticket number.

**Headline pattern** (kept from the reference): two-line headline whose last
word is in accent italic, e.g. "Fixed by *her.*", "Whatever broke, we
*fix it.*". Small uppercase eyebrow label above each section.

**Brand name lockup:** wordmark **"HerTech."** (dot in accent) with a small
line "a division of iDigital Domain" beneath it in the footer and hero.
Favicon: an "H" monogram in the brand purple. (My call on the lockup; easy
to change.)

**Motion:** GSAP + ScrollTrigger. Smooth, purposeful, never bouncy. Every
animation must have a `prefers-reduced-motion` fallback (static final
state).

## 5. Page structure (top to bottom)

Copy is placeholder-quality but should sound real, confident, and local
(South African context: Rands, WhatsApp, "cellphone").

1. **Floating nav pill.** Wordmark, links (Repairs, Damage we fix,
   Accessories, Phone care, Book, Visit), phone number, and a "Book a repair"
   button. Glassy dark pill, sticky. Collapses to a menu button on mobile.
2. **Hero with the exploding phone** (signature piece, see §6). Headline
   "Fixed by *her.*" or similar. Sub-copy: "Android and iPhone repairs by
   HerTech, a division of iDigital Domain." Two CTAs: Book a repair, then
   WhatsApp us. A small trust chip such as "90-day repair warranty".
3. **Trust stats strip** (new, not in the reference). Three or four big
   numbers with labels: phones repaired, years in business, warranty days,
   average rating. All placeholders.
4. **Brand ticker.** "Cracked, dead or soaked, we repair every major brand"
   above a scrolling marquee of brand names set as styled text (Samsung,
   iPhone, Huawei, Xiaomi, Oppo, Vivo, Hisense, Tecno, Nokia, Motorola).
   Use text, not trademark logos.
5. **"On the bench" repair timeline.** Dark panel showing a repair's stages
   (Drop-off, Diagnose, Parts, Fix, Quality check) along a 0h–3h axis, with
   a scroll- or time-driven playhead, ending in a "Job complete, collection
   message sent" card. Must not copy Lesedi's markup or layout pixel for
   pixel; same idea, HerTech styling.
6. **Repairs / services** (`#services`). Headline "Whatever broke, we *fix
   it.*" Eight service cards (cracked screens, back glass, batteries,
   charging ports, water damage, cameras, sound and mic, software), each with
   an icon, one line, and a **"from R___" placeholder price** (new: price
   transparency reads as established).
7. **Damage we fix** (`#results`). Photo grid of damaged phones with
   captions. Placeholder imagery.
8. **Why HerTech** (new). Warranty, genuine/quality parts, honest
   diagnosis before any work, woman-owned. A 2×2 or 4-up grid with a
   prominent warranty badge.
9. **Reviews** (new). Three to six review cards with star rating, name,
   suburb, and quote. Placeholders (see §7).
10. **Accessories** (`#accessories`). Split panel: product image on one
    side, a grid of accessory chips with icons on the other (covers, screen
    protectors, power banks, chargers & cables, earphones, earbuds,
    headphones, "ask what's in stock").
11. **Phone care tips** (`#care`). Headline "Look after it, and it will
    *last.*" An accessible accordion of about 8–10 numbered tips.
12. **Book a repair** (`#book`). Four steps (fill in form → send ticket
    on WhatsApp → drop off → collect). Booking form, then a live ticket
    preview (see §6).
13. **About + Visit** (`#visit`). About copy (woman-owned, plain-language
    explanations, only fixes what's needed), a technician photo, address
    with "Get directions", call/WhatsApp, hours, and an embedded map (Google
    Maps embed iframe pointing at the placeholder address, lazy-loaded).
14. **Footer.** Giant "HerTech." wordmark, "a division of iDigital
    Domain", address, phone, nav links, copyright, and image credits.
15. **Mobile sticky action bar.** On small screens, a fixed bottom bar with
    Call and Book a repair.

## 6. Key behaviours

### 6.1 Exploding phone (hero)
- The phone is **built in code** (layered SVG and/or CSS elements), not a
  photo or 3D model. Layers, front to back: glass/screen (showing a lock
  screen with "HerTech" and a "Your phone is repaired ✓" notification),
  display panel, mid-frame, logic board, battery, camera module, back glass.
- On scroll the hero section **pins**. The layers separate along a 3D
  perspective axis (CSS `transform: translate3d / rotateX / rotateY`) with
  slight rotation, and **thin leader lines with labels** fade in beside each
  part (Screen, Battery, Logic board, Camera, Back glass, Charging port;
  the charging-port label points at the bottom edge of the mid-frame).
  At the end of the pin the parts reassemble *or* stay exploded as the
  section releases. Builder's call: whichever looks best.
- On page load, before any scroll: a subtle idle float and a glow behind
  the phone.
- Only `transform` and `opacity` are animated (GPU-friendly). The pin length
  is modest (about 1–1.5 viewport heights) so the page doesn't feel stuck.
- **Mobile:** same effect, simplified (fewer layers or shorter pin) if
  needed to stay smooth. **Reduced motion:** show the static exploded
  diagram with labels, no pin.

### 6.2 Booking ticket
- Fields: name, phone, device (make/model), what's wrong (select: cracked
  screen, back glass, battery, charging port, water damage, camera, speaker
  or mic, software problem, something else), preferred date, preferred time
  (morning, midday, afternoon), and notes (optional).
- Client-side validation with clear inline errors.
- On submit, render a **ticket card** with ticket number `HT-` plus six
  digits (random or time-based), all details, and status "Pending
  confirmation".
- Ticket actions:
  - **Send on WhatsApp:** opens `https://wa.me/<PLACEHOLDER_NUMBER>?text=<url-encoded ticket summary>`.
  - **Call to confirm:** `tel:` link.
  - **Print ticket:** `window.print()` with a print stylesheet that prints
    only the ticket.
  - **New booking:** resets the form.
- No data leaves the browser except via the WhatsApp link the user taps.

### 6.3 Other interactions
- Nav: active-section highlight on scroll; smooth anchor scrolling; skip
  link.
- Accordion: keyboard accessible (buttons with `aria-expanded`), one open
  at a time.
- Section reveal: headings and cards fade/slide in on scroll (subtle).

## 7. Placeholders

The client asked for placeholders for now. All placeholder values live in
**one config file** (e.g. `src/config.js`: business name, phone, WhatsApp
number, address, hours, map query, stats, prices, reviews) so swapping in
real data is a one-file job. A `PLACEHOLDERS.md` at the repo root lists
every placeholder and every placeholder image to replace before launch.

- Phone/WhatsApp: an obviously fake South African-format number such as
  `000 000 0000` / `27000000000`.
- Address: "123 Placeholder Street, Your Suburb, City, 0000".
- Reviews and stats: plausible but generic, and **listed in
  `PLACEHOLDERS.md` as must-replace**. The page ships with
  `<meta name="robots" content="noindex, nofollow">` and a comment saying
  to remove it on launch day, so the demo isn't indexed with placeholder
  claims.
- Images: royalty-free photos (Unsplash/Pexels licence) of phone repair,
  damaged phones, accessories, and a technician at a bench, downloaded into
  the repo, optimised, and credited in the footer where required. If the
  build environment can't download them, use styled placeholder frames
  (gradient plus label such as "Photo: cracked screen") so the layout still
  reads as finished.

## 8. Technical constraints

- **Stack:** Vite (vanilla JS, no framework), GSAP 3 + ScrollTrigger from
  npm, plain CSS with custom properties (no Tailwind). Google Fonts as
  listed in §4.
- **Structure:** each page section is authored as its **own HTML partial
  plus its own CSS file** (and JS module if it has behaviour), so sections
  can be built in parallel. Partials are assembled into a single static
  `index.html` **at build time**. All content must be in the built HTML
  (crawlable, works before JS). Mechanism is the builder's call (e.g.
  `vite-plugin-handlebars` or a small custom include plugin).
- Shared design tokens (`tokens.css`) and base styles are created first;
  sections only consume tokens.
- **Output:** static `dist/` folder. Include `netlify.toml` (build command
  `npm run build`, publish `dist`). Actually deploying to Netlify is out of
  scope unless the client asks.
- **Performance:** images in modern formats (WebP/AVIF with fallbacks),
  responsive sizes, lazy-loaded below the fold. Target Lighthouse mobile
  Performance ≥ 85 and Accessibility ≥ 95.
- **Responsive:** must look intentional from 360px to 1920px wide. No
  horizontal scroll at any width.
- **SEO basics:** title, meta description, Open Graph tags, and
  `MobilePhoneStore` JSON-LD populated from the config.
- **Browser support:** current Chrome, Safari, Firefox, Edge, plus Samsung
  Internet.

## 9. Verification

- Automated Playwright checks: the page loads with no console errors; every
  nav anchor resolves to a section; the booking form validates, produces an
  `HT-` ticket, and builds a correct `wa.me` URL; the accordion toggles via
  keyboard; reduced-motion mode shows the static exploded phone.
- Screenshots at 390px (mobile) and 1440px (desktop) of every section,
  reviewed for the anti-goals in §2.
- A Lighthouse run against the built `dist/`.

## 10. Left to the builder

- Exact copywriting within the tone described above.
- Exact icon set (inline SVG; any consistent open-licence set, e.g. Lucide).
- Whether the exploded phone reassembles or stays exploded at the end of the
  pin.
- Timeline animation driver (scroll-linked vs. autoplay on enter).
- Partial-include mechanism.
- Fine-tuning colour values for contrast, within the palette's intent.

## 11. Build process note

The client asked that planning happen on Opus and that **build work be done
by subagents running on Sonnet 5.5**. The implementation plan should split
the work into a foundation task (scaffold, tokens, base, include mechanism,
config) followed by independent section tasks that can run in parallel,
then an integration and verification pass. After the foundation and the
hero are built, a visual review against the anti-goals (§2) happens
before the parallel section work starts.
