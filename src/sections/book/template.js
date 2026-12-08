import { esc } from '../../lib/html.js';
import { icon } from '../../lib/icons.js';

const steps = [
  ['Fill in the form', 'Tell us the phone, the fault and when suits you.'],
  ['Make your ticket', 'We get your booking by email. You can also send it on WhatsApp.'],
  ['Drop it off', 'Bring the phone in. We confirm a time first.'],
  ['Collect it', 'We message you when it is fixed and ready.'],
];

const field = (id, label, control, { hint = '', optional = false } = {}) => `<div class="field" data-field="${id}">
  <label class="field__label" for="book-${id}">${label}${optional ? ' <span class="field__opt">(optional)</span>' : ''}</label>
  ${control}
  ${hint ? `<p class="field__hint" id="book-${id}-hint">${hint}</p>` : ''}
  <p class="field__err" id="book-${id}-err"></p>
</div>`;

export default function render(site) {
  const desc = (id, hint) => `aria-describedby="${hint ? `book-${id}-hint ` : ''}book-${id}-err"`;
  const issues = site.issues.map((i) => `<option value="${esc(i.id)}">${esc(i.label)}</option>`).join('');
  const times = site.times.map((t) => `<option value="${esc(t.id)}">${esc(t.label)}</option>`).join('');
  const stepItems = steps
    .map(([t, d], i) => `<li class="book__step reveal"><span class="book__step-n">${String(i + 1).padStart(2, '0')}</span><span class="book__step-t">${t}</span><span class="book__step-d">${d}</span></li>`)
    .join('');
  const row = (key, label) => `<div class="ticket__row" data-row="${key}"><dt>${label}</dt><dd data-ticket="${key}"></dd></div>`;

  return `<section id="book" class="section book">
  <div class="container">
    <header class="book__head">
      <p class="eyebrow reveal">Book a repair</p>
      <h2 class="h2 book__title reveal">Get your <em class="accent">booking ticket.</em></h2>
      <p class="lead reveal">No account, no waiting on hold. Fill in the form, make your ticket, and we take it from there.</p>
      <ol class="book__steps">${stepItems}</ol>
    </header>

    <div class="book__nojs">
      <p class="book__nojs-t">Booking online needs JavaScript. To book without it, call or message us.</p>
      <div class="book__actions">
        <a class="btn btn--primary" href="https://wa.me/${esc(site.whatsapp)}?text=${encodeURIComponent(`Hi ${site.name}, I'd like to book a repair.`)}" rel="noopener noreferrer">${icon('message-circle', { size: 20 })} Book on WhatsApp</a>
        <a class="btn btn--ghost" href="tel:${esc(site.phoneTel)}">${icon('phone', { size: 20 })} Call us</a>
      </div>
    </div>

    <div class="book__grid">
      <form class="book__form reveal" id="book-form" novalidate>
        <div class="book__cols">
          ${field('name', 'Your name', `<input class="field__ctl" id="book-name" name="name" type="text" autocomplete="name" required ${desc('name')}>`)}
          ${field('phone', 'Phone number', `<input class="field__ctl" id="book-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required ${desc('phone')}>`)}
        </div>
        ${field('device', 'Device (make and model)', `<input class="field__ctl" id="book-device" name="device" type="text" autocomplete="off" required ${desc('device', 1)}>`, { hint: 'For example: Samsung A54 or iPhone 12.' })}
        ${field('issue', 'What is wrong?', `<select class="field__ctl" id="book-issue" name="issue" required ${desc('issue')}><option value="">Choose one</option>${issues}</select>`)}
        <div class="book__cols">
          ${field('date', 'Preferred date', `<input class="field__ctl" id="book-date" name="date" type="date" required ${desc('date')}>`)}
          ${field('time', 'Preferred time', `<select class="field__ctl" id="book-time" name="time" required ${desc('time')}>${times}</select>`)}
        </div>
        ${field('notes', 'Notes', `<textarea class="field__ctl" id="book-notes" name="notes" rows="3" maxlength="500" ${desc('notes')}></textarea>`, { optional: true })}
        <div class="book__trap" aria-hidden="true"><label for="book-company">Company</label><input id="book-company" name="company" type="text" tabindex="-1" autocomplete="off"></div>
        <button class="btn btn--primary book__submit" type="submit">${icon('ticket', { size: 20 })} Make my ticket</button>
        <p class="book__fine">Your booking is sent to HerTech when you make your ticket. You can also send it on WhatsApp.</p>
      </form>

      <div class="book__out" aria-live="polite">
        <div class="book__empty" id="book-empty">
          <span class="book__empty-ic" aria-hidden="true">${icon('ticket', { size: 28 })}</span>
          <p>Your ticket will appear here.</p>
        </div>
        <article class="ticket" id="book-ticket" aria-labelledby="book-ticket-no" hidden>
          <div class="ticket__main">
            <div class="ticket__top">
              <span class="wordmark ticket__brand">${esc(site.name)}<span class="dot">.</span></span>
              <span class="ticket__pill">Pending confirmation</span>
            </div>
            <dl class="ticket__list">
              ${row('name', 'Name')}${row('phone', 'Phone')}${row('device', 'Device')}${row('issue', 'Issue')}${row('when', 'Drop-off')}${row('notes', 'Notes')}
            </dl>
          </div>
          <div class="ticket__stub">
            <p class="ticket__label">Ticket number</p>
            <p class="ticket__no" id="book-ticket-no" tabindex="-1"></p>
            <p class="ticket__note">Show this at the counter. We will confirm your slot on WhatsApp.</p>
          </div>
        </article>
        <p class="book__status" id="book-status" data-state="" aria-live="polite"></p>
        <div class="book__actions" id="book-actions" hidden>
          <a class="btn btn--primary" data-action="whatsapp" href="#" target="_blank" rel="noopener noreferrer">${icon('message-circle', { size: 20 })} Send on WhatsApp</a>
          <a class="btn btn--ghost" data-action="call" href="tel:${esc(site.phoneTel)}">${icon('phone', { size: 20 })} Call to confirm</a>
          <button class="btn btn--ghost" type="button" data-action="print">${icon('printer', { size: 20 })} Print ticket</button>
          <button class="btn btn--ghost" type="button" data-action="new">${icon('rotate-ccw', { size: 20 })} New booking</button>
        </div>
      </div>
    </div>
  </div>
</section>`;
}
