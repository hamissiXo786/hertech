import { esc } from '../../lib/html.js';

export default function render(site) {
  const list = (hidden) =>
    `<ul class="brands__list"${hidden ? ' aria-hidden="true"' : ''}>${site.brands
      .map((b) => `<li class="brands__item"${hidden ? ' aria-hidden="true"' : ''}>${esc(b)}</li>`)
      .join('')}</ul>`;
  return `<section id="brands" class="brands">
  <div class="container">
    <p class="eyebrow reveal">Every make and model</p>
    <h2 class="h2 brands__title reveal">Cracked, dead or soaked, we repair every major <em class="accent">brand</em></h2>
  </div>
  <div class="brands__marquee reveal">
    <div class="brands__track" style="--n:${site.brands.length}">${list(false)}${list(true)}</div>
  </div>
</section>`;
}
