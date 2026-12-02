import { esc } from '../../lib/html.js';
import { icon } from '../../lib/icons.js';

export default function render(site) {
  const cards = site.services
    .map(
      (s) => `<li class="services__card card reveal" data-service="${esc(s.id)}">
        <span class="services__icon">${icon(s.icon, { size: 26 })}</span>
        <h3 class="services__name">${esc(s.title)}</h3>
        <p class="services__blurb">${esc(s.blurb)}</p>
        <p class="services__price"><span>from</span> <strong>${esc(s.priceFrom)}</strong></p>
      </li>`
    )
    .join('');
  return `<section id="services" class="section section--light services">
  <div class="container">
    <p class="eyebrow reveal">What we fix</p>
    <h2 class="h2 services__title reveal">Whatever broke, we <em class="accent">fix it.</em></h2>
    <p class="lead services__lead reveal">Clear prices up front, so there are no surprises at the counter.</p>
    <div class="services__meta reveal"><span class="chip">Android &amp; iPhone</span><span class="chip">By appointment</span><span class="chip">From 3 hours</span></div>
    <ul class="services__grid">${cards}</ul>
  </div>
</section>`;
}
