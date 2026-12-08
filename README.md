# HerTech

One-page site for HerTech, a cellphone repair studio (a division of iDigital Domain). Vite, vanilla JS and GSAP, no framework, no backend.

## Develop
```
npm install
npm run dev        # http://localhost:5173
```
All business data and copy lists live in `src/config.js`. Sections live in `src/sections/<name>/` (template, style, script) and are assembled at build time.

## Build and preview
```
npm run build      # outputs dist/
npm run preview    # serves dist/ at http://localhost:4173
```

## Test
```
npm test           # unit tests (Vitest)
npm run e2e        # browser tests (Playwright, runs against the preview)
```
The e2e run uses the Chromium already installed under `/opt/pw-browsers`. Run `npm run build` first so the preview serves fresh output.

## Images
Put raw photos in `assets-src/` named after the image key in `site.images`, then:
```
npm run images     # writes public/img/<key>-640.webp, <key>-1280.webp and <key>-1280.jpg
                   # (the og image is cropped to 1200x630)
```

## Before going live
```
npm run check:launch
```
Lists every `// PLACEHOLDER` marker in `src/config.js`, leftover placeholder values (`R___` prices, zero phone numbers, placeholder address, credited stock photos), any image still a placeholder frame, and the noindex tag. It exits 1 until none remain. See `PLACEHOLDERS.md` for what to replace.

## Deploy to Netlify
`netlify.toml` already sets the build command (`npm run build`) and publish directory (`dist`).
- Drag and drop: run `npm run build`, then drag the `dist/` folder onto Netlify's deploy page.
- Or connect the repository in Netlify. It will build and publish on every push.

## Deploying to cPanel
```
BASE_PATH=/ npm run build
```
Upload the contents of `dist/` (not the folder itself) into `public_html`. This includes `api/book.php`, which emails each booking to the business.
- Set the inbox: edit `to` in `api/config.php` (source: `public/api/config.php`) before building.
- Create that mailbox or a forwarder in cPanel, and create `bookings@yourdomain` (or allow it) so mail from the site is delivered.
- Bookings are logged to `hertech-bookings/bookings.csv` above `public_html`.
- GitHub Pages and Netlify cannot run PHP: their builds drop `dist/api`, and the form falls back to the WhatsApp button.
- `npm test` runs the PHP endpoint against a real `php -S` server (PHP must be installed); mail is captured to a temp file by a fake `sendmail_path`.
