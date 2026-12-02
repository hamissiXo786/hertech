import { esc } from '../../lib/html.js';
// Local copy of the few Lucide icons used here. lib/icons.js relies on
// import.meta.glob, which is unavailable when build/assemble.js runs templates in Node.
const PATHS = {
  'phone': '<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>',
};
const icon = (name, { size = 24 } = {}) =>
  `<svg class="lucide lucide-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${PATHS[name]}</svg>`;

const links = [
  { href: '#services', label: 'Repairs' },
  { href: '#results', label: 'Results' },
  { href: '#accessories', label: 'Accessories' },
  { href: '#care', label: 'Phone care' },
  { href: '#book', label: 'Book' },
  { href: '#visit', label: 'Visit' },
];

export default function render(site) {
  const items = links
    .map((l) => `<li><a class="nav__link" href="${l.href}">${esc(l.label)}</a></li>`)
    .join('');
  return `<header class="nav">
  <div class="nav__pill">
    <a class="wordmark nav__brand" href="#top" aria-label="${esc(site.name)}, back to top">${esc(site.name)}<span class="dot">.</span></a>
    <nav class="nav__menu" id="nav-menu" aria-label="Main">
      <ul class="nav__links">${items}</ul>
      <a class="nav__sheet-tel" href="tel:${esc(site.phoneTel)}">${icon('phone', { size: 20 })}<span>${esc(site.phoneDisplay)}</span></a>
    </nav>
    <div class="nav__actions">
      <a class="nav__tel" href="tel:${esc(site.phoneTel)}" aria-label="Call ${esc(site.phoneDisplay)}">${icon('phone', { size: 18 })}<span>${esc(site.phoneDisplay)}</span></a>
      <a class="btn btn--primary nav__cta" href="#book">Book a repair</a>
      <button class="nav__toggle" type="button" aria-expanded="false" aria-controls="nav-menu" aria-label="Menu">
        <span class="nav__toggle-bars" aria-hidden="true"><i></i><i></i></span>
      </button>
    </div>
  </div>
</header>`;
}
