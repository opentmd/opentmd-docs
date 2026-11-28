#!/usr/bin/env node
/**
 * Fail if a local href/src in the built site does not resolve to a file.
 *
 * Markdown links are checked before the build by check-docs-links.sh; this
 * script covers what the build rewrites (assets, page slugs, absolute paths)
 * and would otherwise only surface as a 404 in production.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'site', 'dist');

async function walk(dir) {
  const out = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

async function isFile(file) {
  try {
    return (await fs.stat(file)).isFile();
  } catch {
    return false;
  }
}

const htmlFiles = (await walk(DIST)).filter((f) => f.endsWith('.html'));
const missing = [];
let checked = 0;

for (const file of htmlFiles) {
  const html = await fs.readFile(file, 'utf8');
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    let href = match[1];
    // External URLs, anchors and inline schemes are out of scope.
    if (/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(href)) continue;
    href = href.split('#')[0].split('?')[0];
    if (!href) continue;

    let decoded = href;
    try {
      decoded = decodeURIComponent(href);
    } catch {
      // Keep the raw value when it is not valid percent-encoding.
    }

    let target = decoded.startsWith('/')
      ? path.join(DIST, decoded)
      : path.resolve(path.dirname(file), decoded);
    if (decoded.endsWith('/')) target = path.join(target, 'index.html');

    if (!(await isFile(target))) {
      missing.push(`${path.relative(DIST, file)} → ${href}`);
    }
    checked++;
  }
}

if (missing.length) {
  console.error('error: broken local links in the built site:');
  for (const item of missing) console.error(`  ${item}`);
  process.exit(1);
}

console.log(`OK: ${checked} local href/src targets resolve in ${htmlFiles.length} HTML files`);
