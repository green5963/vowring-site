import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { deployEnv } from '../../src/config/env';
import { COMPANY_LEGAL_NAME, DEFAULT_LOCALE, LOCALES, LOCALE_META, PAGES as ALL_PAGES, RESERVED_SEGMENTS, localizedPath } from '../../src/config/site';
import { useTranslations } from '../../src/i18n';

// Pages that produce HTML. `reserved` pages are not built and answer with the 404 page.
const PAGES = ALL_PAGES.filter((p) => p.status !== 'reserved');
const RESERVED_PAGES = ALL_PAGES.filter((p) => p.status === 'reserved');

/**
 * Checks on the built site in dist/. Run after `npm run build` with the same SITE_ENV, so the
 * expectations (indexable or not, site origin) match the build under test.
 */
const DIST = join(import.meta.dirname, '../../dist');

const read = (path: string) => readFileSync(join(DIST, path), 'utf8');
const pageFile = (urlPath: string) => join(urlPath, 'index.html');

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith('.html') ? [relative(DIST, path).split(sep).join('/')] : [];
  });
}

function alternates(html: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const [, lang, href] of html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)) {
    map.set(lang as string, href as string);
  }
  return map;
}

const internalLinks = (html: string) => [...html.matchAll(/<a\b[^>]*\shref="(\/[^"#?]*)/g)].map((m) => m[1] as string);
const hasNoindexMeta = (html: string) => /<meta name="robots" content="noindex/.test(html);

it('dist exists (run `npm run build` first)', () => {
  expect(existsSync(DIST)).toBe(true);
});

describe('every page exists in every language', () => {
  for (const locale of LOCALES) {
    for (const page of PAGES) {
      const urlPath = localizedPath(locale, page.slug);
      it(urlPath, () => {
        const html = read(pageFile(urlPath));
        expect(html).toContain(`<html lang="${LOCALE_META[locale].htmlLang}"`);
        expect(html).toMatch(/<title>[^<]+<\/title>/);
        expect(html).toMatch(/<meta name="description" content="[^"]+"/);
        expect(html).toContain('<h1');
      });
    }
  }
});

describe('hreflang', () => {
  for (const page of PAGES) {
    it(`/${page.slug}: every language lists all languages plus x-default, with identical targets`, () => {
      const expected = new Map<string, string>(
        LOCALES.map((l) => [LOCALE_META[l].htmlLang, `${deployEnv.siteUrl}${localizedPath(l, page.slug)}`]),
      );
      // The home page's x-default is `/`, which negotiates the language; other pages use English.
      const xDefault = page.slug === '' ? '/' : localizedPath(DEFAULT_LOCALE, page.slug);
      expected.set('x-default', `${deployEnv.siteUrl}${xDefault}`);

      for (const locale of LOCALES) {
        const html = read(pageFile(localizedPath(locale, page.slug)));
        expect(alternates(html), locale).toEqual(expected);
        expect(html).toContain(`<link rel="canonical" href="${deployEnv.siteUrl}${localizedPath(locale, page.slug)}"`);
      }
      // Every target is a page that was actually built (`/` is answered by functions/index.ts).
      for (const href of expected.values()) {
        const path = new URL(href).pathname;
        if (path !== '/') expect(existsSync(join(DIST, pageFile(path))), href).toBe(true);
      }
    });
  }
});

describe('links', () => {

  it('every internal link on every page leads to a built page', () => {
    for (const file of htmlFiles(DIST)) {
      for (const href of internalLinks(read(file))) {
        expect(existsSync(join(DIST, pageFile(href))), `${file} -> ${href}`).toBe(true);
      }
    }
  });

  it('every page, 404 included, links straight to a form page in its own language', () => {
    for (const locale of LOCALES) {
      const forms = [localizedPath(locale, 'seed'), localizedPath(locale, 'partners')];
      const files = [`${locale}/404.html`, ...PAGES.map((p) => pageFile(localizedPath(locale, p.slug)))];
      for (const file of files) {
        expect(internalLinks(read(file)).some((href) => forms.includes(href)), file).toBe(true);
      }
    }
  });

  it('the header of every page, 404 included, has the apply menu from the start: the short label opens two entries, the seed form then the partners form', () => {
    for (const locale of LOCALES) {
      const t = useTranslations(locale);
      const files = [`${locale}/404.html`, ...PAGES.map((p) => pageFile(localizedPath(locale, p.slug)))];
      for (const file of files) {
        const html = read(file);
        const header = html.slice(html.indexOf('<header'), html.indexOf('</header>'));
        const menu = header.match(/<div class="header__slot"[^>]*>\s*<details\b[^>]*>\s*<summary\b[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/);
        expect(menu, file).not.toBeNull();
        const [, summary = '', panel = ''] = menu ?? [];
        const text = (x: string) => x.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '|').split('|').map((y) => y.trim()).filter(Boolean);
        expect(text(summary), file).toEqual([t('cta.seedShort')]);
        expect([...panel.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)].map((m) => m[1]), file).toEqual([localizedPath(locale, 'seed'), localizedPath(locale, 'partners')]);
        expect(text(panel), file).toEqual([t('cta.seed'), t('cta.partners')]);
        // Nothing waits for a scroll any more: no hook for it in the page, no rule for it in the styles.
        expect(html, file).not.toMatch(/has-cta|data-actions/);
      }
    }
  });

  it('placeholder pages are linked only as form targets or from their own language switcher', () => {
    const formSlugs = ['seed', 'partners'];
    const hidden = PAGES.filter((p) => p.status === 'planned' && !formSlugs.includes(p.slug));
    for (const locale of LOCALES) {
      const links = internalLinks(read(pageFile(localizedPath(locale))));
      for (const page of hidden) expect(links, page.id).not.toContain(localizedPath(locale, page.slug));
    }
  });
});

describe('language switcher', () => {
  it('appears in the header (one panel, at every width) and the footer and links every page to the same page in each language', () => {
    for (const locale of LOCALES) {
      for (const page of PAGES) {
        const html = read(pageFile(localizedPath(locale, page.slug)));
        for (const target of LOCALES) {
          const link = `href="${localizedPath(target, page.slug)}" lang="${LOCALE_META[target].htmlLang}" hreflang=`;
          expect(html.split(link).length - 1, `${locale} ${page.id} -> ${target}`).toBe(2);
        }
      }
    }
  });

  it("the header's language button shows the short name of the page's language, hidden from screen readers, after the button's spoken name", () => {
    for (const locale of LOCALES) {
      for (const page of PAGES) {
        const html = read(pageFile(localizedPath(locale, page.slug)));
        const header = html.slice(html.indexOf('<header'), html.indexOf('</header>'));
        const summary = header.match(/<details class="disclosure disclosure--lang"[^>]*>\s*<summary\b[^>]*>([\s\S]*?)<\/summary>/)?.[1] ?? '';
        const visible = [...summary.matchAll(/<span aria-hidden="true"[^>]*>([^<]*)<\/span>/g)].map((m) => m[1]);
        expect(visible, `${locale} ${page.id}`).toEqual([LOCALE_META[locale].short]);
        expect(summary, `${locale} ${page.id}`).toMatch(/<span class="visually-hidden"[^>]*>[^<]+<\/span>/);
        expect(header, `${locale} ${page.id}`).not.toContain('class="langs"');
      }
    }
  });
});

describe(`indexing (build: ${deployEnv.name}, indexable: ${deployEnv.indexable})`, () => {
  const headers = read('_headers');
  const globalBlock = headers.split('\n\n').find((b) => b.startsWith('/*\n')) ?? '';

  it('_headers matches the environment', () => {
    expect(headers).toContain(`# Build environment: ${deployEnv.name}`);
    expect(globalBlock.includes('X-Robots-Tag: noindex')).toBe(!deployEnv.indexable);
  });

  it('live pages carry a noindex meta tag only when the build is not indexable', () => {
    for (const locale of LOCALES) {
      for (const page of PAGES.filter((p) => p.status === 'live')) {
        const html = read(pageFile(localizedPath(locale, page.slug)));
        expect(hasNoindexMeta(html), localizedPath(locale, page.slug)).toBe(!deployEnv.indexable);
      }
    }
  });

  it('placeholder and not-found pages are always noindex', () => {
    for (const locale of LOCALES) {
      for (const page of PAGES.filter((p) => p.status === 'planned')) {
        expect(hasNoindexMeta(read(pageFile(localizedPath(locale, page.slug))))).toBe(true);
      }
      expect(hasNoindexMeta(read(`${locale}/404.html`))).toBe(true);
    }
    expect(hasNoindexMeta(read('404.html'))).toBe(true);
  });

  it('robots.txt allows crawling and names the sitemap only when indexable', () => {
    const robots = read('robots.txt');
    expect(robots).not.toMatch(/^Disallow: \//m);
    expect(robots.includes('Sitemap:')).toBe(deployEnv.indexable);
  });

  it('sitemap lists live pages in every language and nothing else', () => {
    const sitemap = read('sitemap-0.xml');
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const expected = LOCALES.flatMap((l) =>
      PAGES.filter((p) => p.status === 'live').map((p) => `${deployEnv.siteUrl}${localizedPath(l, p.slug)}`),
    );
    expect(locs.sort()).toEqual(expected.sort());
  });
});

describe('routing files', () => {
  it('root: handled by a Function, with a static temporary redirect to the default language as fallback', () => {
    expect(JSON.parse(read('_routes.json'))).toEqual({ version: 1, include: ['/', '/api/*'], exclude: [] });
    expect(read('_redirects')).toMatch(new RegExp(`^/ /${DEFAULT_LOCALE}/ 302$`, 'm'));
    expect(existsSync(join(DIST, 'index.html'))).toBe(false);
  });

  it('each language has its own 404.html and no /404/ directory', () => {
    for (const locale of LOCALES) {
      expect(read(`${locale}/404.html`)).toContain(`<html lang="${LOCALE_META[locale].htmlLang}"`);
      expect(existsSync(join(DIST, locale, '404'))).toBe(false);
    }
  });

  it('reserved pages are not built in any language, and nothing links to them', () => {
    for (const page of RESERVED_PAGES) {
      expect(existsSync(join(DIST, page.slug)), page.slug).toBe(false);
      for (const locale of LOCALES) {
        expect(existsSync(join(DIST, locale, page.slug)), `${locale}/${page.slug}`).toBe(false);
        for (const built of PAGES) {
          const links = internalLinks(read(pageFile(localizedPath(locale, built.slug))));
          expect(links, `${locale} ${built.id} -> ${page.id}`).not.toContain(localizedPath(locale, page.slug));
        }
      }
    }
  });

  it('reserved segments are not built', () => {
    for (const segment of RESERVED_SEGMENTS) {
      expect(existsSync(join(DIST, segment)), segment).toBe(false);
      for (const locale of LOCALES) expect(existsSync(join(DIST, locale, segment)), `${locale}/${segment}`).toBe(false);
    }
  });

  it('only known html files are emitted', () => {
    const expected = [
      '404.html',
      ...LOCALES.flatMap((l) => [
        `${l}/404.html`,
        ...PAGES.map((p) => pageFile(localizedPath(l, p.slug)).replace(/^\//, '')),
      ]),
    ];
    expect(htmlFiles(DIST).sort()).toEqual(expected.sort());
  });
  it('legal pages: review notes and lawyer placeholders in the source never reach the HTML, one h1, 404 pages link home and the seed form', () => {
    for (const locale of LOCALES) {
      for (const slug of ['privacy', 'cookies']) {
        const html = read(pageFile(localizedPath(locale, slug)));
        const where = `${locale}/${slug}`;
        expect(html, where).not.toMatch(/<!--(?!\s*(?:\[if|astro))/);
        expect(html, where).not.toContain('-->');
        expect(html, where).not.toContain('待律师');
        expect(html.match(/<h1[ >]/g)?.length, where).toBe(1);
        expect(html, where).toMatch(/<h2[ >]/);
      }
      const nf = read(`${locale}/404.html`);
      expect(nf, `${locale}/404`).toContain(`href="${localizedPath(locale)}"`);
      expect(nf, `${locale}/404`).toContain(`href="${localizedPath(locale, 'seed')}"`);
    }
  });
});

describe('forms', () => {
  it('the line that points to the other form has a space between its question and its link', () => {
    for (const locale of LOCALES) {
      for (const slug of ['seed', 'partners'] as const) {
        const html = read(pageFile(localizedPath(locale, slug)));
        const cross = /<p class="form-cross"[^>]*>([\s\S]*?)<\/p>/.exec(html)?.[1];
        expect(cross, `${locale}/${slug}: .form-cross`).toBeDefined();
        expect(cross, `${locale}/${slug}`).toMatch(/\S\s+<a\b/);
      }
    }
  });
});

// Home v2 (P0-33): the product page is folded into the home page; the selling points are the four scenes (stress, blood oxygen, temperature, sleep).
describe('home v2', () => {
  const count = (html: string, needle: string) => html.split(needle).length - 1;
  const textOf = (html: string) => html.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ');

  it('home: story stage, four scenes with a drawing each, three questions, two closing cards, the #points anchor; the product page is not built', () => {
    for (const locale of LOCALES) {
      const html = read(pageFile(localizedPath(locale)));
      expect(count(html, 'id="story"'), locale).toBe(1);
      expect(count(html, 'data-scene="'), locale).toBe(4);
      expect(count(html, 'id="points"'), locale).toBe(1);
      expect(count(html, '<h1'), locale).toBe(1);
      expect(count(html, 'class="three"'), locale).toBe(1);
      expect(count(html, '<div class="card"><h3>'), locale).toBeGreaterThanOrEqual(5);
      expect(count(html, 'id="clk-t"'), locale).toBe(1);
      expect(count(html, 'id="ringbox" role="img" aria-label="'), locale).toBe(1);
      expect(existsSync(join(DIST, locale, 'product')), locale).toBe(false);
    }
  });

  it('home: the two buttons keep their targets (seed form, partners form) in every language', () => {
    for (const locale of LOCALES) {
      const html = read(pageFile(localizedPath(locale)));
      expect(count(html, `href="${localizedPath(locale, 'seed')}"`), locale).toBeGreaterThanOrEqual(3); // header, hero, closing card
      expect(count(html, `<a class="btn s" href="${localizedPath(locale, 'partners')}">`), locale).toBe(2);
    }
  });

  it('home: the arrow under the sensor text is an in-page link to #points, the first selling-point scene, named in every language; the hero has no third control', () => {
    for (const locale of LOCALES) {
      const html = read(pageFile(localizedPath(locale)));
      const t = useTranslations(locale);
      expect(html, locale).toContain(`<a class="down" href="#points" aria-label="${t('home.sense.next')}">`);
      expect(html.slice(html.indexOf('id="herotext"'), html.indexOf('id="sense"')).match(/<a\b/g), locale).toHaveLength(2);
      expect(html, locale).toContain('id="points"');
      expect(html, locale).not.toContain('href="#"');
    }
  });

  it('home: every scene says its figures are illustrations, in every language; no verdict words in the English copy', () => {
    for (const locale of LOCALES) {
      const html = read(pageFile(localizedPath(locale)));
      const t = useTranslations(locale);
      expect(count(html, `class="cap`), locale).toBe(4);
      expect(count(html, t('home.scene.note')), locale).toBe(3);
      expect(count(html, t('home.scene.noteShape')), locale).toBe(1);
      expect(count(html, `<span class="tag">`), locale).toBe(4);
    }
    // the wellness note ("does not provide medical diagnosis") is the one place these words belong
    const en = textOf(read(pageFile(localizedPath('en')))).replace(useTranslations('en')('common.wellnessNote'), '').toLowerCase();
    for (const word of ['abnormal', 'normal range', 'diagnos', 'risk', 'warning']) expect(en, word).not.toContain(word);
  });

  it('the footer is signed with the English legal name in every language; the Chinese name is on no page', () => {
    for (const file of htmlFiles(DIST)) {
      const html = read(file);
      expect(html, file).not.toContain('比特造物');
      const footer = html.slice(html.indexOf('<footer'));
      if (html.includes('<footer')) expect(footer, file).toContain(`<span translate="no" lang="en">${COMPANY_LEGAL_NAME}</span>`);
    }
  });

  it('nothing links to or lists the product page: nav, footer, sitemap, hreflang', () => {
    for (const file of htmlFiles(DIST)) {
      const html = read(file);
      expect(html, file).not.toMatch(/\/(?:en|th|vi|id)\/product\//);
    }
    const sitemap = readdirSync(DIST).filter((f) => f.startsWith('sitemap'));
    expect(sitemap.length).toBeGreaterThan(0);
    for (const f of sitemap) expect(read(f), f).not.toContain('/product');
  });

  it('/{lang}/product answers 301 to the selling points of the home page, with and without the trailing slash', () => {
    const redirects = read('_redirects');
    for (const locale of LOCALES) {
      for (const from of [`/${locale}/product`, `/${locale}/product/`]) {
        expect(redirects, from).toContain(`${from} /${locale}/#points 301`);
      }
    }
  });
});
