# content/ — copy, owned by design

- `i18n/<locale>.json`: every string shown on the site. `en.json` is the master; the other
  files must have exactly the same keys (`npm test` fails otherwise).
- Brand and company names are not translated and live in `src/config/site.ts`.
- `{name}` inside a string is a placeholder filled in by code; keep it unchanged in every language.
- Long-form pages (legal, articles) will be Markdown under `content/pages/<locale>/` once the
  first one exists; see docs/adr/0001-architecture.md §5.

## Status of the copy

- `common.*`, `home.meta|hero|what|why|stage|closing.*` and `product.*`: home and product page copy,
  master v0.5 (2026-12-02). English passed the internal compliance review; Thai, Vietnamese and
  Indonesian follow the project glossary and have **not** been reviewed by native speakers yet.
- `common.wellnessNote` is the site-wide wellness note. It is fixed wording in all four languages;
  do not rephrase it or reuse parts of it elsewhere.
- `home.description` and `home.lead` are scaffold placeholders still used by the scaffold home page.
  They go away when the home page is built on the keys above.
- Everything else is scaffold placeholder text, not approved copy.
- Not translated, same spelling and capitals everywhere: `Vowring` (the ring and the site) and `VoW`
  (the companion app).
