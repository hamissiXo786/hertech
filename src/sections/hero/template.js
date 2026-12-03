import { esc } from '../../lib/html.js';
import { icon } from '../../lib/icons.js';
import { renderIllustration } from './illustration.js';

export default function render(site) {
  const wa = `https://wa.me/${esc(site.whatsapp)}?text=${encodeURIComponent(`Hi ${site.name}, I'd like to book a repair.`)}`;

  return `<section id="top" class="hero" aria-labelledby="hero-title">
  <div class="hero__inner container">
    <div class="hero__copy">
      <p class="eyebrow">Fix. Upgrade. Stay connected.</p>
      <h1 id="hero-title" class="h-display hero__title">Fixed by <em class="accent">her.</em></h1>
      <p class="hero__sub">Android and iPhone repairs by ${esc(site.name)}, ${esc(site.tagline)}.</p>
      <div class="hero__ctas">
        <a class="btn btn--primary" href="#book">Book a repair ${icon('arrow-right', { size: 20 })}</a>
        <a class="btn btn--ghost" href="${wa}" target="_blank" rel="noopener">${icon('message-circle', { size: 20 })} WhatsApp us</a>
      </div>
      <p class="hero__proof"><span class="chip">${icon('shield-check', { size: 16 })} ${esc(site.warrantyDays)}-day repair warranty</span></p>
    </div>

    <div class="hero__stage">${renderIllustration(site)}</div>
  </div>
</section>`;
}
