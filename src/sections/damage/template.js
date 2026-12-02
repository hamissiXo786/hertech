import { esc } from '../../lib/html.js';
import { picture } from '../../lib/img.js';

export default function render(site) {
  const figs = site.damage
    .map(
      (d, i) => `<figure class="damage__fig damage__fig--${i + 1} reveal">
        <div class="damage__photo">${picture(d.img, { sizes: '(min-width: 900px) 40vw, 100vw' })}</div>
        <figcaption><strong>${esc(d.title)}</strong><span>${esc(d.caption)}</span></figcaption>
      </figure>`
    )
    .join('');
  return `<section id="results" class="section damage">
  <div class="container">
    <p class="eyebrow reveal">Common damage</p>
    <h2 class="h2 damage__title reveal">Damage we see, <em class="accent">every day.</em></h2>
    <p class="lead damage__lead reveal">Cracked, soaked or dead, most phones are not as far gone as they look.</p>
    <div class="damage__grid">${figs}</div>
  </div>
</section>`;
}
