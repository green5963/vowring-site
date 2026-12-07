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
  for (const locale of LOCALES) {
    it(`${locale}: the full label starts with the short one`, () => {
      const t = useTranslations(locale);
      expect(t('cta.seed').startsWith(t('cta.seedShort')), `${t('cta.seed')} / ${t('cta.seedShort')}`).toBe(true);
      expect(t('cta.seedShort').length).toBeLessThan(t('cta.seed').length);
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
