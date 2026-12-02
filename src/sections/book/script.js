import { site } from '../../config.js';
import { validateBooking, makeTicketId, ticketSummary, whatsappUrl, localISODate } from './ticket.js';

const FIELDS = ['name', 'phone', 'device', 'issue', 'date', 'time', 'notes'];

export function init() {
  const root = document.getElementById('book');
  if (!root) return;
  const form = root.querySelector('#book-form');
  const ticketEl = root.querySelector('#book-ticket');
  const actions = root.querySelector('#book-actions');
  const empty = root.querySelector('#book-empty');
  const ctl = (f) => form.elements[f];

  const setMin = () => { ctl('date').min = localISODate(new Date()); };
  setMin();

  const clearErrors = () => {
    FIELDS.forEach((f) => {
      ctl(f).removeAttribute('aria-invalid');
      root.querySelector(`#book-${f}-err`).textContent = '';
    });
  };
  const showErrors = (errs) => {
    clearErrors();
    let first = null;
    FIELDS.forEach((f) => {
      if (!errs[f]) return;
      ctl(f).setAttribute('aria-invalid', 'true');
      root.querySelector(`#book-${f}-err`).textContent = errs[f];
      first = first || ctl(f);
    });
    if (first) first.focus();
  };
  const read = () => Object.fromEntries(FIELDS.map((f) => [f, ctl(f).value]));
  const labelOf = (list, id) => (list.find((x) => x.id === id) || { label: id }).label;
  const niceDate = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  };
  const put = (key, text) => { ticketEl.querySelector(`[data-ticket="${key}"]`).textContent = text; };

  function render(t) {
    put('name', t.name);
    put('phone', t.phone);
    put('device', t.device);
    put('issue', labelOf(site.issues, t.issue));
    put('when', `${niceDate(t.date)}, ${labelOf(site.times, t.time)}`);
    put('notes', t.notes);
    ticketEl.querySelector('[data-row="notes"]').hidden = !t.notes;
    root.querySelector('#book-ticket-no').textContent = t.id;
    root.querySelector('[data-action="whatsapp"]').href = whatsappUrl(site.whatsapp, ticketSummary(t));
    ticketEl.hidden = false;
    actions.hidden = false;
    empty.hidden = true;
    ticketEl.scrollIntoView({ block: 'nearest' });
    root.querySelector('#book-ticket-no').focus({ preventScroll: true });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const raw = read();
    const errs = validateBooking(raw, new Date());
    if (Object.keys(errs).length) {
      showErrors(errs);
      ticketEl.hidden = true;
      actions.hidden = true;
      empty.hidden = false;
      return;
    }
    clearErrors();
    render({
      id: makeTicketId(),
      name: raw.name.trim(),
      phone: raw.phone.trim(),
      device: raw.device.trim(),
      issue: raw.issue,
      date: raw.date,
      time: raw.time,
      notes: raw.notes.trim(),
    });
  });

  // Clear a field's error as soon as the person edits it.
  form.addEventListener('input', (e) => {
    const f = e.target && e.target.name;
    if (!FIELDS.includes(f)) return;
    e.target.removeAttribute('aria-invalid');
    root.querySelector(`#book-${f}-err`).textContent = '';
  });

  root.querySelector('[data-action="print"]').addEventListener('click', () => window.print());
  root.querySelector('[data-action="new"]').addEventListener('click', () => {
    form.reset();
    clearErrors();
    ticketEl.querySelectorAll('[data-ticket]').forEach((n) => { n.textContent = ''; });
    root.querySelector('#book-ticket-no').textContent = '';
    root.querySelector('[data-action="whatsapp"]').setAttribute('href', '#');
    setMin();
    ticketEl.hidden = true;
    actions.hidden = true;
    empty.hidden = false;
    ctl('name').focus();
  });
}
