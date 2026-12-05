import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LOCALE,
  INDEXING_ENABLED,
  LOCALES,
  LOCALE_META,
  PAGES,
  RESERVED_SEGMENTS,
  getPage,
  isLocale,
  listedPages,
  localizedPath,
  pagePath,
} from '../../src/config/site';

describe('locales', () => {
  it('launch set is en, th, vi, id with en as default', () => {
    expect([...LOCALES]).toEqual(['en', 'th', 'vi', 'id']);
    expect(DEFAULT_LOCALE).toBe('en');
  });

  it('every locale has metadata', () => {
    for (const locale of LOCALES) expect(LOCALE_META[locale].label).toBeTruthy();
  });

  it('isLocale rejects anything else', () => {
    expect(isLocale('th')).toBe(true);
    expect(isLocale('zh')).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });
});

describe('page registry', () => {
  it('ids and slugs are unique', () => {
    expect(new Set(PAGES.map((p) => p.id)).size).toBe(PAGES.length);
    expect(new Set(PAGES.map((p) => p.slug)).size).toBe(PAGES.length);
  });

  it('slugs are lowercase url segments', () => {
    for (const page of PAGES) expect(page.slug).toMatch(/^([a-z0-9]+(-[a-z0-9]+)*)?$/);
  });

  it('the two form pages keep their agreed addresses', () => {
    expect(getPage('seed').slug).toBe('seed');
    expect(getPage('partners').slug).toBe('partners');
  });

  it('nav and footer list live pages only', () => {
    for (const page of [...listedPages('nav'), ...listedPages('footer')]) expect(page.status).toBe('live');
  });

  it('launch guard: once indexing is enabled no placeholder page may remain', () => {
    const planned = PAGES.filter((p) => p.status === 'planned').map((p) => p.id);
    if (INDEXING_ENABLED) expect(planned).toEqual([]);
  });

  it('reserved pages are never listed in nav or footer', () => {
    const listed = [...listedPages('nav'), ...listedPages('footer')].map((p) => p.id);
    for (const page of PAGES.filter((p) => p.status === 'reserved')) expect(listed).not.toContain(page.id);
  });

  it('no page uses a reserved segment or a locale code', () => {
    const forbidden: string[] = [...RESERVED_SEGMENTS, ...LOCALES];
    for (const page of PAGES) expect(forbidden).not.toContain(page.slug.split('/')[0]);
  });
});

describe('paths', () => {
  it('always start with the locale and end with a slash', () => {
    expect(localizedPath('en')).toBe('/en/');
    expect(localizedPath('th', 'product')).toBe('/th/product/');
    expect(localizedPath('vi', '/product/')).toBe('/vi/product/');
    expect(pagePath('id', 'home')).toBe('/id/');
  });
});
