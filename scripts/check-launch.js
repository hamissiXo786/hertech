// Fails (exit 1) while anything must still be replaced before going live.
// Not part of `npm run build`. Run with: npm run check:launch
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const configPath = resolve(root, 'src/config.js');
const { site } = await import(pathToFileURL(configPath).href);

const problems = [];

// 1. every line ending in `// PLACEHOLDER`, labelled with its key
//    (list entries are labelled like `hours[1]` or `services[battery]`)
let group = null;
let index = 0;
readFileSync(configPath, 'utf8').split('\n').forEach((line, i) => {
  const open = line.match(/^  (\w+): \[\s*$/);
  if (open) { group = open[1]; index = 0; return; }
  if (/^  \],?\s*$/.test(line)) { group = null; return; }
  const isEntry = group && /^\s{4}\{/.test(line);
  const label = isEntry
    ? `${group}[${(line.match(/\b(?:id|name):\s*'([^']+)'/) || [])[1] ?? index}]`
    : (line.match(/^\s*(?:'([^']+)'|([A-Za-z_$][\w$]*))\s*:/) || []).slice(1).find(Boolean) ?? '?';
  if (isEntry) index++;
  if (/\/\/\s*PLACEHOLDER\s*$/.test(line)) problems.push(`src/config.js:${i + 1}  ${label}`);
});

// 2. image keys whose three files are missing (still a placeholder frame)
for (const key of Object.keys(site.images)) {
  const files = [`${key}-640.webp`, `${key}-1280.webp`, `${key}-1280.jpg`];
  const missing = files.filter((f) => !existsSync(resolve(root, 'public/img', f)));
  if (missing.length) problems.push(`image "${key}" still a placeholder frame (missing ${missing.join(', ')})`);
}

// 3. noindex
if (site.launch?.noindex) problems.push('noindex: site.launch.noindex is true (the robots noindex tag is still on)');

if (problems.length) {
  console.error(`Not ready to launch: ${problems.length} item(s) remain\n`);
  for (const p of problems) console.error(`  - ${p}`);
  console.error('\nSee PLACEHOLDERS.md for what to replace each one with.');
  process.exit(1);
}
console.log('Launch check passed: no placeholders remain.');
