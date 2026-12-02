import { esc } from '../../lib/html.js';
import { icon } from '../../lib/icons.js';

export default function render(site) {
  return `<div class="mobilebar">
  <a class="btn btn--ghost mobilebar__btn" href="tel:${esc(site.phoneTel)}" aria-label="Call ${esc(site.name)}">${icon('phone', { size: 18 })}<span>Call</span></a>
  <a class="btn btn--primary mobilebar__btn" href="#book">Book a repair</a>
</div>`;
}
