import { esc } from '../../lib/html.js';
import { icon } from '../../lib/icons.js';
import { picture } from '../../lib/img.js';

export default function render(site) {
  const chips = site.accessories
    .map(
      (a) => `<li class="accessories__chip reveal" data-accessory>
        <span class="accessories__icon">${icon(a.icon, { size: 22 })}</span>
        <span>${esc(a.label)}</span>
      </li>`
    )
    .join('');
  return `<section id="accessories" class="section accessories">
  <div class="container accessories__panel">
    <div class="accessories__media reveal">${picture('accessories', { sizes: '(min-width: 900px) 50vw, 100vw' })}</div>
    <div class="accessories__body">
      <p class="eyebrow reveal">While you wait</p>
      <h2 class="h2 accessories__title reveal">Accessories, <em class="accent">sorted.</em></h2>
      <p class="lead accessories__lead reveal">Pick up what your phone needs while you're here, from a fresh case to a charger that actually keeps up.</p>
      <ul class="accessories__grid">${chips}</ul>
    </div>
  </div>
</section>`;
}
