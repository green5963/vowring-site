// Checks the home page reference against the design system and the copy.
//   node design/pages/home/check.mjs
// Fails if home.html uses a variable that tokens.css does not define, a raw colour, or a raw
// length outside a media or container query, or a query that system.md does not list; if a copy key is missing
// in any language; if the English written into the file differs from content/i18n/en.json; if a home.* key
// is not placed on the page; or if anything loops other than the halo's breath with its stop control.
import fs from 'node:fs';
import path from 'node:path';
const here = import.meta.dirname;
const root = path.resolve(here, '../../..');
const html = fs.readFileSync(process.argv[2] ?? path.join(here, 'home.html'), 'utf8'); // a path may be given, to try the check on a broken copy
const tokens = fs.readFileSync(path.join(root, 'design/tokens.css'), 'utf8');
const errors = [];

const css = html.match(/<style>([\s\S]*?)<\/style>/)[1].replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\("data:[^"]*"\)/g, 'url()');
const defined = new Set([...tokens.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
const local = new Set([...css.matchAll(/[{;]\s*(--[\w-]+)\s*:/g)].map((m) => m[1]));
const set = new Set(['--mx', '--my']); // written by the pointer script
for (const [, name] of css.matchAll(/var\((--[\w-]+)/g)) {
  if (!defined.has(name) && !local.has(name) && !set.has(name)) errors.push(`undefined variable ${name}`);
}
for (const m of css.matchAll(/#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch|oklab)\(/g)) errors.push(`raw colour ${m[0]}`);
const rules = css.replace(/@(?:media|container)[^{]*\{/g, '@media{'); // query conditions cannot read variables
for (const m of rules.matchAll(/(?<![\w-])\d*\.?\d+(?:px|rem|pt|ms|s)\b/g)) errors.push(`raw value ${m[0]}`);
for (const m of rules.matchAll(/font-family:\s*(?!var\(|inherit)[^;}]+/g)) errors.push(`raw font ${m[0]}`);
const breakpoints = [...new Set([...css.matchAll(/@media \(min-width:([\d.]+rem)\)/g)].map((m) => m[1]))];
// A query condition is the one place a raw length may stand, so every one is listed in system.md, section 4:
// two widths in @media, nothing on height there, and one container query (the halo's row under 5rem).
for (const [, kind, condition] of css.matchAll(/@(media|container)([^{]*)\{/g)) {
  const lengths = condition.match(/\d*\.?\d+[a-z]+\b/g) ?? [];
  const listed = kind === 'container' ? condition.replace(/\s/g, '') === '(max-height:5rem)' : !/height/.test(condition) && lengths.every((v) => ['48rem', '64rem'].includes(v));
  if (!listed) errors.push(`query not listed in system.md: @${kind}${condition.trimEnd()}`);
}

const langs = ['en', 'th', 'vi', 'id'];
const dict = Object.fromEntries(langs.map((l) => [l, JSON.parse(fs.readFileSync(path.join(root, `content/i18n/${l}.json`), 'utf8'))]));
const get = (o, key) => key.split('.').reduce((a, k) => a?.[k], o);
const used = new Set();
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
for (const [, key, text] of html.matchAll(/data-i18n="([\w.]+)"[^>]*>([^<]*)</g)) {
  used.add(key);
  for (const l of langs) if (typeof get(dict[l], key) !== 'string') errors.push(`${key} missing in ${l}`);
  if (decode(text) !== get(dict.en, key)) errors.push(`${key}: English in home.html differs from en.json`);
}
for (const [, attr, key] of html.matchAll(/data-i18n-attr="([\w-]+):([\w.]+)"/g)) {
  used.add(key);
  for (const l of langs) if (typeof get(dict[l], key) !== 'string') errors.push(`${key} missing in ${l}`);
  const tag = html.slice(html.lastIndexOf('<', html.indexOf(`data-i18n-attr="${attr}:${key}"`)), html.indexOf('>', html.indexOf(`data-i18n-attr="${attr}:${key}"`)));
  const value = tag.match(new RegExp(`${attr}="([^"]*)"`))?.[1];
  if (value !== get(dict.en, key)) errors.push(`${key}: ${attr} in home.html differs from en.json`);
}
// Keys the page does not show: the head metadata, and two placeholders from before the copy existed.
// home.what.body is the paragraph the three points replaced; it leaves en.json with the PR that changes src/.
const notShown = new Set(['home.meta.title', 'home.meta.description', 'home.description', 'home.lead', 'home.what.body']);
const walk = (o, p) => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? walk(v, `${p}${k}.`) : [`${p}${k}`]));
for (const key of walk(dict.en.home, 'home.')) if (!used.has(key) && !notShown.has(key)) errors.push(`${key} is not placed on the page`);

const goldPoints = (html.match(/data-gold(-host)?[ >=]/g) || []).length;
const h1 = (html.match(/<h1[ >]/g) || []).length;
if (h1 !== 1) errors.push(`${h1} h1 elements`);
const primary = (html.match(/class="button"/g) || []).length;
// A loop must be the halo's breath, must have its stop control, and must not exist without scripts.
const loops = [...css.matchAll(/([^{}]+)\{[^{}]*\binfinite\b[^{}]*\}/g)].map((m) => m[1].trim());
for (const sel of loops) {
  if (!/^\.js \.halo__/.test(sel)) errors.push(`looping animation outside the halo, or not under html.js: ${sel}`);
}
if (loops.length && !/<button[^>]*aria-pressed="false"[^>]*data-breath/.test(html)) errors.push('a loop without its stop control');
if (loops.length && !/play-state:paused/.test(css)) errors.push('a loop that cannot be paused');

console.log(`variables used: ${new Set([...css.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1])).size} (local: ${[...local].join(', ')})`);
console.log(`breakpoints: ${breakpoints.join(', ')}`);
console.log(`copy keys placed: ${used.size}, in ${langs.length} languages`);
console.log(`gold points: ${goldPoints}; h1: ${h1}; primary buttons: ${primary}; looping layers: ${loops.length}`);
if (errors.length) { console.error(errors.map((e) => `✗ ${e}`).join('\n')); process.exit(1); }
console.log('home.html: tokens only, copy complete in 4 languages ✓');
