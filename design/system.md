# Vowring design system · v0.4

Direction A, "Moonlit Night": the night is on your side. Deep indigo instead of black, soft
moonlight blue for anything you can act on, and one small point of gold.
Everything here is a CSS variable in `tokens.css`; `specimen.html` shows it rendered.

Two ideas run through every rule below. **Calm comes from taking away**: space, few colours,
one thing to look at per screen. **Finish comes from small things done exactly**: tracking set
per language, edges one pixel wide, corners that nest, motion that slows to a stop. Each rule
is written so that it can be measured.

## 1. Colour

Two themes with the same variable names. **Dark is the default** and carries the brand pages
(home, product, seed, partners). **Light** is for long reading pages (legal, FAQ, articles):
set `data-theme="light"` on `<html>`. The theme is chosen per page, not from the visitor's
system setting.

| Variable | Use it for | Never for |
|---|---|---|
| `--color-bg` | Page background | |
| `--color-surface` | Cards, form fields | |
| `--color-surface-raised` | The one raised card in a section, banners | |
| `--color-text` | Headings and body text | |
| `--color-text-muted` | Lead paragraphs, captions, inactive navigation | |
| `--color-text-disabled` | Disabled controls only | Any text that must be read |
| `--color-border` | Outlines of controls (inputs, the current language) | Decorative lines |
| `--color-divider` | The line between two sections of a page, the line above the footer | Card edges (use `--color-hairline`), control outlines (too faint) |
| `--color-hairline` | The 1px edge of a card, a media frame, the header bar, a banner | Control outlines: it is far below 3:1 on purpose |
| `--color-hairline-strong` | The same edge while the card is hovered | |
| `--color-accent` | Things you can act on: buttons, links, the current-page marker | Decoration |
| `--color-accent-hover`, `--color-accent-active` | Hover and pressed states of the above | |
| `--color-on-accent` | Text on an accent-filled button | |
| `--color-highlight` | The single gold point: the dot on the halo and on the eyebrow | Text, fills, more than one spot per screen |
| `--color-glow` | Background glow and gradients behind the halo | Text |
| `--color-focus` | The keyboard focus ring | |
| `--color-error`, `--color-success` | Form messages, always with an icon or words | The only signal of a state |

Contrast is checked by `build-tokens.mjs` for both themes: text pairs at 4.5:1 or better,
control outlines, the focus ring and the gold point at 3:1 or better. The gold point is
decoration, so WCAG does not ask for this; it is held to 3:1 so that it never disappears. That
is why the light theme uses a deeper gold than the dark theme.

- **Proportion**: about 60% background, 30% neutrals (surfaces and text), 10% accent. The
  accent never fills a large area; the gold is one point.
- **No pure black, no pure white surfaces.** The darkest colour is the indigo `--color-bg`;
  light surfaces are a cool near-white. The one exception is `--color-on-accent` in the light
  theme (`#FFFFFF` text on a button): a small area that needs the contrast.
- **Three lines, three jobs, never swapped.** `--color-border` is the outline of a control
  that must be found to be used (input, checkbox, current language): opaque and held to 3:1
  (WCAG 1.4.11). `--color-divider` is the line between two sections of a page: opaque, drawn
  on the page background, and it belongs to the layout, not to any surface. `--color-hairline`
  is the 1px edge of a surface (card, media frame, header bar, banner): translucent, so it
  stays soft over a glow or an image, with `--color-hairline-strong` for the same edge while
  hovered. The two hairlines are decoration, are far below 3:1 on purpose, and are not in the
  contrast check; they are written as `rgb(... / alpha)`, the only `--color-*` values that
  carry transparency.

## 2. Type

Inter for Latin scripts (English, Vietnamese, Indonesian) and IBM Plex Sans Thai for Thai,
both SIL Open Font License, self-hosted. Three weights only: 400, 500, 600.

