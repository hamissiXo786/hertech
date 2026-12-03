import { esc } from '../../lib/html.js';

export default function render(site) {
  const items = site.stats
    .map(
      (s) => `<li class="stats__item reveal" data-stat>
        <span class="stats__value" data-final="${esc(s.value)}">${esc(s.value)}</span>
        <span class="stats__label">${esc(s.label)}</span>
      </li>`,
    )
    .join('');
  return `<section id="stats" class="stats" aria-label="HerTech in numbers">
  <div class="container">
    <ul class="stats__grid">${items}</ul>
    <p class="stats__tagline reveal"><span class="stats__script">Fix. Upgrade. Stay connected.</span></p>
  </div>
</section>`;
}
