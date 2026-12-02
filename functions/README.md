# functions/ — Cloudflare Pages Functions

Server-side code, deployed by Cloudflare Pages together with the static site.
`public/_routes.json` limits Functions to `/` and `/api/*`; every page is a static file and
never depends on a Function to render.

| File | Route | Purpose |
|---|---|---|
| `index.ts` | `/` | 302 to a language home: language cookie, then `Accept-Language`, then `/en/` |
| `api/health.ts` | `GET /api/health` | Smoke-test endpoint |
| `api/seed.ts` | `POST /api/seed` | Seed-user application (JSON). Repeat email: stores nothing, answers exactly like success (S4) |
| `api/partners.ts` | `POST /api/partners` | Partnership enquiry (JSON), same rules |
| `_lib/forms.ts` | — | Validation, Turnstile check, insert; response contract in its header comment |

Bindings: `DB` (D1) and `TURNSTILE_SECRET`. Production and preview must use separate bindings (database,
bot-protection keys), configured per environment in the Pages project, never in this repository.

Functions do not run under `npm run dev` / `npm run preview`; open `/en/` directly when working locally.
