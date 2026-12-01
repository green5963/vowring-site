# content/ — copy, owned by design

- `i18n/<locale>.json`: every string shown on the site. `en.json` is the master; the other
  files must have exactly the same keys (`npm test` fails otherwise).
- Brand and company names are not translated and live in `src/config/site.ts`.
- `{name}` inside a string is a placeholder filled in by code; keep it unchanged in every language.
- Long-form pages (legal, articles) will be Markdown under `content/pages/<locale>/` once the
  first one exists; see docs/adr/0001-architecture.md §5.

The strings currently in these files are scaffold placeholders, not approved copy.
