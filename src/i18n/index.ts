import en from '../../content/i18n/en.json';
import th from '../../content/i18n/th.json';
import vi from '../../content/i18n/vi.json';
import id from '../../content/i18n/id.json';
import { DEFAULT_LOCALE, type ContentPageId, type Locale } from '../config/site';

/** `en.json` is the master copy: its shape defines the valid keys. */
export type Messages = typeof en;

type Leaves<T, Prefix extends string = ''> = T extends string
  ? Prefix
  : { [K in keyof T & string]: Leaves<T[K], Prefix extends '' ? K : `${Prefix}.${K}`> }[keyof T & string];

/** Dot-separated path to a string in en.json, e.g. `nav.product`. */
export type MessageKey = Leaves<Messages>;

export const MESSAGES: Record<Locale, unknown> = { en, th, vi, id };

function lookup(tree: unknown, key: string): string | undefined {
  let node: unknown = tree;
  for (const part of key.split('.')) {
    if (typeof node !== 'object' || node === null) return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === 'string' ? node : undefined;
}

/** Every `a.b.c` path that ends in a string. Used by the parity tests. */
export function flattenKeys(tree: unknown, prefix = ''): string[] {
  if (typeof tree === 'string') return [prefix];
  if (typeof tree !== 'object' || tree === null) return [];
  return Object.entries(tree).flatMap(([k, v]) => flattenKeys(v, prefix ? `${prefix}.${k}` : k));
}

export type Translate = (key: MessageKey, vars?: Record<string, string>) => string;

/**
 * Returns `t()` for a locale. A key missing from a locale falls back to English so a page never
 * renders blank; tests/unit/i18n.test.ts fails the build pipeline before that can ship.
 * `{name}` placeholders are replaced from `vars`.
 */
export function useTranslations(locale: Locale): Translate {
  return (key, vars) => {
    const template = lookup(MESSAGES[locale], key) ?? lookup(MESSAGES[DEFAULT_LOCALE], key);
    if (template === undefined) throw new Error(`Missing message: ${key}`);
    if (!vars) return template;
    return template.replace(/\{(\w+)\}/g, (match, name: string) => vars[name] ?? match);
  };
}

/** Link text for a page wherever it is linked from (nav, call-to-action buttons, footer). */
export const PAGE_LABEL_KEY: Record<ContentPageId, MessageKey> = {
  product: 'nav.product',
  science: 'nav.science',
  about: 'nav.about',
  faq: 'nav.faq',
  seed: 'cta.seed',
  partners: 'cta.partners',
  privacy: 'pages.privacy.title',
  cookies: 'pages.cookies.title',
  terms: 'pages.terms.title',
  news: 'pages.news.title',
};

export function pageTitleKey(id: ContentPageId): MessageKey {
  return `pages.${id}.title`;
}
