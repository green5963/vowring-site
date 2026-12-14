# vowring-site

Vowring official website. Static site built with [Astro](https://astro.build), hosted on Cloudflare Pages.

Architecture and the reasons behind it: [docs/adr/0001-architecture.md](docs/adr/0001-architecture.md).

## Run it

Requires the Node version in `.node-version`.

```sh
npm ci
npm run dev        # http://localhost:4321/en/  (open a language path; `/` only works on Cloudflare)
npm run build      # static site in dist/
npm run verify     # type check, unit tests, build, checks on dist/
```

| Command | What it does |
|---|---|
| `npm run check` | Type-checks `.astro` and `.ts` files |
| `npm test` | Unit tests (`tests/unit`), no build needed |
| `npm run test:dist` | Checks the built site (`tests/site`); run after `npm run build` |

To build and check the production variant locally, set `SITE_ENV=production` for both commands:

```sh
SITE_ENV=production npm run build && SITE_ENV=production npm run test:dist
```

## Where things live

| Path | Contents | Owner |
|---|---|---|
| `content/i18n/` | All visible text, one JSON file per language; `en.json` is the master | design |
| `design/tokens.css` | Colours, type, spacing as CSS variables | design |
| `src/config/site.ts` | Languages, page registry, reserved paths | eng |
| `src/pages/[locale]/` | Pages; every language is served under `/en/`, `/th/`, `/vi/`, `/id/` | eng |
| `functions/` | Cloudflare Pages Functions: `/` (language redirect) and `/api/*` | eng |
| `tests/` | Unit tests and checks on the built site | eng |

## Rules of the road

- No visible text in templates: add a key to every file in `content/i18n/` and use `t('key')`. A test enforces this.
- No raw colours or sizes in components: use the variables from `design/tokens.css`.
- Adding a page: register it in `src/config/site.ts`, add its strings, then add `src/pages/[locale]/<slug>.astro` and set its status to `live`. Until then it is served as an unlisted, `noindex` placeholder.
- Adding a language: add it to `LOCALES` in `src/config/site.ts` and add `content/i18n/<locale>.json`.

## Environments

| Environment | Built from | Search engines |
|---|---|---|
| Production | `main` on Cloudflare Pages | Indexable on `https://www.vowringai.com` (`INDEXING_ENABLED = true` in `src/config/site.ts`, launch PR P0-21); `*.pages.dev` stays `noindex` |
| Preview | any other branch on Cloudflare Pages | always `noindex` |
| Local | your machine or CI | always `noindex` |

Only a production build of a launched site can be indexed; a build that cannot prove it is one ships `noindex`.
CI additionally builds the launch variant (`SITE_ENV=launch`): production as it will be once indexing is on. It exists to be measured by Lighthouse and is never deployed; on Cloudflare Pages `SITE_ENV` is ignored.

`main` is protected: changes land through pull requests only.

## Checks on every pull request

| Check | What must hold | Defined in |
|---|---|---|
| `build` | Type check passes; the site builds in all three variants (production, default, launch) and each passes the checks on `dist/`, including that `noindex` matches the variant | `.github/workflows/ci.yml` |
| `unit` | Unit tests pass | `.github/workflows/ci.yml` |
| `lighthouse` | Mobile Lighthouse on the four language home pages of the launch variant, 3 runs per page, judged on the median run: performance, accessibility, best practices and SEO each ≥ 90, LCP ≤ 2.5 s, the page is indexable, and the core SEO audits pass one by one. CLS > 0.1 or TBT > 200 ms is reported as a warning | `.github/workflows/ci.yml`, `lighthouserc.json` |
| `qa-gate` | The pull request carries the `qa-pass` label, given after its latest commit. New commits remove the label | `.github/workflows/qa-gate.yml` |

`qa-gate` runs on `pull_request`, so it uses the workflow file as the pull request has it: a change to `.github/workflows/qa-gate.yml` in a pull request needs a careful review. (It used `pull_request_target`, which GitHub blocks by default on public repositories since 2 December 2026.)
Lighthouse reports are attached to each run as the `lighthouse-reports` artifact.
