// Runs public/api/book.php for real under `php -S`, with sendmail replaced by a
// script that saves each message to a temp file instead of sending it.
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtempSync, writeFileSync, chmodSync, readdirSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const hasPhp = spawnSync('php', ['-v']).status === 0;
const root = resolve(import.meta.dirname, '../..');

const freePort = () =>
  new Promise((res, rej) => {
    const s = createServer();
    s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)); });
    s.on('error', rej);
  });

async function startServer() {
  const dir = mkdtempSync(join(tmpdir(), 'hertech-php-'));
  const mailDir = join(dir, 'mail');
  const logDir = join(dir, 'log');
  spawnSync('mkdir', ['-p', mailDir, logDir]);
  const sendmail = join(dir, 'fake-sendmail.sh');
  writeFileSync(sendmail, '#!/bin/sh\ncat > "$MAIL_DIR/$(date +%s%N)-$$.eml"\n');
  chmodSync(sendmail, 0o755);
  const port = await freePort();
  const proc = spawn('php', ['-S', `127.0.0.1:${port}`, '-t', 'public', '-d', `sendmail_path=${sendmail} -t`, '-d', 'display_errors=0'], {
    cwd: root,
    env: { ...process.env, MAIL_DIR: mailDir, HERTECH_LOG_DIR: logDir },
    stdio: 'ignore',
  });
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 100; i++) {
    try { await fetch(`${base}/api/book.php`); break; } catch { await new Promise((r) => setTimeout(r, 50)); }
  }
  return {
    base, logDir,
    mails: () => readdirSync(mailDir).sort().map((f) => readFileSync(join(mailDir, f), 'utf8')),
    post: (body, headers = {}) => fetch(`${base}/api/book.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
    stop: () => { proc.kill(); rmSync(dir, { recursive: true, force: true }); },
  };
}

const future = () => { const d = new Date(Date.now() + 3 * 864e5); return d.toISOString().slice(0, 10); };
const valid = (over = {}) => ({
  id: 'HT-123456', name: 'Thandi Mokoena', phone: '082 123 4567', device: 'iPhone 12', issue: 'screen',
  date: future(), time: 'morning', notes: 'Cracked & dead', company: '', ...over,
});
const decodeSubject = (mail) => {
  const m = /^Subject: =\?UTF-8\?B\?([^?]+)\?=/m.exec(mail);
  return m ? Buffer.from(m[1], 'base64').toString('utf8') : null;
};

describe.skipIf(!hasPhp)('book.php', () => {
  let s;
  beforeAll(async () => { s = await startServer(); }, 20000);
  afterAll(() => s && s.stop());

  it('accepts a valid booking, emails it and logs a CSV row', async () => {
    const r = await s.post(valid());
    expect(r.status).toBe(200);
    expect(r.headers.get('content-type')).toContain('application/json');
    expect(await r.json()).toEqual({ ok: true, id: 'HT-123456' });
    const mails = s.mails();
    expect(mails).toHaveLength(1);
    const m = mails[0];
    expect(m).toMatch(/^To: bookings@example\.com/mi);
    expect(m).toMatch(/^From: bookings@127\.0\.0\.1\r?$/m);
    expect(decodeSubject(m)).toBe('New HerTech booking HT-123456 — Cracked screen');
    expect(m).toMatch(/Content-Type: text\/plain; charset=UTF-8/);
    for (const t of ['Thandi Mokoena', '082 123 4567', 'iPhone 12', 'Cracked screen', 'Morning', 'Cracked & dead', 'Received:', 'https://wa.me/27821234567', 'tel:+27821234567']) {
      expect(m).toContain(t);
    }
    const csv = readFileSync(join(s.logDir, 'bookings.csv'), 'utf8');
    expect(csv).toContain('"HT-123456","Thandi Mokoena","082 123 4567","iPhone 12","Cracked screen"');
  });

  const invalid = {
    'short name': { name: 'A' },
    'long name': { name: 'x'.repeat(81) },
    'short phone': { phone: '12345678' },
    'long phone': { phone: '1'.repeat(14) },
    'letters in phone': { phone: '082 abc 4567' },
    'empty device': { device: '  ' },
    'long device': { device: 'x'.repeat(81) },
    'unknown issue': { issue: 'nope' },
    'unknown time': { time: 'night' },
    'bad date format': { date: '12/12/2030' },
    'impossible date': { date: '2030-02-31' },
    'past date': { date: '2020-01-01' },
    'long notes': { notes: 'x'.repeat(501) },
    'bad id': { id: 'HT-12' },
    'non-string name': { name: ['a', 'b'] },
  };
  for (const [label, over] of Object.entries(invalid)) {
    it(`rejects ${label}`, async () => {
      const before = s.mails().length;
      const r = await s.post(valid(over));
      expect(r.status).toBe(422);
      const j = await r.json();
      expect(j.ok).toBe(false);
      expect(j.error).toBe('invalid');
      expect(s.mails()).toHaveLength(before);
    });
  }

  it('rejects CR/LF header injection in every single-line field', async () => {
    const before = s.mails().length;
    for (const f of ['name', 'phone', 'device', 'issue', 'date', 'time', 'id']) {
      const r = await s.post(valid({ [f]: `${valid()[f]}\r\nBcc: x@y.z` }));
      expect(r.status, f).toBe(422);
    }
    expect((await s.post(valid({ name: 'Eve\r\nBcc: x@y.z' }))).status).toBe(422);
    expect(s.mails()).toHaveLength(before);
  });

  it('allows multi-line notes without letting them reach the headers', async () => {
    const r = await s.post(valid({ notes: 'line one\nBcc: x@y.z\u0007' }));
    expect(r.status).toBe(200);
    const m = s.mails().at(-1);
    const [head] = m.split(/\r?\n\r?\n/);
    expect(head).not.toMatch(/Bcc:/i);
    expect(head).not.toContain('line one');
    expect(m).not.toContain('\u0007');
  });

  it('honeypot: ok but no mail and no log row', async () => {
    const before = s.mails().length;
    const csvBefore = readFileSync(join(s.logDir, 'bookings.csv'), 'utf8');
    const r = await s.post(valid({ company: 'Acme Spam' }));
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true });
    expect(s.mails()).toHaveLength(before);
    expect(readFileSync(join(s.logDir, 'bookings.csv'), 'utf8')).toBe(csvBefore);
  });

  it('GET is 405', async () => {
    const r = await fetch(`${s.base}/api/book.php`);
    expect(r.status).toBe(405);
    expect(r.headers.get('allow')).toBe('POST');
    expect((await r.json()).ok).toBe(false);
  });

  it('rejects a bad JSON body with 400', async () => {
    expect((await s.post('not json')).status).toBe(400);
  });

  it('wrong Origin is 403, matching Origin is fine', async () => {
    const before = s.mails().length;
    const bad = await s.post(valid({ id: 'HT-222222' }), { Origin: 'https://evil.example' });
    expect(bad.status).toBe(403);
    expect(s.mails()).toHaveLength(before);
    const ok = await s.post(valid({ id: 'HT-333333' }), { Origin: s.base });
    expect(ok.status).toBe(200);
  });
});

describe.skipIf(!hasPhp)('book.php rate limit and mail failure', () => {
  let s;
  beforeAll(async () => { s = await startServer(); }, 20000);
  afterAll(() => s && s.stop());

  it('allows 5 bookings then answers 429', async () => {
    for (let i = 0; i < 5; i++) expect((await s.post(valid({ id: `HT-00000${i}` }))).status).toBe(200);
    const r = await s.post(valid({ id: 'HT-000009' }));
    expect(r.status).toBe(429);
    expect(await r.json()).toEqual({ ok: false, error: 'rate_limited' });
    expect(s.mails()).toHaveLength(5);
  });
});

describe.skipIf(!hasPhp)('book.php when mail() fails', () => {
  it('returns 502 mail_failed but still logs', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'hertech-php-'));
    const logDir = join(dir, 'log');
    spawnSync('mkdir', ['-p', logDir]);
    const failer = join(dir, 'fail.sh');
    writeFileSync(failer, '#!/bin/sh\ncat >/dev/null\nexit 1\n');
    chmodSync(failer, 0o755);
    const port = await freePort();
    const proc = spawn('php', ['-S', `127.0.0.1:${port}`, '-t', 'public', '-d', `sendmail_path=${failer}`], {
      cwd: root, env: { ...process.env, HERTECH_LOG_DIR: logDir }, stdio: 'ignore',
    });
    try {
      for (let i = 0; i < 100; i++) {
        try { await fetch(`http://127.0.0.1:${port}/api/book.php`); break; } catch { await new Promise((r) => setTimeout(r, 50)); }
      }
      const r = await fetch(`http://127.0.0.1:${port}/api/book.php`, { method: 'POST', body: JSON.stringify(valid()) });
      expect(r.status).toBe(502);
      expect(await r.json()).toEqual({ ok: false, error: 'mail_failed' });
      expect(existsSync(join(logDir, 'bookings.csv'))).toBe(true);
    } finally {
      proc.kill();
      rmSync(dir, { recursive: true, force: true });
    }
  }, 20000);
});
