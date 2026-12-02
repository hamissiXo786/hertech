import { esc } from '../../lib/html.js';

export default function render(site) {
  const items = site.careTips
    .map((t, i) => {
      const n = String(i + 1).padStart(2, '0');
      const open = i === 0;
      return `<li class="care__item${open ? ' is-open' : ''}">
        <h3 class="care__h">
          <button type="button" class="care__btn" id="care-tip-${i}" aria-expanded="${open}" aria-controls="care-panel-${i}">
            <span class="care__num">${n}</span>
            <span class="care__q">${esc(t.title)}</span>
            <span class="care__plus" aria-hidden="true"></span>
          </button>
        </h3>
        <div class="care__panel" id="care-panel-${i}" role="region" aria-labelledby="care-tip-${i}"><div class="care__clip"><p class="care__body">${esc(t.body)}</p></div></div>
      </li>`;
    })
    .join('');
  return `<section id="care" class="section section--light care">
  <div class="container care__layout">
    <div class="care__intro">
      <p class="eyebrow reveal">Phone care</p>
      <h2 class="h2 care__title reveal">Look after it, and it will <em class="accent">last.</em></h2>
      <p class="lead care__lead reveal">Ten small habits that keep your phone running well, and keep you out of the repair queue.</p>
    </div>
    <ol class="care__list">${items}</ol>
  </div>
</section>`;
}
