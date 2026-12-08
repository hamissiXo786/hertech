# Placeholders to replace before launch

Run `npm run check:launch` before going live. It lists everything below that is still outstanding and exits 1 until it is all done.

Every must-replace value lives in `src/config.js` on a line ending `// PLACEHOLDER`. When you replace a value, delete that comment. Removing the comment alone is not enough: the checker also tests the values themselves (`R___` prices, all-zero phone numbers, placeholder address text, `example.com`, credited stock images), so it keeps failing until the real value is in.

## Business details
Done: phone `070 333 1488` (also used for WhatsApp bookings) and address Isleworth Avenue, Woodlands, Durban 4004 are set in `src/config.js`. If the WhatsApp number differs from the phone number, change `whatsapp`.

## Hours
`hours` (3 lines): replace the days and times with the real opening hours.

## Numbers and claims
- `warrantyDays`: the real repair warranty in days. Also update the `90-day` stat in the `stats` entry (next bullet) to match.
- `stats` (4 entries): real figures for phones repaired, years on the bench, warranty, and average rating. Do not publish numbers you cannot back up.

## Prices
`services` (8 entries): each has `priceFrom: 'R___'`. Replace with a real "from" price, e.g. `'R450'`. Never leave `R___` live.

## Reviews
`reviews` (6 entries): replace with real customer reviews (name, suburb, rating, quote), with permission. Delete entries you do not have.

## Images (12 keys in `site.images`)
Today these are credited stock photos. Replace each with her own photo: drop the raw JPG into `assets-src/` named after the key, run `npm run images`, then update `alt`, set `credit` to `null` (any non-null credit counts as a stock photo and fails the check) and remove the `// PLACEHOLDER` comment. The `og` image is cropped to 1200x630 automatically. Photograph at least 1600px wide, landscape (3:2), good natural light.

| Key | What to photograph |
|---|---|
| `damage-screen` | A phone with a spiderweb-cracked screen, shot flat and close |
| `damage-back` | A phone with a smashed back glass panel |
| `damage-shattered` | A phone with a shattered, black or unresponsive display |
| `damage-water` | A phone with water droplets or moisture damage |
| `damage-board` | An opened phone showing the logic board |
| `damage-trio` | Three or more damaged phones lined up on the bench |
| `bench-dropoff` | A phone being handed across the counter at drop-off |
| `bench-parts` | Replacement parts (screens, batteries) laid out on a mat |
| `bench-check` | A repaired phone being tested at the bench |
| `accessories` | Your accessories display: cases, chargers, earbuds |
| `technician` | The technician at her bench repairing a phone (the "About" photo) |
| `og` | Social share image: a clean, striking shot of the shop or bench. Shows in link previews |

## Search engines
- `launch.noindex: true` in `src/config.js` adds `<meta name="robots" content="noindex, nofollow">`. Set it to `false` at launch so Google can index the site. The launch check fails while it is `true`.

## og:image absolute URL
`src/head.js` emits `<meta property="og:image" content="/img/og-1280.jpg">`, which is a relative path. Social networks need an absolute URL. At launch, change it to the full address (the launch check fails while it is relative), e.g. `https://www.yourdomain.co.za/img/og-1280.jpg` (and add `og:url` / canonical for the final domain if wanted).

## Booking emails
Bookings are emailed to the business by `public/api/book.php`, which only runs on cPanel (PHP). On GitHub Pages the endpoint does not exist, so the customer is told to tap the WhatsApp button instead.
- Set `to` in `public/api/config.php` to the real bookings inbox. It ships as `bookings@example.com` and the launch check fails until it is changed.
- Make sure the domain has that mailbox or a forwarder in cPanel (Email Accounts / Forwarders).
- Mail is sent from `bookings@yourdomain` (`from_local` in the same file). That address should exist in cPanel, or at least be allowed to send, or some hosts will drop the mail.
- Bookings are also logged to `hertech-bookings/bookings.csv`, in the folder above `public_html` (not web-accessible). If that folder cannot be created, it falls back to `public_html/api/data/`, which is locked by its `.htaccess`.
- If you add or rename a repair issue or time slot in `src/config.js`, update `allowed_issues` / `allowed_times` in `public/api/config.php` too. A unit test fails if they differ.
