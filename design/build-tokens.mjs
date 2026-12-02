#!/usr/bin/env node
// Generates design/tokens.css from design/tokens.json and checks colour contrast.
//   node design/build-tokens.mjs           write tokens.css, print the contrast table
//   node design/build-tokens.mjs --check   fail if tokens.css is stale or a contrast pair is below its minimum
// No dependencies.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (name) => fileURLToPath(new URL(name, import.meta.url));
const src = JSON.parse(readFileSync(here('tokens.json'), 'utf8'));
const check = process.argv.includes('--check');

const decl = (tokens, indent = '  ') =>
  Object.entries(tokens)
    .map(([name, value]) => `${indent}--${name}: ${value};`)
    .join('\n');

const { dark, light } = src.themes;
const themeKeys = (t) => Object.keys(t.tokens).join(',');
if (themeKeys(dark) !== themeKeys(light)) {
  throw new Error('Dark and light themes must define the same tokens in the same order.');
}

const baseBlocks = Object.entries(src.base)
  .map(([group, tokens]) => `  /* ${group} */\n${decl(tokens)}`)
  .join('\n\n');
const aliasBlock = Object.entries(src.aliases.tokens)
  .map(([legacy, current]) => `  --${legacy}: var(--${current});`)
  .join('\n');
const localeBlocks = Object.entries(src.locales)
  .map(([lang, { note, tokens }]) => `/* ${note} */\n:lang(${lang}) {\n${decl(tokens)}\n}`)
  .join('\n\n');

const css = `/*
 * Design tokens — owned by design. GENERATED from design/tokens.json by
 * design/build-tokens.mjs; edit the JSON, not this file.
 * Components may only use these variables, never raw colours, sizes or font names.
 * ${src.meta.name} ${src.meta.version} — direction ${src.meta.direction}.
 */
:root {
  color-scheme: dark;

  /* colour — dark theme (default). ${dark.note} */
${decl(dark.tokens)}

${baseBlocks}

  /* ${src.aliases.note} */
${aliasBlock}
}

/* colour — light theme. ${light.note} */
[data-theme='light'] {
  color-scheme: light;
${decl(light.tokens)}
}

${localeBlocks}
`;

// --- contrast (WCAG 2.x relative luminance) ---
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const failures = [];
const rows = [];
for (const [themeName, theme] of Object.entries(src.themes)) {
  for (const { fg, bg, min } of src.contrast.pairs) {
    const r = ratio(theme.tokens[fg], theme.tokens[bg]);
    const ok = r >= min;
    rows.push(`${ok ? 'ok  ' : 'FAIL'} ${themeName.padEnd(5)} ${fg.padEnd(18)} on ${bg.padEnd(21)} ${r.toFixed(2).padStart(5)}  (min ${min})`);
    if (!ok) failures.push(`${themeName}: ${fg} on ${bg} is ${r.toFixed(2)}, needs ${min}`);
  }
}

if (check) {
  if (readFileSync(here('tokens.css'), 'utf8') !== css) {
    failures.push('design/tokens.css is out of date: run `node design/build-tokens.mjs`.');
  }
} else {
  writeFileSync(here('tokens.css'), css);
  console.log(rows.join('\n'));
  console.log(`\nWrote design/tokens.css (${css.split('\n').length} lines).`);
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
if (check) console.log(`tokens.css is up to date; ${rows.length} contrast pairs pass.`);
