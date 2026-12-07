# content/ — copy, owned by design

- `i18n/<locale>.json`: every string shown on the site. `en.json` is the master; the other
  files must have exactly the same keys (`npm test` fails otherwise).
- Brand and company names are not translated and live in `src/config/site.ts`.
- `{name}` inside a string is a placeholder filled in by code; keep it unchanged in every language.
- `pages/<locale>/<page>.md`: long-form pages (legal, articles); see docs/adr/0001-architecture.md §5
  and "Long-form pages" below.

## Status of the copy

- `common.*`, `home.meta|hero|what|why|stage|closing.*` and `product.*`: home and product page copy,
  master v0.5 (2026-12-02). English passed the internal compliance review; Thai, Vietnamese and
  Indonesian follow the project glossary and have **not** been reviewed by native speakers yet.
- `points.*`, `product.ask.*` and `product.day.*`: the selling points (2026-12-05, P0-28). The home page shows
  `points.quiet` with a drawing and `points.sleep|rhythm|words` as three cards; the product page shows the
  three questions, the day timeline and `points.quiet|beyond`. **The wording is an assumption** until it has been
  checked against the VoW app's development file. `home.what.body` and the old `product.daily.*` block left
  with the pages that showed them; `product.daily.activityTitle` and `.stressTitle` stay as the two labels on
  the daytime stop of the timeline. `common.privacyNote` is not on any page yet.
- `common.wellnessNote` is the site-wide wellness note. It is fixed wording in all four languages;
  do not rephrase it or reuse parts of it elsewhere.
- `form.*`, `seed.*`, `partners.*`, `privacy.meta.*`, `cookies.meta.*`, `a11y.menu` and
  `a11y.opensInNewTab`: the two forms and the page titles and descriptions that go with them,
  master v0.2 (2026-12-02). Same review status as above. `form.*` is shared by both forms.
  - `{privacyPolicy}` in the two consent labels is replaced by a link to the privacy policy whose
    text is `pages.privacy.title`; `{max}` is the message length limit. Both are filled in by code.
  - Submitting the same email address again shows the normal success message. There is
    deliberately no separate "already received" message.
  - `form.country.options.*` are keyed by lower-case ISO 3166-1 codes plus `other`.
- `a11y.*`, `nav.*`, `cta.*`, `pages.*`, `footer.*`, `localeSuggest.*` and `notFound.*` (header,
  footer, language banner, 404) were read through in all four languages for this release and are
  approved as they stand. The exception is `cta.seedShort` (the header button's label below 48rem,
  added 2026-12-07): its four values are engineering's assumption, the first word or two of
  `cta.seed`, and wait for design and a native read. Whatever replaces them must still be the
  start of `cta.seed` in the same language (`npm test` checks this), except `ja` and `ko`, where the
  verb comes last: there the short word only has to be non-empty and contained in `cta.seed`.
  Short words design fixed on 2026-12-07 for the second batch: zh-hans 申请, zh-hant 申請,
  ja 応募する, ko 신청하기 (written into `cta.seedShort` when those four JSON files are added).
- `home.description` and `home.lead` are scaffold placeholders still used by the scaffold home page.
  They go away when the home page is built on the keys above. `placeholder.body` is shown on pages
  that have no content yet.
- Not translated, same spelling and capitals everywhere: `Vowring` (the ring and the site) and `VoW`
  (the companion app).

## Long-form pages

`pages/<locale>/privacy.md` and `pages/<locale>/cookies.md`: Privacy Policy and Cookie Policy,
English master v1 (2026-12-02), in en, th, vi and id.

- English is the master and the version that prevails. The Thai, Vietnamese and Indonesian files
  open with one paragraph that says so and links to the English page; keep it as the first paragraph.
  They follow the project glossary and have **not** been reviewed by native speakers yet.
- Front matter: `title` is the page heading and must be the same string as `pages.<page>.title` in
  `i18n/<locale>.json`; `version` is the version of the English master the file follows and must be
  the same in all four languages. The body has no level-1 heading and starts its sections at `##`.
- The four files of a page have the same blocks in the same order (sections, list items, table rows).
  When the English changes, change the other three in the same pull request.
- HTML comments (`<!-- ... -->`) are open review notes. They stay in the source, word for word the
  same in all four languages, and must never reach the page HTML.
- The R-009 placeholders are filled (2026-12-05, P0-22): the date is `2026-12-05` in all eight files, and requests go through the partnership enquiry form (no email address on the pages). If the merge day changes, change the date in all eight files.
- Links between the two pages are written out per language with the trailing slash (`/th/cookies/`).
- English text kept on purpose in the other languages: the name of the Hong Kong ordinance, the email
  subject `Privacy request` (readers are asked to type it as it is), the cookie name, and product and
  company names.
- Quotation marks are typed as “ ” in the source; there are no straight quotes outside comments.