| Variable | Size (phone → desktop) | Weight | Used for |
|---|---|---|---|
| `--font-size-display` | 40 → 76 px | 500 | The one `h1` on a page |
| `--font-size-title` | 32 → 56 px | 500 | Section headings (`h2`), and the `h1` of form and legal pages |
| `--font-size-lead` | 16 → 22 px | 400, or 600 as a card heading (`h3`) | Lead paragraphs, card headings |
| `--font-size-body` | 16 → 18 px | 400 | Body text, buttons (600) |
| `--font-size-caption` | 14 px | 400, or 500 for labels | Captions, form labels, footer |

- **Sizes since v0.4** (2026-12-06). Section headings were 24 → 36px, lead 16 → 19px and
  body 16px at every width; five other ring makers' sites set their section headings at
  48–100px on desktop and 28–56px on phones (median of each site, measured 2026-12-06).
  The body size stays 16px up to 768px wide and reaches 18px at 1280px; headings
  and lead grow with the width and stop at 1440px. Phones keep 16px body and lead: a larger
  lead pushes the product page's button off a 360×720 first screen in Vietnamese and
  Indonesian. Each size at its largest is at most 1.75 times its smallest, so the text still grows when
  a visitor zooms.
- Body text never runs wider than `--measure` (32rem). Measured with the real fonts on the
  site's own copy at 16px: English 67 characters a line on average (longest 72), Vietnamese
  66 (71), Indonesian 62 (69). The target is 60–75. The earlier 40rem gave 86 (93). At 18px
  the same 32rem holds fewer characters: paragraphs of three lines or more at 1440px wide
  have a median of 66 (English), 66 (Thai), 62 (Vietnamese) and 64 (Indonesian).
- **Tracking is set per language** by the `--letter-spacing-*` variables: English and
  Indonesian display headings -0.025em and section headings -0.02em; Vietnamese -0.015em
  for both (the horn letters ư and ơ need the room; never tighter than -0.02em); Thai 0,
  always.
- **No all-caps labels.** Thai has no capitals and Vietnamese capitals carry two stacked
  marks, so a label style built on capitals cannot be the same in four languages. Labels are
  sentence case with `--letter-spacing-label`.
- **Scale contrast**: on desktop the display heading is at least four times the body size
  (76 / 18 = 4.2). On phones it stays at 40px: a larger heading breaks long Thai and Vietnamese
  words over three or four lines and pushes the buttons off the first screen. At most four
  type sizes on one screen.
- Headings take `text-wrap: balance` and body text `text-wrap: pretty`, so no heading ends on
  a single orphaned word.
- Figures that are compared or that change (specifications, dates, counts) take
  `font-variant-numeric: tabular-nums`. No separate monospaced font.
- Copy uses typographic quotes and dashes (’ “ ” – —), and a non-breaking space between a
  number and its unit.
- `--line-height-heading`, `--line-height-body` and the three `--letter-spacing-*` variables
  change by language (`:lang(th)`, `:lang(vi)`), so always use the variables.
- `--font-size-sm/md/lg/xl` are the scaffold's old names, kept as aliases. New code uses the
  names above.

## 3. Space, shape, motion

- **Space** is an 8-point grid with a 4-point half step: `--space-1` to `--space-8` =
  4, 8, 16, 24, 40, 64, 96, 128 px. Inside components use 1–4; between sections use 6–8.
  Section spacing is `--space-6` on phones and `--space-7` or `--space-8` on desktop. No
  value outside the scale (no 13px, no 18px).
- **Grid**: 12 columns inside `--content-width` with a `--space-4` gap from 48rem up; 4
  columns with a `--space-3` gap below that. Every block starts on a column line, so left
  edges agree down the page. A text block may sit in a 7- or 8-column slot, but the text
  itself still stops at `--measure`. Each page has at least one deliberately asymmetric
  block (a heading across 10–12 columns over a narrow text column, or offset image and
  text); blocks of the same kind share one layout.
