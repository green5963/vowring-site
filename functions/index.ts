import { pickLocale } from '../src/lib/locale-negotiation';

/**
 * `/` has no content of its own: it sends the visitor to a language home.
 * Order: language cookie (an explicit earlier choice) > Accept-Language > English.
 * This is the only language decision made at request time; every other URL is a static file
 * and is never redirected. If Functions are unavailable, public/_redirects sends `/` to `/en/`.
 */
export function onRequest({ request }: { request: Request }): Response {
  const url = new URL(request.url);
  const locale = pickLocale({
    cookie: request.headers.get('Cookie'),
    acceptLanguage: request.headers.get('Accept-Language'),
  });
  return new Response(null, {
    status: 302,
    headers: {
      Location: `/${locale}/${url.search}`,
      Vary: 'Accept-Language, Cookie',
      'Cache-Control': 'no-store',
    },
  });
}
