/**
 * Single source of truth for site-wide structure: locales, pages, reserved routes.
 * Navigation, hreflang, the language switcher, the sitemap and the tests all read from here.
 * See docs/adr/0001-architecture.md.
 */

export const SITE_NAME = 'Vowring';
/** Legal entity, English name. Used in Organization structured data. Never translated. */
export const COMPANY_LEGAL_NAME = 'BITEX TECHNOLOGIES COMPANY LIMITED';
/** Footer signature: the registered Chinese name only, shown as is in every language (owner, 12-03). */
export const COMPANY_SIGNATURE = '比特造物有限公司';

/** Cloudflare Pages project. Used to recognise *.pages.dev hosts. */
export const PAGES_PROJECT = 'vowring-site';
export const PAGES_HOST = `${PAGES_PROJECT}.pages.dev`;
/** Canonical production origin. Change here (or set SITE_URL) when the custom domain is bound. */
export const PRODUCTION_URL = 'https://www.vowringai.com';
export const PRODUCTION_BRANCH = 'main';

/**
 * Launch switch. While false, production is served `noindex` like every other environment,
 * so unapproved placeholder content cannot reach search results. Set to true in the launch PR.
 */
export const INDEXING_ENABLED: boolean = true;

/**
 * Launch locales. `en` is the master copy and the x-default.
 * To add a locale: append it here, add LOCALE_META, add content/i18n/<locale>.json.
 * The unit tests fail until the new file has every key.
 */
export const LOCALES = ['en', 'th', 'vi', 'id'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export interface LocaleMeta {
  /** The language's own name, in full. Shown in the lists of languages (header panel, footer, suggestion banner). */
  label: string;
  /**
   * What the header's language button shows next to the globe, for the language the page is in. Not derived from the id:
   * `ZH-HANS` means nothing to a reader of Chinese. The first four keep their code; later languages use a short own name
   * (简体, 繁體, 日本語, 한국어) about as wide as `EN`. The button's accessible name is `a11y.languageNav`, not this.
   */
  short: string;
  htmlLang: string;
  ogLocale: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: { label: 'English', short: 'EN', htmlLang: 'en', ogLocale: 'en_US' },
  th: { label: 'ไทย', short: 'TH', htmlLang: 'th', ogLocale: 'th_TH' },
  vi: { label: 'Tiếng Việt', short: 'VI', htmlLang: 'vi', ogLocale: 'vi_VN' },
  id: { label: 'Bahasa Indonesia', short: 'ID', htmlLang: 'id', ogLocale: 'id_ID' },
};

/**
 * Cookie that remembers a language the visitor picked explicitly (switcher or suggestion banner).
 * Written in the browser, read by the root redirect in functions/index.ts.
 */
export const LOCALE_COOKIE = 'vowring_locale';

export function isLocale(value: string | undefined): value is Locale {
  return (LOCALES as readonly string[]).includes(value ?? '');
}

/**
 * Page registry, aligned with the MVP list.
 * - `live`: has its own file under src/pages/[locale]/; linked from nav/footer; in the sitemap.
 * - `planned`: rendered by the placeholder route src/pages/[locale]/[...slug].astro so that links
 *   and four-language routing work during development. Never in nav/footer, never indexed,
 *   never in the sitemap. None may remain when INDEXING_ENABLED is turned on.
 * - `reserved`: registered for a later batch but not built at all, so every language answers with
 *   its 404 page (noindex), exactly like RESERVED_SEGMENTS. Never linked, never in the sitemap,
 *   no "coming soon" text. To ship one: add src/pages/[locale]/<slug>.astro and set it 'live'.
 *   (P0-21, pm 12-05: science/about/faq/terms/news follow in the second batch, within 7 days.)
 */
export type PageId =
  | 'home'
  | 'science'
  | 'about'
  | 'faq'
  | 'seed'
  | 'partners'
  | 'privacy'
  | 'cookies'
  | 'terms'
  | 'news';
export type PageStatus = 'live' | 'planned' | 'reserved';
export type PagePlacement = 'nav' | 'footer' | 'none';

export interface PageDef {
  id: PageId;
  /** URL segment after the locale. Same in every language; '' is the locale home. */
  slug: string;
  status: PageStatus;
  /** Where the page is listed once it is live. The two form pages are linked explicitly. */
  placement: PagePlacement;
}

export const PAGES: readonly PageDef[] = [
  { id: 'home', slug: '', status: 'live', placement: 'none' },
  { id: 'science', slug: 'science', status: 'reserved', placement: 'nav' },
  { id: 'about', slug: 'about', status: 'reserved', placement: 'nav' },
  { id: 'faq', slug: 'faq', status: 'reserved', placement: 'nav' },
  { id: 'seed', slug: 'seed', status: 'live', placement: 'none' },
  { id: 'partners', slug: 'partners', status: 'live', placement: 'none' },
  { id: 'privacy', slug: 'privacy', status: 'live', placement: 'footer' },
  { id: 'cookies', slug: 'cookies', status: 'live', placement: 'footer' },
  { id: 'terms', slug: 'terms', status: 'reserved', placement: 'footer' },
  { id: 'news', slug: 'news', status: 'reserved', placement: 'none' },
];

/**
 * First path segments (after the locale, or at the root) that pages must not use.
 * `api` is served by Pages Functions; `shop` / `account` / `app` are held for possible
 * future features and are intentionally not built, so they answer with the 404 page.
 */
export const RESERVED_SEGMENTS = ['api', 'shop', 'account', 'app'] as const;

export type ContentPageId = Exclude<PageId, 'home'>;
export type ContentPage = PageDef & { id: ContentPageId };

/** Live pages listed in one area of the chrome. Planned pages are never listed. */
export function listedPages(placement: Exclude<PagePlacement, 'none'>): ContentPage[] {
  return PAGES.filter((p): p is ContentPage => p.placement === placement && p.status === 'live' && p.id !== 'home');
}

export function getPage<Id extends PageId>(id: Id): PageDef & { id: Id } {
  const page = PAGES.find((p): p is PageDef & { id: Id } => p.id === id);
  if (!page) throw new Error(`Unknown page id: ${id}`);
  return page;
}

/** `/en/`, `/th/privacy/` — always with a trailing slash. */
export function localizedPath(locale: Locale, slug = ''): string {
  const clean = slug.replace(/^\/+|\/+$/g, '');
  return clean ? `/${locale}/${clean}/` : `/${locale}/`;
}

export function pagePath(locale: Locale, id: PageId): string {
  return localizedPath(locale, getPage(id).slug);
}
