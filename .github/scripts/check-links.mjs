// Checks that every local href/src in the site's HTML files points at a file
// that exists. External links, anchors and data: URLs are skipped.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, dirname, resolve, sep } from 'node:path';

const root = resolve('.');
const skipDirs = new Set(['.git', 'node_modules']);

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') && entry.name !== '.nojekyll') continue;
    if (skipDirs.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(path));
    else if (entry.name.endsWith('.html')) out.push(path);
  }
  return out;
}

const external = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;
const attr = /(?:href|src)\s*=\s*["']([^"']*)["']/gi;

let checked = 0;
const failures = [];

for (const file of walk(root)) {
  const html = readFileSync(file, 'utf8');
  const shown = file.slice(root.length + 1);
  for (const match of html.matchAll(attr)) {
    let ref = match[1].trim();
    if (!ref || ref.startsWith('#') || external.test(ref)) continue;
    ref = ref.split(/[?#]/)[0];
    if (!ref) continue;
    try {
      ref = decodeURIComponent(ref);
    } catch {
      failures.push(`${shown}: malformed URL ${match[1]}`);
      continue;
    }
    const target = ref.startsWith('/') ? join(root, ref) : resolve(dirname(file), ref);
    if (!target.startsWith(root + sep) && target !== root) {
      failures.push(`${shown}: ${match[1]} points outside the site`);
      continue;
    }
    checked += 1;
    try {
      statSync(target);
    } catch {
      const line = html.slice(0, match.index).split('\n').length;
      failures.push(`${shown}:${line}: ${match[1]}`);
    }
  }
}

if (failures.length) {
  console.error(`Broken local references (${failures.length}):`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log(`All ${checked} local references resolve.`);