- **Radius**: `--radius-md` for fields and images, `--radius-lg` for cards and banners
  (a banner that is a single row is a capsule, `--radius-pill`, like the header's),
  `--radius-xl` for a card that frames an image or a field, `--radius-pill` for buttons.
  `--radius-sm` for small marks and tiles.
- **Nested corners are concentric**: outer radius = inner radius + the padding between them.
  Two sets are valid, both with `--space-3` padding: `--radius-sm` inside `--radius-lg`
  (4 + 16 = 20) and `--radius-md` inside `--radius-xl` (8 + 16 = 24). An inner and an outer
  corner never share a value. Pills are exempt. A card that holds only text and buttons has
  nothing nested and keeps `--radius-lg` with `--space-4` padding.
- **Elevation**: edges first, shadows last. A card is told apart by its `--color-hairline`; only
  something that really floats above the page (the raised card, a banner, the floating
  header) adds `--shadow-raised`, and one screen shows at most one kind of shadow.
  `--glow-halo` and `--glow-highlight` belong to the halo and the gold point only.
- **Motion**: only `transform` and `opacity` (and `filter` for the entrance blur) are ever
  animated. Two easings with separate jobs: `--ease-standard` for small controls (hover
  colour, press) with `--duration-fast` or `--duration-base`; `--ease-emphasized` for things
  that arrive or grow (entrance with `--duration-reveal`, image hover with
  `--duration-media`): fast out, slow to rest. `--duration-slow` is the halo. No `linear`.
  A third easing has one job: `--ease-breath` with `--duration-breath` is the halo's breath
  on a first screen, slow in and slow out. It is the only loop the site has. A loop needs
  a visible control that stops it, rests while it is out of view, and never runs under
  reduced motion or without scripts; a second loop on the same screen is not allowed.
  The home page's ring (`pages/home/README.md`, section 15) is that same one loop, drawn
  another way: it breathes at the same pace, sways, and a star passes it, and the one
  control stops all of it at once. Nothing else on that screen moves by itself.
  Nothing may depend on motion: `prefers-reduced-motion` turns it off, and every animated
  thing is specified with what it does then.
- **Effect values**: `--scale-hover` (an image inside its frame, pointer devices only),
  `--scale-press` (a button while pressed), `--noise-opacity` (the grain over large dark
  areas, section 7).

## 4. Components and their states

`specimen.html` holds the reference CSS for each (`.ds-*` rules, variables only).
`pages/home/` and `pages/product/` show them composed into pages.

| Component | Default | Hover | Pressed | Focus | Disabled | Error |
|---|---|---|---|---|---|---|
| Primary button | accent fill, on-accent text, pill, `--button-height` | accent-hover fill | accent-active fill, scaled to `--scale-press` | focus ring | no fill, disabled outline and text | — |
| Secondary button | accent outline and text, no fill | accent-hover text | accent-active text, scaled to `--scale-press` | focus ring | disabled outline and text | — |
| Text link | accent, underlined | accent-hover, thicker underline | — | focus ring | — | — |
| Text field | surface fill, border outline, label above | muted outline | — | focus ring | divider outline, disabled text | error outline plus a message with an icon |
| Checkbox | accent when checked; the whole row is the target | — | — | focus ring | — | message below |
| Card | surface fill, `--color-hairline` edge, `--radius-lg` | `--color-hairline-strong` edge, if the card is a link | — | focus ring, if the card is a link | — | — |
| Raised card | surface-raised fill, `--color-hairline` edge, `--shadow-raised`; at most one per section | — | — | — | — | — |
| Media frame | image at `--radius-md` or `--radius-lg`, clipped, with a 1px inner `--color-hairline` so the image edge never looks cut out against the dark page | image scales to `--scale-hover` over `--duration-media` (pointer devices only) | — | — | — | — |
| Navigation link | muted text | text colour | — | focus ring | — | — |
| Navigation link, current page | text colour, accent underline, `aria-current="page"` | | | | | |
| Language switcher | muted text; current language has a border outline | text colour | — | focus ring | — | — |
| Banner | surface-raised fill, `--color-hairline` edge, `--shadow-raised`, message then actions | — | — | — | — | — |
| Banner, one row (the language suggestion) | the same fill, edge and shadow as a capsule, `--tap-target` + 2 × `--space-2` tall, in the page flow above the header; icon, message (visually hidden below 48rem), one text link, a 44px close button; never a filled button. Drawn in `pages/home/home.html?suggest=id`, specified in `pages/home/README.md` section 14.2 | link and close button as their own rows | — | focus ring | — | — |
| Eyebrow | caption size, weight 500, gold point before it | — | — | — | — | — |
| Kicker | an eyebrow without the point, in `--color-text-muted` | — | — | — | — | — |
| Panel | a raised card across all 12 columns; at most one per page | — | — | — | — | — |
| Row list | items of equal weight as rows, not cards: a 1px `--color-hairline` line above the first row and under each, `--space-4` above and below a row's content; heading at `--font-size-lead`, weight 600, text muted | — | — | — | — | — |
| Footer | caption size, muted, divider above | links take text colour | — | focus ring | — | — |

Rules that hold everywhere:

- One primary button per view; a second action is a secondary button.
- The gold point appears once per screen. The focus ring is the only other gold thing, and
  only while something has keyboard focus.
- The focus ring is `--focus-width` wide and sits `--focus-offset` away from the element, so
  it is always seen against the page background. It follows the element's own radius; it is
  never the browser's default ring.
- Selected text uses the brand colours: `::selection` is `--color-on-accent` on
  `--color-accent`.
- Entrance motion (`.ds-reveal` in the specimen) hides its element only under `html.js`, a
  class the page's script sets when it starts. If the script never runs, everything is
  simply visible. The page's largest text (the `h1`) is not hidden for an entrance.
- Nothing in the first screen waits for a script. Headings, text and buttons there are in the
  first paint; only the halo may arrive, by a CSS animation that runs once, and then
  breathe (section 3, Motion). On the home page a script may then draw the ring in the
  halo's place (`pages/home/README.md`, section 15): it starts after the page has loaded,
  and the page is complete without it. The ring's breath is the halo's, the same six
  seconds, and the same control stops it; it is not a second loop.
- An eyebrow gives up its gold point when the same screen already has one (the halo on a
  first screen). It is then a kicker: same size and weight, `--color-text-muted`, no point.
- A raised card that spans the whole content width (a panel) takes `--space-5` padding from
  48rem up and `--space-4` below. It still holds nothing nested, so it keeps `--radius-lg`.
- The header is one row. Below 64rem the navigation and the languages fold into two
  disclosures (`details`), because translated labels do not fit; from 64rem they sit inline.
  Once the page has scrolled, a capsule (`--color-surface-raised`, `--color-hairline`,
  `--shadow-raised`, opaque) fades in behind the row. The header's compact secondary button
  is there from the first screen on, on every page and at every width (owner, 2026-12-07).
  It shows the short label `cta.seedShort` and opens a menu of two entries, the seed form
  and the partners form (`details`, like the other two). Below 48rem the menu hangs from
  the row's end, from 48rem from the button; each entry is at least 48px tall below 48rem,
  44px from 48rem. Keys (design's interaction draft v3, 2026-12-07, P0-33): Enter/Space open
  and close; ↓ on the button opens it on the first entry; ↓/↑ move between the entries
  without wrapping; Escape closes and returns focus to the button; focus leaving the menu
  (Tab past the second entry, Shift+Tab off the button) closes it. Without script it is a
  plain `details` whose two entries are real links.
- Layouts change at 48rem (4 columns to 12) and at 64rem (header, the panel's text column). No
  other breakpoints, and none on height. One container query exists: the home page's halo
  is not drawn, with its note and its stop control, when its row is under 8rem tall
  (`--space-6`, 2 × `--space-2`, and the row under the halo, about 3rem; a query cannot read
  a variable). See `pages/home/README.md`, sections 14.1 and 15.2.

## 5. Accessibility (WCAG 2.2 AA)

- Contrast: enforced by the build script (section 1).
- Focus: always visible; never remove the outline. Sticky headers and banners must not cover
  the focused element (2.4.11).
- Target size: every link and control is at least `--tap-target` (44 px) tall; 2.5.8 asks
  for 24 px.
- Colour is never the only signal: errors carry an icon and words, the current page has an
  underline, the current language has an outline.
- Every form field has a visible label, tied to its field with `for` and `id`. Help and
  error text sit directly under the field and are named by the field's `aria-describedby`;
  a field in error also sets `aria-invalid="true"`. The specimen shows the markup.

## 6. Languages

- Translations may run 35% longer than English. Buttons wrap to a second line instead of
  truncating; nothing has a fixed width; navigation wraps before it overflows.
- Thai needs the taller line heights in the variables. Do not set a fixed `line-height` or
  clip overflow on text.
- `:lang()` changes the variables, but an inherited `font-family` does not re-resolve. A page
  is fine because `lang` sits on `<html>`. Any element with its own `lang` attribute (a
  language name in the switcher, the language suggestion banner) needs
  `[lang] { font-family: var(--font-sans); line-height: var(--line-height-body); }`.

## 7. Finish: light, texture, icons

- **One light source.** The moon is up and to the left, at 45°. Every highlight, glow,
  render and illustration is lit from there, and shadows fall down and to the right. Drawn
  large (the first screen of the home page), the halo is brightest at its upper left; the
  small flat mark beside the wordmark carries no lighting. The gold point is a brand mark
  ("the one thing in the morning"), not a highlight, and keeps its place at the upper right.
- **Grain on large dark areas.** A full-bleed dark section with a glow or gradient carries a
  noise layer at `--noise-opacity`, generated by an inline SVG filter (no image file). It
  takes the banding out of dark gradients and stops flat indigo from looking like plastic.
  `.ds-noise` in the specimen is the reference.
- **One icon set**: Lucide (ISC licence), 1.5px stroke, round caps and joins, drawn on its
  24px grid, coloured with `currentColor`. No second set, no filled icons beside outlined
  ones.
- **Images**: AVIF with a WebP fallback at 1x and 2x; the first-screen image is not lazy
  loaded; SVG is run through `svgo`. Product images are our own renders only. Until they
  exist, the halo stands in for the ring on the home page, and the product page shows a
  concept drawing made from tokens, captioned as an illustration.

## 8. Open items

| Item | Who | Note |
|---|---|---|
| Self-host Inter (variable) and IBM Plex Sans Thai (400/500/600) as WOFF2, subset per language, `font-display: swap` | eng | Until then the stack falls back to system fonts; nothing breaks |
| Add the `[lang]` rule from section 6 to the global stylesheet | eng | The header language names currently inherit the page font |
| Use `--color-hairline` for the edge of the header bar and of the language suggestion banner, and `--color-divider` for the line above the footer | eng | They use `--color-border`, which is meant for controls. The banner's full rules are now the "Banner, one row" line in section 4 |
| Run `build-tokens.mjs --check` in `npm run verify` and in CI | eng | Until then a stale `tokens.css` or a failed contrast pair does not fail the build |
| Replace the fixed 3px / 2px / 1px in the global stylesheet with `--focus-width`, `--focus-offset`, `--border-width`, and the old font size names with the new ones | eng | The four aliases can be removed once nothing uses them |
| Decide whether Latin text on Thai pages uses Inter or the Latin glyphs of IBM Plex Sans Thai | design | Needs the self-hosted fonts first; "Tiếng Việt" must not mix two typefaces |
| Logo and product renders | owner | The ring mark in the specimen is a placeholder drawn in CSS |
| Add to the global stylesheet: `::selection`, `text-wrap` on headings and body text, the `html.js` class set by an inline script in `<head>` | eng | Sections 2 and 4; reference rules are in `specimen.html` |
| Thai type reviewed by a native reader | design | Not yet done |

## 9. Changing the system

Edit `tokens.json`, run `node design/build-tokens.mjs`, check `specimen.html` in both themes,
and update this page if a rule changed. Never put a raw colour, size or font name in a
component: add or reuse a token.
