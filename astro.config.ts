import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { deployEnv } from './src/config/env';
import { DEFAULT_LOCALE, LOCALES, LOCALE_META, PAGES } from './src/config/site';
import { satteri } from '@astrojs/markdown-satteri';
import cloudflarePages from './src/integrations/cloudflare-pages';
import { stripHtmlComments } from './src/lib/strip-html-comments';

// Not-found pages and placeholder pages stay out of the sitemap.
const unlisted = ['404', ...PAGES.filter((p) => p.status === 'planned').map((p) => p.slug)];
const isListed = (url: string) => !unlisted.some((slug) => new URL(url).pathname.endsWith(`/${slug}/`));

// Architecture decisions: docs/adr/0001-architecture.md
export default defineConfig({
  site: deployEnv.siteUrl,
  output: 'static',
  markdown: { processor: satteri({ mdastPlugins: [stripHtmlComments] }) },
  trailingSlash: 'always',
  build: { format: 'directory' },
  i18n: {
    locales: [...LOCALES],
    defaultLocale: DEFAULT_LOCALE,
    // Every language, English included, lives under its own prefix: /en/ /th/ /vi/ /id/
    routing: { prefixDefaultLocale: true },
  },
  integrations: [
    sitemap({
      filter: isListed,
      i18n: {
        defaultLocale: DEFAULT_LOCALE,
        locales: Object.fromEntries(LOCALES.map((l) => [l, LOCALE_META[l].htmlLang])),
      },
    }),
    cloudflarePages(deployEnv),
  ],
});
