// Checks the product page reference against the design system, the copy and the home page.
//   node design/pages/product/check.mjs
// Fails if product.html uses a variable that tokens.css does not define, a raw colour, or a raw
// length outside a media query; if a copy key is missing in any language; if the English written
// into the file differs from content/i18n/en.json; if a product.* key is not placed on the page;
// if a CSS rule that also exists in ../home/home.html says something different here; if the page
// has a table or its copy has a figure in any language; or if the page does not end with the seed
// button followed by the secondary partners button.
import fs from 'node:fs';
import path from 'node:path';
const here = import.meta.dirname;
const root = path.resolve(here, '../../..');
const html = fs.readFileSync(process.argv[2] ?? path.join(here, 'product.html'), 'utf8'); // a path may be given, to try the check on a broken copy
const home = fs.readFileSync(path.join(root, 'design/pages/home/home.html'), 'utf8');
const tokens = fs.readFileSync(path.join(root, 'design/tokens.css'), 'utf8');
const errors = [];

const styleOf = (doc) => doc.match(/<style>([\s\S]*?)<\/style>/)[1].replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\("data:[^"]*"\)/g, 'url()');
const css = styleOf(html);
const defined = new Set([...tokens.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
const local = new Set([...css.matchAll(/[{;]\s*(--[\w-]+)\s*:/g)].map((m) => m[1]));
for (const [, name] of css.matchAll(/var\((--[\w-]+)/g)) {
  if (!defined.has(name) && !local.has(name)) errors.push(`undefined variable ${name}`);
}
for (const m of css.matchAll(/#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch|oklab)\(/g)) errors.push(`raw colour ${m[0]}`);
const rules = css.replace(/@media[^{]*\{/g, '@media{');
for (const m of rules.matchAll(/(?<![\w-])\d*\.?\d+(?:px|rem|pt|ms|s)\b/g)) errors.push(`raw value ${m[0]}`);
for (const m of rules.matchAll(/font-family:\s*(?!var\(|inherit)[^;}]+/g)) errors.push(`raw font ${m[0]}`);
const breakpoints = [...new Set([...css.matchAll(/@media \(min-width:([\d.]+rem)\)/g)].map((m) => m[1]))];

// The same selector in the same media query must carry the same declarations as on the home page.
// A stylesheet becomes a map: "<media>|<selector>" -> its declarations, joined in source order.
const table = (sheet) => {
  const out = new Map();
  const add = (media, block) => {
    for (const [, selector, body] of block.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const key = `${media}|${selector.trim().replace(/\s+/g, ' ')}`;
      out.set(key, [out.get(key), body.trim().replace(/\s+/g, ' ').replace(/;$/, '')].filter(Boolean).join(';'));
    }
  };
  let rest = sheet;
  for (const [whole, media, inner] of sheet.matchAll(/@media ([^{]+)\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)) { add(media.trim(), inner); rest = rest.replace(whole, ''); }
  add('', rest.replace(/@(?:keyframes|container)[^{]+\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '')); // a rule inside @container is not the plain rule
  return out;
};
const mine = table(css);
const theirs = table(styleOf(home));
// Rules that are meant to differ go here, each with its reason: ['<media>|<selector>', 'why'].
const differs = new Map([
  ['|.hero__visual', 'the home page adds position:relative, to hold the control that stops its breathing halo; this page has no loop and no control'],
]);
let shared = 0;
for (const [key, value] of mine) {
  if (!theirs.has(key)) continue;
  shared += 1;
  if (theirs.get(key) !== value && !differs.has(key)) errors.push(`rule "${key.replace(/^\|/, '')}" differs from the home page`);
}
for (const key of differs.keys()) if (mine.get(key) === theirs.get(key)) errors.push(`rule "${key}" is listed as different from the home page but is the same`);

const langs = ['en', 'th', 'vi', 'id'];
const dict = Object.fromEntries(langs.map((l) => [l, JSON.parse(fs.readFileSync(path.join(root, `content/i18n/${l}.json`), 'utf8'))]));
const get = (o, key) => key.split('.').reduce((a, k) => a?.[k], o);
const used = new Set();
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
for (const [, key, text] of html.matchAll(/data-i18n="([\w.]+)"[^>]*>([^<]*)</g)) {
  used.add(key);
  for (const l of langs) if (typeof get(dict[l], key) !== 'string') errors.push(`${key} missing in ${l}`);
  if (decode(text) !== get(dict.en, key)) errors.push(`${key}: English in product.html differs from en.json`);
}
for (const [, attr, key] of html.matchAll(/data-i18n-attr="([\w-]+):([\w.]+)"/g)) {
  used.add(key);
  for (const l of langs) if (typeof get(dict[l], key) !== 'string') errors.push(`${key} missing in ${l}`);
  const at = html.indexOf(`data-i18n-attr="${attr}:${key}"`);
  const tag = html.slice(html.lastIndexOf('<', at), html.indexOf('>', at));
  const value = tag.match(new RegExp(`${attr}="([^"]*)"`))?.[1];
  if (value !== get(dict.en, key)) errors.push(`${key}: ${attr} in product.html differs from en.json`);
}
// Keys the page does not show: the head metadata.
// product.daily.* is the block of three small cards that point 6 replaced; the keys leave en.json with the PR that changes src/.
const notShown = new Set(['product.meta.title', 'product.meta.description', 'product.daily.kicker', 'product.daily.title', 'product.daily.intro', 'product.daily.sleepTitle', 'product.daily.sleepBody', 'product.daily.activityTitle', 'product.daily.activityBody', 'product.daily.stressTitle', 'product.daily.stressBody', 'product.daily.note']);
const walk = (o, p) => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? walk(v, `${p}${k}.`) : [`${p}${k}`]));
const productKeys = walk(dict.en.product, 'product.');
for (const key of productKeys) if (!used.has(key) && !notShown.has(key)) errors.push(`${key} is not placed on the page`);

// No specification table and no figure of any kind, in any language (nothing about the product is final).
// A digit is the test, Western or Thai, so it does not depend on knowing each language's units.
if (/<table[\s>]/.test(html)) errors.push('the page has a table');
for (const l of langs) for (const key of productKeys) {
  const m = get(dict[l], key).match(/[\d\u0E50-\u0E59]+/);
  if (m) errors.push(`${key} in ${l} has a figure: ${m[0]}`);
}

const main = html.slice(html.indexOf('<main>'), html.indexOf('</main>'));
const buttons = [...main.matchAll(/<a class="(button[^"]*)"[^>]*data-i18n="([\w.]+)"/g)].map((m) => `${m[2]}${m[1].includes('--secondary') ? ' (secondary)' : ''}`);
if (buttons.slice(-2).join(', ') !== 'cta.seed, cta.partners (secondary)') errors.push(`the page ends with "${buttons.slice(-2).join(', ')}", not the seed button then the secondary partners button`);
// The day timeline (P0-29): the App sketch shows no value, only dashes; the daytime stop is the dashed one and carries the
// in-development tag; no hour is written on it.
const day = html.match(/<ol class="day"[\s\S]*?<\/ol>/)?.[0] ?? '';
const sketch = day.match(/<div class="mini"[\s\S]*?<\/div>/)?.[0] ?? '';
if (!sketch) errors.push('the day timeline has no App sketch');
else {
  const dashes = (sketch.match(/<span class="mini__dash">—<\/span>/g) || []).length;
  const words = sketch.replace(/<[^>]+>/g, '').replace(/—/g, '').trim();
  if (dashes !== 3 || words) errors.push(`the App sketch shows something other than three dashes: "${words}"`);
}
const dayStop = day.match(/<li class="seg seg--day[\s\S]*?<\/li>/)?.[0] ?? '';
if (!dayStop.includes('data-i18n="points.beyond.tag"')) errors.push('the daytime stop does not carry the in-development tag');
if (/[\d\u0E50-\u0E59]/.test(day.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ''))) errors.push('the day timeline writes a figure');
const goldPoints = (html.match(/data-gold-host[ >=]/g) || []).length;
// The gold is spent on the two markers only: no drawing, edge or text may take it (sections 3 and 12.1).
for (const m of css.matchAll(/([^{}]+)\{[^{}]*var\(--(?:color|glow)-highlight\)[^{}]*\}/g)) {
  if (m[1].trim() !== '.kicker--point::before') errors.push(`gold used outside the two markers: ${m[1].trim()}`);
}
const h1 = (html.match(/<h1[ >]/g) || []).length;
if (h1 !== 1) errors.push(`${h1} h1 elements`);
const primary = (html.match(/class="button"/g) || []).length;

console.log(`variables used: ${new Set([...css.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1])).size} (local: ${[...local].join(', ')})`);
console.log(`breakpoints: ${breakpoints.join(', ')}`);
console.log(`rules shared with the home page: ${shared} of ${mine.size}, ${differs.size} meant to differ`);
console.log(`copy keys placed: ${used.size}, in ${langs.length} languages`);
console.log(`gold points: ${goldPoints}; h1: ${h1}; primary buttons: ${primary}; buttons in main: ${buttons.join(', ')}`);
if (errors.length) { console.error(errors.map((e) => `✗ ${e}`).join('\n')); process.exit(1); }
console.log('product.html: tokens only, copy complete in 4 languages, shared rules match the home page ✓');
