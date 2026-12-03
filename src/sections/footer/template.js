import { esc } from '../../lib/html.js';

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
  const a = site.address;
  const nav = links.map((l) => `<li><a href="${l.href}">${esc(l.label)}</a></li>`).join('');
  const credits = Object.values(site.images)
    .filter((i) => i.credit)
    .map((i) => `<a href="${esc(i.credit.url)}" target="_blank" rel="noopener">${esc(i.credit.author)}</a>`)
    .join('<span aria-hidden="true"> / </span>');
  return `<footer class="footer">
  <div class="container">
    <div class="footer__top">
      <div class="footer__col">
        <p class="footer__tag">${esc(site.tagline)}</p>
        <address class="footer__addr">${esc(a.street)}, ${esc(a.suburb)}<br>${esc(a.city)}, ${esc(a.postcode)}</address>
        <a class="footer__tel" href="tel:${esc(site.phoneTel)}">${esc(site.phoneDisplay)}</a>
      </div>
      <nav class="footer__nav" aria-label="Footer"><ul>${nav}</ul></nav>
    </div>
    <div class="footer__markbox"><p class="footer__mark">${wordmark(site.name)}<span class="dot">.</span></p></div>
    <p class="footer__script">Fix. Upgrade. Stay connected.</p>
    <p class="footer__pillars">Repair · Resell · Empower</p>
    <div class="footer__legal">
      <p>© ${new Date().getFullYear()} ${esc(site.name)}, ${esc(site.tagline)}</p>
      <p class="footer__credits">Photos: ${credits}</p>
    </div>
  </div>
</footer>`;
}
