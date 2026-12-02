import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

// Runs in plain Node at build time (templates are rendered inside vite.config),
// so read the Lucide SVGs straight from disk, lazily, and cache them.
const iconsDir = join(dirname(createRequire(import.meta.url).resolve('lucide-static/package.json')), 'icons');
const cache = new Map();

function load(name) {
  if (!cache.has(name)) {
    let svg = null;
    if (/^[a-z0-9-]+$/.test(name)) {
      try {
        svg = readFileSync(join(iconsDir, `${name}.svg`), 'utf8');
      } catch {
        svg = null;
      }
    }
    cache.set(name, svg);
  }
  return cache.get(name);
}

export function icon(name, { size = 24, className = '' } = {}) {
  const svg = load(name);
  if (!svg) throw new Error(`Unknown icon: ${name}`);
  const cls = `lucide lucide-${name}${className ? ` ${className}` : ''}`;
  return svg
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<svg[\s\S]*?>/, (open) =>
      open
        .replace(/\sclass="[^"]*"/, '')
        .replace(/\swidth="[^"]*"/, '')
        .replace(/\sheight="[^"]*"/, '')
        .replace('<svg', `<svg class="${cls}" width="${size}" height="${size}" aria-hidden="true" focusable="false"`),
    )
    .trim();
}
