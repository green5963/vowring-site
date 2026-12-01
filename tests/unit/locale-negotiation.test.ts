import { describe, expect, it } from 'vitest';
import { onRequest } from '../../functions/index';
import { localeFromAcceptLanguage, localeFromCookie, pickLocale } from '../../src/lib/locale-negotiation';

describe('localeFromAcceptLanguage', () => {
  it('maps a supported language, with or without region', () => {
    expect(localeFromAcceptLanguage('th')).toBe('th');
    expect(localeFromAcceptLanguage('vi-VN')).toBe('vi');
    expect(localeFromAcceptLanguage('ID')).toBe('id');
  });

  it('honours q-values, then header order', () => {
    expect(localeFromAcceptLanguage('en;q=0.5, th;q=0.9')).toBe('th');
    expect(localeFromAcceptLanguage('fr-FR, fr;q=0.9, id;q=0.8, en;q=0.7')).toBe('id');
    expect(localeFromAcceptLanguage('vi, th')).toBe('vi');
  });

  it('treats q=0 as not acceptable', () => {
    expect(localeFromAcceptLanguage('th;q=0, vi;q=0.1')).toBe('vi');
  });

  it('returns nothing for unsupported, wildcard, empty or malformed headers', () => {
    for (const header of ['ja', '*', '', null, undefined, ';;;,,,']) {
      expect(localeFromAcceptLanguage(header), String(header)).toBeUndefined();
    }
  });

  it('ignores a malformed or out-of-range q instead of dropping the language', () => {
    expect(localeFromAcceptLanguage('th;q=abc')).toBe('th');
    expect(localeFromAcceptLanguage('en, th;q=7')).toBe('en');
    expect(localeFromAcceptLanguage('th;q=1.2.3, vi')).toBe('th');
  });
});

describe('localeFromCookie', () => {
  it('reads the language cookie among others', () => {
    expect(localeFromCookie('a=1; vowring_locale=th; b=2')).toBe('th');
  });

  it('ignores unknown values and other cookies', () => {
    expect(localeFromCookie('vowring_locale=ja')).toBeUndefined();
    expect(localeFromCookie('x_vowring_locale=th')).toBeUndefined();
    expect(localeFromCookie(null)).toBeUndefined();
  });
});

describe('pickLocale', () => {
  it('prefers the remembered choice, then the browser language, then English', () => {
    expect(pickLocale({ cookie: 'vowring_locale=id', acceptLanguage: 'th' })).toBe('id');
    expect(pickLocale({ cookie: 'vowring_locale=ja', acceptLanguage: 'th' })).toBe('th');
    expect(pickLocale({ acceptLanguage: 'ja' })).toBe('en');
    expect(pickLocale({})).toBe('en');
  });
});

describe('GET / (functions/index.ts)', () => {
  const get = (headers: Record<string, string>, url = 'https://example.test/') =>
    onRequest({ request: new Request(url, { headers }) });

  it('answers 302 to the negotiated language and varies on the inputs', () => {
    const response = get({ 'Accept-Language': 'th' });
    expect(response.status).toBe(302);
    expect(response.headers.get('Location')).toBe('/th/');
    expect(response.headers.get('Vary')).toBe('Accept-Language, Cookie');
    expect(response.headers.get('Cache-Control')).toBe('no-store');
  });

  it('falls back to English for an unsupported language or no header', () => {
    expect(get({ 'Accept-Language': 'ja' }).headers.get('Location')).toBe('/en/');
    expect(get({}).headers.get('Location')).toBe('/en/');
  });

  it('keeps the query string, e.g. campaign parameters', () => {
    expect(get({ 'Accept-Language': 'vi' }, 'https://example.test/?utm_source=x').headers.get('Location')).toBe(
      '/vi/?utm_source=x',
    );
  });
});
