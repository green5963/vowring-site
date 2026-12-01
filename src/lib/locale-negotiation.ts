import { DEFAULT_LOCALE, LOCALES, LOCALE_COOKIE, type Locale } from '../config/site';

/** Pure functions shared by the root redirect (functions/index.ts) and its tests. No Node or DOM APIs. */

function matchLocale(tag: string): Locale | undefined {
  const lower = tag.trim().toLowerCase();
  const primary = lower.split('-')[0];
  return LOCALES.find((l) => l.toLowerCase() === lower) ?? LOCALES.find((l) => l.toLowerCase() === primary);
}

/** Value of the language cookie, if it names a language the site has. */
export function localeFromCookie(cookieHeader: string | null | undefined): Locale | undefined {
  for (const part of (cookieHeader ?? '').split(';')) {
    const [name, ...rest] = part.split('=');
    if (name?.trim() === LOCALE_COOKIE) return matchLocale(rest.join('='));
  }
  return undefined;
}

/** First supported language in an Accept-Language header, by descending q; `q=0` means "not acceptable". */
export function localeFromAcceptLanguage(header: string | null | undefined): Locale | undefined {
  const ranges = (header ?? '')
    .split(',')
    .map((item, index) => {
      const [tag = '', ...params] = item.split(';');
      // A missing or malformed q counts as 1: a sloppy header should not cost the visitor their language.
      const q = Number(params.map((p) => /^\s*q=([0-9.]+)\s*$/.exec(p)?.[1]).find((v) => v !== undefined) ?? 1);
      return { tag: tag.trim(), weight: Number.isFinite(q) ? Math.min(q, 1) : 1, index };
    })
    .filter((r) => r.tag !== '' && r.tag !== '*' && r.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.index - b.index);
  for (const range of ranges) {
    const locale = matchLocale(range.tag);
    if (locale) return locale;
  }
  return undefined;
}

/** Language for a visitor arriving at `/`: remembered choice, then browser language, then the default. */
export function pickLocale(input: { cookie?: string | null; acceptLanguage?: string | null }): Locale {
  return localeFromCookie(input.cookie) ?? localeFromAcceptLanguage(input.acceptLanguage) ?? DEFAULT_LOCALE;
}
