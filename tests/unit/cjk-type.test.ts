import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * Type settings for Chinese, Japanese and Korean (P0-35). The numbers are design's decision of 12-07
 * (h1 leading 1.25, zh/ja headings smaller, ko not, no tracking) and live in design/tokens.json; the home
 * page writes its Latin numbers out in src/styles/home-v2.css, so it needs an override per number.
 * These tests keep the two in step: a number changed in one place and not the other fails here.
 */
const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const tokens = JSON.parse(read('design/tokens.json')) as { locales: Record<string, { tokens: Record<string, string> }> };
const locale = (lang: string) => tokens.locales[lang]?.tokens ?? {};
const homeCss = read('src/styles/home-v2.css');
const fontsCss = read('src/styles/fonts.css');
const CJK = ':is(:lang(zh),:lang(ja),:lang(ko))';
const ZH_JA = ':is(:lang(zh),:lang(ja))';

describe('CJK type tokens', () => {
  it('leading: body 1.75 (ko 1.7), h1 1.25 (ko 1.3), h2/h3 1.3', () => {
    for (const lang of ['zh', 'ja']) {
      expect(locale(lang)['line-height-body'], lang).toBe('1.75');
      expect(locale(lang)['line-height-display'], lang).toBe('1.25');
      expect(locale(lang)['line-height-heading'], lang).toBe('1.3');
    }
    expect(locale('ko')['line-height-body']).toBe('1.7');
    expect(locale('ko')['line-height-display']).toBe('1.3');
    expect(locale('ko')['line-height-heading']).toBe('1.3');
  });

  it('no tracking in any of them', () => {
    for (const lang of ['zh', 'ja', 'ko']) {
      for (const token of ['letter-spacing-display', 'letter-spacing-title', 'letter-spacing-label']) expect(locale(lang)[token], `${lang} ${token}`).toBe('0');
    }
  });

  it('zh and ja headings are set smaller, at most 66px and 50px; ko keeps the Latin sizes', () => {
    for (const lang of ['zh', 'ja']) {
      expect(locale(lang)['font-size-display'], lang).toBe('clamp(2rem, 1.3125rem + 3.6vw, 4.125rem)');
      expect(locale(lang)['font-size-title'], lang).toBe('clamp(1.75rem, 1.3125rem + 1.95vw, 3.125rem)');
    }
    expect(locale('ko')).not.toHaveProperty('font-size-display');
    expect(locale('ko')).not.toHaveProperty('font-size-title');
  });

  it('each language has its own font family, Inter before it', () => {
    const own = { 'zh-Hans': 'Noto Sans SC', 'zh-Hant': 'Noto Sans TC', ja: 'Noto Sans JP', ko: 'Noto Sans KR' };
    for (const [lang, family] of Object.entries(own)) {
      const stack = locale(lang)['font-sans'] ?? '';
      expect(stack.indexOf("'Inter'"), lang).toBeGreaterThanOrEqual(0);
      expect(stack.indexOf(`'${family}'`), lang).toBeGreaterThan(stack.indexOf("'Inter'"));
      for (const [other, otherFamily] of Object.entries(own)) if (other !== lang) expect(stack, `${lang} / ${other}`).not.toContain(otherFamily);
    }
  });
});

describe('home page: every Latin number it writes out is pointed at the CJK tokens', () => {
  const rules = [
    `body.v2${CJK}{line-height:var(--line-height-body)}`,
    `:is(h1,h2,h3,.kicker,.tag,.word)${CJK}{letter-spacing:0}`,
    `h1${CJK}{line-height:var(--line-height-display)}`,
    `:is(h2,h3)${CJK}{line-height:var(--line-height-heading)}`,
    `h1${ZH_JA}{font-size:var(--font-size-display)}`,
    `h2${ZH_JA}{font-size:var(--font-size-title)}`,
  ];
  for (const rule of rules) it(rule, () => expect(homeCss).toContain(rule));

  it('the overrides come after the rules they replace', () => {
    const first = Math.min(...rules.map((r) => homeCss.indexOf(r)));
    for (const latin of ['h1{font-size:', 'h2{font-size:', '.v2 .kicker{', '.panel h3{', '.three h3{', '.word{', '.tag{']) {
      expect(homeCss.indexOf(latin), latin).toBeGreaterThanOrEqual(0);
      expect(homeCss.lastIndexOf(latin), latin).toBeLessThan(first);
    }
  });
});

describe('punctuation alias', () => {
  const faces = [...fontsCss.matchAll(/@font-face\{font-family:'Vowring Punct (SC|TC|JP)';([^}]*)\}/g)].map((m) => ({ family: m[1], body: m[2] ?? '' }));
  const ranges: Record<string, string> = { SC: 'U+00B7,U+2014,U+2026,U+201C-201D', TC: 'U+00B7,U+2014,U+2026', JP: 'U+2014-2015,U+2026' };

  it('one face per weight (400, 500, 600) for Simplified Chinese, Traditional Chinese and Japanese; none for Korean', () => {
    for (const family of ['SC', 'TC', 'JP']) {
      expect(faces.filter((f) => f.family === family).map((f) => f.body.match(/font-weight:(\d+)/)?.[1]), family).toEqual(['400', '500', '600']);
    }
    expect(fontsCss).not.toContain('Vowring Punct KR');
  });

  it('holds only the marks Inter would draw the Latin way; curly quotes only in Simplified Chinese; never the apostrophe', () => {
    for (const face of faces) {
      expect(face.body, face.family).toContain(`unicode-range:${ranges[face.family]}`);
      expect(face.body, face.family).not.toMatch(/U\+2018|U\+2019/);
    }
  });

  it('costs no download in the first step: every source is a local font', () => {
    for (const face of faces) expect(face.body, face.family).not.toContain('url(');
  });

  it('stands first in the zh-Hans, zh-Hant and ja stacks, and is not in the others', () => {
    const first = { 'zh-Hans': 'SC', 'zh-Hant': 'TC', ja: 'JP' };
    for (const [lang, family] of Object.entries(first)) expect(locale(lang)['font-sans'], lang).toMatch(new RegExp(`^'Vowring Punct ${family}', 'Inter', `));
    for (const lang of ['ko', 'th']) expect(locale(lang)['font-sans'], lang).not.toContain('Vowring Punct');
  });
});
