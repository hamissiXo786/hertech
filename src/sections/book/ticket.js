import { site } from '../../config.js';

const pad = (n) => String(n).padStart(2, '0');

export function localISODate(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function isRealDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  if (!m) return false;
  const [y, mo, d] = [+m[1], +m[2], +m[3]];
  const dt = new Date(y, mo - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d;
}

export function validateBooking(data, today = new Date()) {
  const errors = {};
  const str = (v) => (typeof v === 'string' ? v : '');
  if (str(data.name).trim().length < 2) errors.name = 'Please enter your name (at least 2 letters).';
  const digits = str(data.phone).replace(/[\s+\-()]/g, '');
  if (!/^\d{9,13}$/.test(digits)) errors.phone = 'Enter a phone number with 9 to 13 digits.';
  if (!str(data.device).trim()) errors.device = 'Tell us the make and model, for example iPhone 12.';
  if (!site.issues.some((i) => i.id === data.issue)) errors.issue = 'Choose what is wrong with the phone.';
  if (!isRealDate(data.date)) errors.date = 'Choose a preferred date.';
  else if (data.date < localISODate(today)) errors.date = 'Pick today or a later date.';
  if (!site.times.some((t) => t.id === data.time)) errors.time = 'Choose a preferred time.';
  if (str(data.notes).length > 500) errors.notes = 'Keep notes under 500 characters.';
  return errors;
}

export function makeTicketId(now = Date.now(), rand = Math.random) {
  const n = (Math.floor(now / 1000) * 7919 + Math.floor(rand() * 1000000)) % 1000000;
  return `HT-${String(n).padStart(6, '0')}`;
}

const labelOf = (list, id) => (list.find((x) => x.id === id) || { label: id }).label;

export function ticketSummary(t) {
  const lines = [
    `HerTech booking ${t.id}`,
    `Name: ${t.name}`,
    `Phone: ${t.phone}`,
    `Device: ${t.device}`,
    `Issue: ${labelOf(site.issues, t.issue)}`,
    `Preferred date: ${t.date}`,
    `Preferred time: ${labelOf(site.times, t.time)}`,
  ];
  if (t.notes && t.notes.trim()) lines.push(`Notes: ${t.notes.trim()}`);
  lines.push('Status: Pending confirmation');
  return lines.join('\n');
}

export function whatsappUrl(number, text) {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
