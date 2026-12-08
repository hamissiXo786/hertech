// Fails (exit 1) while anything must still be replaced before going live.
// Not part of `npm run build`. Run with: npm run check:launch
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const MARKER = /\/\/\s*placeholder\b/i;

// Pure: returns a list of human-readable blockers ([] means ready to launch).
//   configText   raw text of src/config.js
//   site         the parsed `site` object
//   imageExists  (filename) => boolean, for files in public/img
//   apiConfigText  raw text of public/api/config.php ('' skips the check)
export function findLaunchBlockers({ configText, site, imageExists, headText = '', apiConfigText = '' }) {
  const out = [];
  if (typeof configText !== 'string' || !configText.trim() || !site || typeof site !== 'object') {
    return ['config: src/config.js could not be read or parsed'];
  }

  // 1. marker comments, labelled with their key (list entries: `hours[1]`, `services[battery]`)
  let group = null;
  let index = 0;
  configText.split('\n').forEach((line, i) => {
    const open = line.match(/^  (\w+): \[\s*$/);
    if (open) { group = open[1]; index = 0; return; }
    if (/^  \],?\s*$/.test(line)) { group = null; return; }
    const isEntry = group && /^\s{4}\{/.test(line);
    const label = isEntry
      ? `${group}[${(line.match(/\b(?:id|name):\s*'([^']+)'/) || [])[1] ?? index}]`
      : (line.match(/^\s*(?:'([^']+)'|([A-Za-z_$][\w$]*))\s*:/) || []).slice(1).find(Boolean) ?? '?';
    if (isEntry) index++;
    if (!/^\s*\/\//.test(line) && MARKER.test(line)) out.push(`src/config.js:${i + 1}  ${label}  (// PLACEHOLDER marker)`);
  });

  // 2. value backstops, in case someone deleted a marker without replacing the value
  for (const s of site.services ?? []) {
    if (/R_{3,}/.test(String(s.priceFrom ?? ''))) out.push(`services[${s.id}].priceFrom is still "${s.priceFrom}"`);
  }
  for (const k of ['phoneDisplay', 'phoneTel', 'whatsapp']) {
    const digits = String(site[k] ?? '').replace(/\D/g, '');
    if (!digits || /^(27)?0+$/.test(digits)) out.push(`${k} is empty or all zeros (ignoring a +27 prefix) ("${site[k]}")`);
  }
  for (const k of ['address', 'mapQuery']) {
    const v = typeof site[k] === 'string' ? site[k] : JSON.stringify(site[k] ?? '');
    if (/placeholder|your suburb/i.test(v)) out.push(`${k} still contains placeholder text`);
  }
  if (/example\.com/i.test(configText)) out.push('config still contains an example.com address');

  // 3. images: files must exist, and a credit means it is still a stock photo
  for (const [key, img] of Object.entries(site.images ?? {})) {
    const missing = [`${key}-640.webp`, `${key}-1280.webp`, `${key}-1280.jpg`].filter((f) => !imageExists(f));
    if (missing.length) out.push(`image "${key}" still a placeholder frame (missing ${missing.join(', ')})`);
    if (img?.credit) out.push(`image "${key}" is still a credited stock photo (${img.credit.author}); replace with her own photo and set credit to null`);
  }

  // 4. noindex
  if (site.launch?.noindex) out.push('noindex: site.launch.noindex is true (the robots noindex tag is still on)');

  // 5. og:image must be an absolute https:// URL for link previews (read from src/head.js text)
  const og = (String(headText).match(/property="og:image"\s+content="([^"]*)"/) || [])[1];
  if (og !== undefined && !/^https:\/\//i.test(og)) out.push(`og:image is "${og}" in src/head.js; it must be an absolute https:// URL`);

  // 6. booking emails: the inbox in public/api/config.php must not still be the example address
  const to = (String(apiConfigText).match(/['"]to['"]\s*=>\s*['"]([^'"]*)['"]/) || [])[1];
  if (to !== undefined && /example\.com/i.test(to)) out.push(`public/api/config.php: "to" is still "${to}"; set the real bookings inbox`);

  return out;
}

async function main() {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const configPath = resolve(root, 'src/config.js');
  let blockers;
  try {
    const configText = readFileSync(configPath, 'utf8');
    const { site } = await import(pathToFileURL(configPath).href);
    blockers = findLaunchBlockers({ configText, site, imageExists: (f) => existsSync(resolve(root, 'public/img', f)), headText: readFileSync(resolve(root, 'src/head.js'), 'utf8'), apiConfigText: readFileSync(resolve(root, 'public/api/config.php'), 'utf8') });
  } catch (e) {
    blockers = [`config: src/config.js could not be read or parsed (${e.message})`];
  }
  if (blockers.length) {
    console.error(`Not ready to launch: ${blockers.length} item(s) remain\n`);
    for (const p of blockers) console.error(`  - ${p}`);
    console.error('\nSee PLACEHOLDERS.md for what to replace each one with.');
    process.exit(1);
  }
  console.log('Launch check passed: no placeholders remain.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
