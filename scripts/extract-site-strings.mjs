#!/usr/bin/env node
// Lists every t('common.site.…', 'English fallback') call in src/ and checks it
// against src/lib/i18n/resources/pages/site.ts.
// Usage: node scripts/extract-site-strings.mjs          report problems, exit 1 if any
//        node scripts/extract-site-strings.mjs --list   also print every key with its fallback
//        node scripts/extract-site-strings.mjs --json   print { "site.a.b": "fallback" } only
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const PREFIX = 'common.site.';
const RESOURCE = 'src/lib/i18n/resources/pages/site.ts';

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(p) ? [p] : [];
});

// Reads one string literal starting at src[i] (', " or `). Returns its value and
// the index after it, or null when it is not a plain literal (e.g. contains ${}).
const readLiteral = (src, i) => {
  const quote = src[i];
  if (!`'"\``.includes(quote)) return null;
  let value = '';
  for (let j = i + 1; j < src.length; j += 1) {
    const c = src[j];
    if (c === '\\') {
      const n = src[j + 1];
      if (n === 'u') { value += String.fromCharCode(parseInt(src.slice(j + 2, j + 6), 16)); j += 5; continue; }
      value += n === 'n' ? '\n' : n === 't' ? '\t' : n === '\n' ? '' : n;
      j += 1;
    } else if (c === quote) return { value, end: j + 1 };
    else if (quote === '`' && c === '$' && src[j + 1] === '{') return null;
    else if (quote !== '`' && c === '\n') return null;
    else value += c;
  }
  return null;
};
const skipSpace = (src, i) => { while (/\s/.test(src[i] ?? '')) i += 1; return i; };

const uses = new Map(); // key (without "common.") -> Map(fallback -> [places])
const unresolved = []; // calls whose key or fallback is not one plain literal

for (const file of walk('src')) {
  if (file === RESOURCE) continue;
  const src = readFileSync(file, 'utf8');
  const at = (i) => `${file}:${src.slice(0, i).split('\n').length}`;
  let inCalls = 0;
  for (const call of src.matchAll(/(?<![\w.$])t\(\s*/g)) {
    const keyStart = call.index + call[0].length;
    if (!src.startsWith(PREFIX, keyStart + 1)) continue;
    inCalls += 1;
    const key = readLiteral(src, keyStart);
    if (!key) { unresolved.push(`${at(keyStart)}: key is built at run time`); continue; }
    let i = skipSpace(src, key.end);
    const fallback = src[i] === ',' ? readLiteral(src, skipSpace(src, i + 1)) : null;
    i = fallback ? skipSpace(src, fallback.end) : i;
    if (src[i] === ',') i = skipSpace(src, i + 1); // trailing comma
    if (!fallback || src[i] !== ')') { unresolved.push(`${at(keyStart)}: ${key.value} has no plain literal fallback`); continue; }
    const name = key.value.slice('common.'.length);
    if (!uses.has(name)) uses.set(name, new Map());
    const byText = uses.get(name);
    byText.set(fallback.value, [...(byText.get(fallback.value) ?? []), at(keyStart)]);
  }
  // A key mentioned outside a t(...) call (stored in data, passed to a helper) is not seen above.
  const mentions = src.split(PREFIX).length - 1;
  if (mentions !== inCalls) unresolved.push(`${file}: ${mentions - inCalls} mention(s) of ${PREFIX} outside a t() call`);
}

const keys = [...uses.keys()].sort();
const flat = Object.fromEntries(keys.map((k) => [k, [...uses.get(k).keys()][0]]));
if (process.argv.includes('--json')) { console.log(JSON.stringify(flat, null, 1)); process.exit(0); }
if (process.argv.includes('--list')) for (const k of keys) console.log(`${k}\t${JSON.stringify(flat[k])}`);

const conflicts = keys.filter((k) => uses.get(k).size > 1);
// "a.b" and "a.b.c" cannot both be leaves of one nested object.
const prefixClashes = keys.filter((k, n) => keys[n + 1]?.startsWith(`${k}.`));

// Flatten the resource file: drop its type-only lines and evaluate the object literal.
const flatten = (node, path = '', out = {}) => {
  for (const [k, v] of Object.entries(node ?? {})) {
    if (v && typeof v === 'object') flatten(v, `${path}${k}.`, out); else out[`${path}${k}`] = v;
  }
  return out;
};
let resource = null;
if (existsSync(RESOURCE)) {
  const body = readFileSync(RESOURCE, 'utf8').replace(/^import .*$/m, '').replace(/export const \w+:[^=]+=/, 'return');
  resource = new Function(body)();
}

let problems = unresolved.length + conflicts.length + prefixClashes.length;
const section = (title, lines) => { console.log(`${title}: ${lines.length}`); lines.forEach((l) => console.log(`  ${l}`)); };
console.log(`keys: ${keys.length}`);
section('not a plain literal', unresolved);
section('one key, several fallbacks', conflicts.flatMap((k) => [k, ...[...uses.get(k)].map(([text, places]) => `    ${JSON.stringify(text)}  ${places.join(' ')}`)]));
section('key is a prefix of another key', prefixClashes);
if (!resource) { console.log(`${RESOURCE} not found`); problems += 1; } else {
  // Only the site subtree is checked: the file also holds French for a few older keys.
  const en = flatten(resource.en.site, 'site.');
  for (const lang of ['en', 'fr']) {
    const have = flatten(resource[lang].site, 'site.');
    const missing = keys.filter((k) => typeof have[k] !== 'string' || !have[k]);
    const extra = Object.keys(have).filter((k) => !(k in flat));
    // Placeholders such as {count} must survive translation unchanged.
    const placeholders = (s) => (String(s).match(/\{\{?\w+\}?\}/g) ?? []).sort().join(' ');
    const broken = keys.filter((k) => have[k] && placeholders(have[k]) !== placeholders(flat[k]));
    section(`missing from ${lang}`, missing);
    section(`extra in ${lang}`, extra);
    section(`placeholders differ in ${lang}`, broken);
    problems += missing.length + extra.length + broken.length;
  }
  const stale = keys.filter((k) => k in en && en[k] !== flat[k]);
  section('en differs from the fallback in source', stale);
  problems += stale.length;
}
console.log(problems ? `\n${problems} problem(s)` : '\nOK');
process.exit(problems ? 1 : 0);
