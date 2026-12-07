import { describe, expect, it } from 'vitest';
import { DEFAULT_LOCALE, LOCALES } from '../../src/config/site';
import { MESSAGES, flattenKeys, useTranslations } from '../../src/i18n';

const masterKeys = flattenKeys(MESSAGES[DEFAULT_LOCALE]).sort();
const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

describe('message files', () => {
  it('master has keys', () => {
    expect(masterKeys.length).toBeGreaterThan(0);
  });

  for (const locale of LOCALES) {
    it(`${locale}: same keys as ${DEFAULT_LOCALE}`, () => {
      expect(flattenKeys(MESSAGES[locale]).sort()).toEqual(masterKeys);
    });

    it(`${locale}: no empty strings, same {placeholders} as ${DEFAULT_LOCALE}`, () => {
      const t = useTranslations(locale);
      const master = useTranslations(DEFAULT_LOCALE);
      for (const key of masterKeys as Parameters<typeof t>[0][]) {
        expect(t(key).trim(), key).not.toBe('');
        expect(placeholders(t(key)), key).toEqual(placeholders(master(key)));
      }
    });
  }
});

describe('header button', () => {
  // The header button shows `cta.seedShort` and opens a menu whose first entry is `cta.seed`.
  // The entry starts with the button's word, so the two read as one thing.
  // Japanese and Korean write the verb at the end of the phrase, so the short word (応募する,
  // 신청하기) cannot be a prefix there; for those two it only has to be non-empty and appear in
  // `cta.seed` (design, 2026-12-07 17:30, P0-35).
  const VERB_FINAL: string[] = ['ja', 'ko'];
  for (const locale of LOCALES) {
    it(`${locale}: the full label starts with the short one`, () => {
      const t = useTranslations(locale);
      const full = t('cta.seed');
      const short = t('cta.seedShort');
      if (VERB_FINAL.includes(locale)) {
        expect(short.trim(), `${full} / ${short}`).not.toBe('');
        expect(full.includes(short), `${full} / ${short}`).toBe(true);
      } else {
        expect(full.startsWith(short), `${full} / ${short}`).toBe(true);
      }
      expect(short.length).toBeLessThan(full.length);
    });
  }
});

describe('useTranslations', () => {
  it('returns the string for the requested locale', () => {
    expect(useTranslations('en')('notFound.title')).toBe('Page not found');
    expect(useTranslations('th')('notFound.title')).not.toBe('Page not found');
  });

  it('throws on an unknown key instead of rendering nothing', () => {
    expect(() => useTranslations('en')('no.such.key' as never)).toThrow(/Missing message/);
  });
});
