import { esc } from '../../lib/html.js';
import { icon } from '../../lib/icons.js';
import { picture } from '../../lib/img.js';

export default function render(site) {
  const a = site.address;
  const enc = encodeURIComponent(site.mapQuery);
  const directions = `https://www.google.com/maps/search/?api=1&query=${enc}`;
  const embed = `https://www.google.com/maps?q=${enc}&output=embed`;
  const wa = `https://wa.me/${esc(site.whatsapp)}`;
  const hours = site.hours
    .map((h) => `<li class="visit__hours-row" data-hours-row><span>${esc(h.days)}</span><span class="visit__time">${esc(h.time)}</span></li>`)
    .join('');

  return `<section id="visit" class="section visit">
  <div class="container">
    <div class="visit__about">
      <div class="visit__copy">
        <p class="eyebrow reveal">About HerTech</p>
        <h2 class="h2 visit__title reveal">Fixed by women who <em class="accent">know phones.</em></h2>
        <p class="lead reveal">HerTech is woman-owned and run from a real bench, not a back room. We look at your phone first, explain what is wrong in plain language, and only fix what is needed.</p>
        <p class="visit__note reveal">No jargon, no upsell, no surprises. You approve the quote before any work starts, and every repair is covered by our warranty.</p>
      </div>
      <figure class="visit__photo reveal">
        ${picture('technician', { sizes: '(min-width: 1024px) 560px, 100vw', className: 'visit__img' })}
      </figure>
    </div>

    <div class="visit__grid">
      <div class="visit__cards">
        <article class="card visit__card reveal">
          <span class="visit__ico">${icon('map-pin', { size: 22 })}</span>
          <h3 class="visit__h">Find us</h3>
          <address class="visit__addr">${esc(a.street)}<br>${esc(a.suburb)}<br>${esc(a.city)}, ${esc(a.postcode)}</address>
          <a class="btn btn--ghost visit__btn" href="${directions}" target="_blank" rel="noopener">${icon('navigation', { size: 18 })}<span>Get directions</span></a>
        </article>
        <article class="card visit__card reveal">
          <span class="visit__ico">${icon('phone', { size: 22 })}</span>
          <h3 class="visit__h">Talk to us</h3>
          <p class="visit__tel"><a href="tel:${esc(site.phoneTel)}">${esc(site.phoneDisplay)}</a></p>
          <div class="visit__actions">
            <a class="btn btn--primary visit__btn" href="tel:${esc(site.phoneTel)}">${icon('phone', { size: 18 })}<span>Call</span></a>
            <a class="btn btn--ghost visit__btn" href="${wa}" target="_blank" rel="noopener">${icon('message-circle', { size: 18 })}<span>WhatsApp</span></a>
          </div>
        </article>
        <article class="card visit__card reveal">
          <span class="visit__ico">${icon('clock', { size: 22 })}</span>
          <h3 class="visit__h">Opening hours</h3>
          <ul class="visit__hours">${hours}</ul>
        </article>
      </div>
      <div class="visit__map reveal">
        <iframe title="Map showing the HerTech workshop location" src="${embed}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
      </div>
    </div>
  </div>
</section>`;
}
