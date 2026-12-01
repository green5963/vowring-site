/**
 * GET /api/health — proves the Pages Functions pipeline is deployed. Used by release smoke tests.
 * Functions only run for paths under /api/; every page is a static file.
 */
export function onRequestGet(): Response {
  return Response.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
}
