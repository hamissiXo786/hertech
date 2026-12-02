import { esc } from '../../lib/html.js';
import { icon } from '../../lib/icons.js';

export default function render(site) {
  const cards = site.why
    .map(
      (w) => `<li class="why__item reveal"><div class="why__card card">
        <span class="why__icon">${icon(w.icon, { size: 26 })}</span>
        <h3 class="why__card-title">${esc(w.title)}</h3>
        <p>${esc(w.body)}</p>
      </div></li>`,
    )
    .join('');
  return `<section id="why" class="why">
  <div class="container why__inner">
    <div class="why__intro">
      <p class="eyebrow reveal">Why HerTech</p>
      <h2 class="h2 reveal">Repairs you can <em class="accent">trust.</em></h2>
      <p class="lead reveal">Straight answers, proper parts and a promise in writing.</p>
      <div class="why__badge reveal" role="img" aria-label="${esc(site.warrantyDays)}-day repair warranty">
        <span class="why__badge-icon">${icon('shield-check', { size: 30 })}</span>
        <span class="why__badge-num">${esc(site.warrantyDays)}-day</span>
        <span class="why__badge-text">repair warranty</span>
      </div>
    </div>
    <ul class="why__grid">${cards}</ul>
  </div>
</section>`;
}
