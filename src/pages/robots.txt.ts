import type { APIRoute } from 'astro';
import { deployEnv } from '../config/env';

/**
 * Crawling is allowed in every environment on purpose: preview builds are kept out of search
 * results by `X-Robots-Tag: noindex`, which a crawler can only obey if it is allowed to fetch
 * the page. A `Disallow` here would hide that header and leave bare URLs indexable.
 */
export const GET: APIRoute = () => {
  const lines = ['User-agent: *', 'Disallow:'];
  if (deployEnv.indexable) lines.push('', `Sitemap: ${deployEnv.siteUrl}/sitemap-index.xml`);
  return new Response(`${lines.join('\n')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
