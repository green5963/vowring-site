# functions/ — Cloudflare Pages Functions

Server-side code, deployed by Cloudflare Pages together with the static site.
`public/_routes.json` limits Functions to `/` and `/api/*`; every page is a static file and
never depends on a Function to render.

| File | Route | Purpose |
|---|---|---|
| `index.ts` | `/` | 302 to a language home: language cookie, then `Accept-Language`, then `/en/` |
| `api/health.ts` | `GET /api/health` | Smoke-test endpoint |

Planned, not implemented yet: `POST /api/seed` (seed-user application) and `POST /api/partners`
(partnership enquiry). Production and preview must use separate bindings (database,
bot-protection keys), configured per environment in the Pages project, never in this repository.

Functions do not run under `npm run dev` / `npm run preview`; open `/en/` directly when working locally.
