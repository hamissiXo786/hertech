import { esc } from '../../lib/html.js';
import { icon } from '../../lib/icons.js';
import { picture } from '../../lib/img.js';

const TILE_ICONS = { Diagnose: 'scan-search', Fix: 'wrench' };
const TOTAL_HOURS = 3;

// "1h30–2h30" -> 1.5 (hours at which the stage starts)
function startHours(at) {
  const m = String(at).match(/(\d+)h(\d+)?/);
  return m ? Number(m[1]) + (m[2] ? Number(m[2]) / 60 : 0) : 0;
}

export default function render(site) {
  const ticks = [0, 1, 2, 3]
    .map((h) => `<span class="bench__tick" style="--x:${(h / TOTAL_HOURS) * 100}%">${h}h</span>`)
    .join('');

  const marks = site.bench
    .map((s, i) => `<span class="bench__mark" data-i="${i}" style="--x:${(startHours(s.at) / TOTAL_HOURS) * 100}%"></span>`)
    .join('');

  const stages = site.bench
    .map((s, i) => {
      const media = s.img
        ? `<div class="bench__photo">${picture(s.img, { sizes: '(min-width: 1024px) 20vw, 90vw', className: 'bench__img' })}</div>`
        : `<div class="bench__photo bench__photo--tile">${icon(TILE_ICONS[s.stage] || 'wrench', { size: 44 })}</div>`;
      return `<li class="bench__stage" data-start="${startHours(s.at)}">
        ${media}
        <div class="bench__body">
          <p class="bench__at"><span class="bench__num">${String(i + 1).padStart(2, '0')}</span> ${esc(s.at)}</p>
          <h3 class="bench__stage-title">${esc(s.stage)}</h3>
          <p class="bench__label">${esc(s.label)}</p>
        </div>
      </li>`;
    })
    .join('');

  return `<section id="process" class="process">
  <div class="container bench">
    <div class="bench__intro">
      <p class="eyebrow reveal">On the bench</p>
      <h2 class="h2 reveal">A typical repair, hour by <em class="accent">hour.</em></h2>
      <p class="lead reveal">Most fixes are done in about three hours, with updates from us along the way.</p>
    </div>
    <div class="bench__panel reveal">
      <div class="bench__bar">
        <div class="bench__clock" aria-hidden="true"><span class="bench__live"></span><span class="bench__timer">0h 00m</span><span class="bench__of">/ 3h 00m</span></div>
        <button type="button" class="bench__toggle" aria-pressed="false" aria-label="Play repair timeline">
          <span class="bench__ico bench__ico--pause">${icon('pause', { size: 18 })}</span>
          <span class="bench__ico bench__ico--play">${icon('play', { size: 18 })}</span>
        </button>
      </div>
      <div class="bench__axis" aria-hidden="true">
        <div class="bench__ticks">${ticks}</div>
        <div class="bench__track">${marks}<div class="bench__playhead"><span class="bench__line"></span></div></div>
      </div>
      <ol class="bench__stages">${stages}</ol>
      <div class="bench__done" role="status">
        <span class="bench__done-ico">${icon('circle-check', { size: 30 })}</span>
        <div><p class="bench__done-title">Job complete</p><p class="bench__done-text">Collection message sent</p></div>
      </div>
    </div>
  </div>
</section>`;
}
