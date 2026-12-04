#!/usr/bin/env node
/*
 * Retakes the link-preview images in public/og/: a 1200x630 screenshot of each public page's hero
 * (header and cookie banner hidden, light theme, motion off). Run it after changing a hero.
 *
 *   make og-images                      # needs `make dev` running with live data OFF (what the public sees)
 *   make og-images BASE=http://localhost:5174 ONLY="home organizers"
 *   CHROMIUM_PATH=/path/to/chrome make og-images   # if Playwright's own browser can't be installed
 *
 * The pages and file names come from src/lib/sharePreview.ts, so a page added there is captured here too.
 * Playwright is not a project dependency: the Makefile runs this through `npm exec --package=playwright`,
 * and this script finds that package through PATH.
 */
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = (process.env.BASE || 'http://localhost:5173').replace(/\/+$/, '');
const only = (process.env.ONLY || '').split(/\s+/).filter(Boolean);

function loadPlaywright() {
  for (const dir of (process.env.PATH || '').split(path.delimiter)) {
    if (!dir.endsWith(path.join('node_modules', '.bin'))) continue;
    const modules = path.dirname(dir);
    if (existsSync(path.join(modules, 'playwright', 'package.json'))) return createRequire(path.join(modules, 'noop.js'))('playwright');
  }
  return createRequire(path.join(root, 'noop.js'))('playwright');
}

// path + image pairs from the share preview list, e.g. ['/organizers', 'organizers.jpg'].
const source = readFileSync(path.join(root, 'src/lib/sharePreview.ts'), 'utf8');
const pages = [...source.matchAll(/path: '([^']+)',[\s\S]*?image: '\/og\/([^']+)'/g)].map(([, route, file]) => ({ route, file }));
if (!pages.length) throw new Error('No pages found in src/lib/sharePreview.ts');

const { chromium } = loadPlaywright();
// CHROMIUM_PATH: use an already-installed browser instead of the one this Playwright version expects.
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const context = await browser.newContext({ viewport: { width: 1440, height: 756 }, deviceScaleFactor: 1200 / 1440, reducedMotion: 'reduce' });
await context.addInitScript(() => {
  localStorage.setItem('theme', 'light');
  localStorage.setItem('genlink_cookie_consent', JSON.stringify({ version: 1, choices: { necessary: true, preferences: true, analytics: false }, timestamp: new Date().toISOString() }));
});
const page = await context.newPage();
const outDir = path.join(root, 'public/og');
mkdirSync(outDir, { recursive: true });

for (const { route, file } of pages) {
  if (only.length && !only.includes(file.replace(/\.jpg$/, ''))) continue;
  await page.goto(base + route, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.addStyleTag({ content: 'header{display:none!important} [role=dialog][aria-labelledby=cookie-banner-title]{display:none!important}' });
  // Skip the space the hidden header leaves, so the hero sits near the top edge.
  await page.evaluate(() => window.scrollTo(0, 56));
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(outDir, file), type: 'jpeg', quality: 82 });
  console.log(`${route} -> public/og/${file}`);
}
await browser.close();
