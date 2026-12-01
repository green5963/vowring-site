import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Guards the rule "no user-visible text in templates": copy belongs in content/i18n/*.json.
 * Heuristic: after removing frontmatter, comments, <script>/<style> and {expressions}, an .astro
 * template must contain no letters between tags and no literal text in user-facing attributes.
 */
const ROOT = join(import.meta.dirname, '../../src');

function astroFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return astroFiles(path);
    return entry.name.endsWith('.astro') ? [path] : [];
  });
}

/** Removes `{ ... }` expressions, including nested braces. */
function stripExpressions(source: string): string {
  let depth = 0;
  let out = '';
  for (const char of source) {
    if (char === '{') depth++;
    else if (char === '}') depth = Math.max(0, depth - 1);
    else if (depth === 0) out += char;
  }
  return out;
}

export function findHardcodedText(source: string): string[] {
  const template = stripExpressions(
    source
      .replace(/^---[\s\S]*?\n---/, '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ''),
  );
  const attributes = [...template.matchAll(/\b(?:alt|title|placeholder|aria-label|aria-description)="([^"]*\p{L}[^"]*)"/gu)].map(
    (m) => m[0],
  );
  const text = template
    .replace(/<[^>]*>/g, '\n')
    .replace(/&[a-z]+;|&#\d+;/gi, '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /\p{L}/u.test(line));
  return [...attributes, ...text];
}

describe('findHardcodedText', () => {
  it('flags literal text and literal attributes', () => {
    expect(findHardcodedText('---\nconst a = 1;\n---\n<p>Hello</p>')).toEqual(['Hello']);
    expect(findHardcodedText('<img alt="A ring" src={src} />')).toEqual(['alt="A ring"']);
  });

  it('accepts translated text, symbols and code', () => {
    expect(findHardcodedText('<p>&copy; {year} {t("footer.rights")}.</p>')).toEqual([]);
    expect(findHardcodedText('<a aria-label={t("a.b")} href="/en/">{items.map((i) => <b>{i}</b>)}</a>')).toEqual([]);
    expect(findHardcodedText('<script>var x = "text";</script><style>p { color: red; }</style>')).toEqual([]);
  });
});

describe('templates contain no hard-coded text', () => {
  for (const file of astroFiles(ROOT)) {
    it(relative(ROOT, file), () => {
      expect(findHardcodedText(readFileSync(file, 'utf8'))).toEqual([]);
    });
  }
});
