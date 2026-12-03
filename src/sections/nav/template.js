import { esc } from '../../lib/html.js';
import { icon } from '../../lib/icons.js';

const links = [
  { href: '#services', label: 'Repairs' },
  { href: '#results', label: 'Results' },
  { href: '#accessories', label: 'Accessories' },
  { href: '#care', label: 'Phone care' },
  { href: '#book', label: 'Book' },
  { href: '#visit', label: 'Visit' },
];

const wordmark = (n) => (n.endsWith('Tech') ? `${esc(n.slice(0, -4))}<span class="script">Tech</span>` : esc(n));

export default function render(site) {
  const items = links
    .map((l) => `<li><a class="nav__link" href="${l.href}">${esc(l.label)}</a></li>`)
    .join('');
  return `<header class="nav">
  <div class="nav__pill">
    <a class="wordmark nav__brand" href="#top" aria-label="${esc(site.name)}, back to top">${wordmark(site.name)}<span class="dot">.</span></a>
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
