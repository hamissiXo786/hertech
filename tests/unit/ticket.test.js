// Exercise the local-date path in a non-UTC zone (forks pool: env change applies to this process).
process.env.TZ = 'Africa/Johannesburg';

import { describe, it, expect } from 'vitest';
import { validateBooking, makeTicketId, ticketSummary, whatsappUrl } from '../../src/sections/book/ticket.js';

const today = new Date(2026, 11, 2);
const ok = { name: 'Thandi M', phone: '+27 82 123 4567', device: 'iPhone 12', issue: 'screen', date: '2026-12-05', time: 'morning', notes: '' };

describe('validateBooking', () => {
  it('accepts valid input', () => expect(validateBooking(ok, today)).toEqual({}));
  it.each([
    ['name', { name: ' a ' }],
    ['phone', { phone: '12345' }],
    ['phone', { phone: '1234567890123456' }],
    ['phone', { phone: 'abcdefghij' }],
    ['device', { device: '  ' }],
    ['issue', { issue: 'nope' }],
    ['issue', { issue: '' }],
    ['date', { date: '' }],
    ['date', { date: '2026-02-31' }],
    ['date', { date: '2026-12-01' }],
    ['time', { time: 'night' }],
    ['notes', { notes: 'x'.repeat(501) }],
  ])('flags %s', (key, patch) => {
    expect(validateBooking({ ...ok, ...patch }, today)).toHaveProperty(key);
  });
  it('allows today and 500-char notes', () => {
    expect(validateBooking({ ...ok, date: '2026-12-02', notes: 'x'.repeat(500) }, today)).toEqual({});
  });
  it('uses local date', () => {
    expect(validateBooking({ ...ok, date: '2026-12-01' }, today).date).toBeTruthy();
  });
});

describe('makeTicketId', () => {
  it('matches pattern and is deterministic', () => {
    expect(makeTicketId(0, () => 0.5)).toMatch(/^HT-\d{6}$/);
    expect(makeTicketId(123456789, () => 0.25)).toBe(makeTicketId(123456789, () => 0.25));
    expect(makeTicketId(Date.now(), () => 0.9999999)).toMatch(/^HT-\d{6}$/);
  });
});

describe('ticketSummary', () => {
  it('uses labels and starts with the id', () => {
    const s = ticketSummary({ ...ok, id: 'HT-123456' });
    expect(s.startsWith('HerTech booking HT-123456')).toBe(true);
    expect(s).toContain('Cracked screen');
    expect(s).toContain('Morning');
  });
});

describe('whatsappUrl', () => {
  it('round-trips awkward text', () => {
    const text = 'A & B #1 ?x\nline2 📱';
    const u = new URL(whatsappUrl('27000000000', text));
    expect(u.pathname).toBe('/27000000000');
    expect(u.searchParams.get('text')).toBe(text);
  });
});

describe('edge cases', () => {
  it('runs in Africa/Johannesburg', () => {
    expect(new Date(2026, 11, 2).getTimezoneOffset()).toBe(-120);
  });
  it('local-time date edges', () => {
    const early = new Date(2026, 11, 2, 0, 30);
    expect(validateBooking({ ...ok, date: '2026-12-02' }, early)).toEqual({});
    const late = new Date(2026, 11, 2, 23, 59);
    expect(validateBooking({ ...ok, date: '2026-12-01' }, late)).toHaveProperty('date');
    expect(validateBooking({ ...ok, date: '2026-12-02' }, late)).toEqual({});
  });
  it('ticket ids at extremes keep six digits', () => {
    for (const [now, r] of [[0, 0], [0, 0.999999], [1000, 0], [Date.now(), 0], [Date.now(), 0.999999]]) {
      expect(makeTicketId(now, () => r)).toMatch(/^HT-\d{6}$/);
    }
  });
  it('phone boundaries', () => {
    const v = (phone) => validateBooking({ ...ok, phone }, today);
    expect(v('123456789')).toEqual({});
    expect(v('1234567890123')).toEqual({});
    expect(v('+27 (82) 123-4567')).toEqual({});
    expect(v('12345678')).toHaveProperty('phone');
    expect(v('12345678901234')).toHaveProperty('phone');
    expect(v('0821234abc')).toHaveProperty('phone');
  });
});
