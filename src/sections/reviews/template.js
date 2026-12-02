import { esc } from '../../lib/html.js';
import { icon } from '../../lib/icons.js';

export default function render(site) {
  const stars = (n) =>
    `<span class="review__stars" role="img" aria-label="${esc(n)} out of 5 stars">${[1, 2, 3, 4, 5]
      .map((i) => `<span class="review__star${i <= n ? ' is-on' : ''}" aria-hidden="true">${icon('star', { size: 18 })}</span>`)
      .join('')}</span>`;
  const cards = site.reviews
    .map(
      (r) => `<li class="review card reveal">
        ${stars(r.rating)}
        <blockquote class="review__quote">${esc(r.quote)}</blockquote>
        <footer class="review__who">
          <span class="review__avatar" aria-hidden="true">${esc(r.name.trim().charAt(0))}</span>
          <span><strong>${esc(r.name)}</strong><span class="review__suburb">${esc(r.suburb)}</span></span>
        </footer>
      </li>`,
    )
    .join('');
  return `<section id="reviews" class="reviews">
  <div class="container">
    <p class="eyebrow reveal">Kind words</p>
    <h2 class="h2 reveal">Customers who got their phone <em class="accent">back.</em></h2>
    <ul class="reviews__grid">${cards}</ul>
  </div>
</section>`;
}
