# Product page · visual specification v0.1

Design system v0.2 (direction A, Moonlit Night). Copy: `content/i18n`, keys `product.*`.
`product.html` in this folder is the visual reference; this page says what to build and why.
`check.mjs` checks the reference against the tokens, the copy and the home page.

```sh
node design/pages/product/check.mjs   # tokens only, copy complete, shared rules match the home page
python3 -m http.server                # from the repository root, then open
                                      # /design/pages/product/product.html?lang=th  (en, th, vi, id)
```

Read `../home/README.md` first. Header, footer, buttons, grid, type, panel and entrance are the
home page's, rule for rule: 106 of this file's 135 CSS rules also exist in `home.html`, and
`check.mjs` fails if any of them says something different here. One is listed there as meant to
differ: `.hero__visual`, which on the home page is also the anchor (`position:relative`) for the
control that stops the breathing halo; this page has no loop, so no control. This page only
describes what the product page adds.

## 1. What the page is for

One thing to remember: **Vowring is a ring with no screen that helps you understand your
sleep, its app explains it in plain words, and all of it is still in development.**

Seven blocks, in this order. Each has one job, and the page has one `h1`.

| # | Block | Its one job | Copy keys | Goes to |
|---|---|---|---|---|
| 3.1 | First screen | Name the product and its stage; offer one action | `product.hero.*`, `common.illustrationNote`, `cta.seed` | `/seed` |
| 3.2 | The ring | Say what form it takes | `product.form.*` | — |
| 3.3 | Everyday use | Say what it helps you notice: sleep, activity, stress | `product.daily.*` | — |
| 3.4 | The app | Say what the companion app does | `product.app.*` | — |
| 3.5 | Where we are | Be honest about the stage | `product.stage.*` | — |
| 3.6 | Closing | Offer the two actions | `product.closing.*`, `cta.seed`, `cta.partners` | `/seed`, `/partners` |
| 3.7 | Wellness note | The site-wide health sentence | `common.wellnessNote` | — |

Blocks 3.2 to 3.5 are the four things the page has to make clear: form, everyday use, the
app, the stage. No new copy keys, no new tokens, no bitmap. The page places 26 of the
28 `product.*` keys; the other two are the page's `<title>` and description.

What is deliberately not here:

- **No specification table and no figures.** Where a reader would expect sizes or finishes,
  `product.form.note` says they are still in development. `check.mjs` fails on a `<table>` and
  on any digit in the `product.*` copy, in any of the four languages.
- **No picture of the app.** A drawn screen would be read as a feature that exists.
- **No second button on the first screen.** The home page offers both actions at the top; a
  reader who opened the product page came to read about the ring, so the first screen asks one
  thing. The partners button is at the end, where the copy speaks to them.

## 2. Layout

Container, grid, breakpoints and the space between blocks are the home page's (its section 2).

| Block | Phone (below 48rem) | From 48rem |
|---|---|---|
| 3.1 First screen | Ring drawing (224px wide) centred above the text, its caption under it; one button, full width | Text in columns 1–7, drawing in columns 8–12 at the full width of those columns (466px at 1440), both centred on one line. Section is `min(100svh, 7 × --space-8)` tall |
| 3.2 The ring | Kicker, heading, text, caption | Heading across columns 1–10; text and caption in columns 6–12 |
| 3.3 Everyday use | Kicker, heading, intro; then three rows; then a caption | Heading and intro in columns 1–5; rows in columns 7–12 (one empty column between), top-aligned |
| 3.4 The app | As 3.2 | As 3.2 |
| 3.5 Where we are | One raised panel; kicker with the gold point, heading, text | Panel across all 12 columns. From 64rem: heading in the panel's columns 1–5, text in 7–12 |
| 3.6 Closing | Heading, text, two buttons full width, stacked, `--space-3` apart | Heading and text in columns 1–8; buttons side by side |
| 3.7 Note | Caption, `--measure` wide, `--space-6` above the footer line | Same |

3.2 and 3.4 are the same kind of block, so they have the same layout: the home page's
asymmetric one (its block 2.3). 3.3 is the page's own asymmetry, 5 columns against 6.

**Rows (new on this page).** A list, not cards: a 1px `--color-hairline` line above the first
row and under every row, `--space-4` above and below each row's content, `--space-2` between
a row's heading and its text. Headings are `h3` at `--font-size-lead`, weight 600. The
caption under the list is `--space-3` below the last line. Three items of equal weight read
better as a list than as three boxes, and the page keeps its one raised surface for 3.5.

## 3. Colour, and where the gold goes

- **Gold appears twice on the page and never twice on one screen**: the point before the
  first-screen eyebrow, and the point before "Where we are" in 3.5. They are 2,179–2,709px
  apart depending on language and width, always more than two screens. The ring drawing
  carries no gold, which is why this page's eyebrow keeps its point and the home page's does
  not.
- One primary button per view: first screen (seed), closing (seed). The partners button in
  the closing is secondary.
- One raised surface (`--color-surface-raised`, `--shadow-raised`): the panel in 3.5. The
  floating header is the only other thing with a shadow.
- Text pairs are the home page's. Worst cases, on dark: muted text on the brightest corner of
  the first-screen glow 6.94, muted text on the raised panel 7.00.

## 4. The ring drawing

A concept drawing in inline SVG, coloured from tokens. No image file. It is not a render of
the product and not drawn from its CAD; `common.illustrationNote` says so directly under it,
as a `figcaption`.

- A plain band seen from a little above, with no screen, lights or markings, because the
  copy in 3.2 says the ring has none.
- **One light source, upper left.** The outer wall is brightest left of centre and falls
  through `--color-accent` to `--color-glow` on the right; the top edge is brightest at the
  upper left; the inside is dark on the left and lit on the right, where the light lands.
- **It stands on something.** A pool of `--color-glow` on the ground, and a contact shadow in
  `--color-bg` that sits a little to the right of the ring, away from the light.
- `viewBox="0 0 400 290"`; the drawing's coordinates are viewBox units, not CSS lengths. All
  colours are classes that read tokens (`.g-*`), so a change to the palette restyles it.
- `role="img"` with `product.hero.visualAlt` as its name.
- When our own renders arrive, one replaces this drawing in the same box: AVIF with a WebP
  fallback at 1x and 2x, not lazy loaded, at most 200 KB, lit from the upper left with a real
  contact shadow. The caption stays until the render shows the final product.

## 5. Motion

Only `opacity`, `transform` and, for one entrance, `filter` are animated. Nothing in the first
screen waits for a script; the `h1`, the lead and the button are in the first paint.

| Element | Trigger | What moves | Amount | Duration | Easing | Reduced motion | Where |
|---|---|---|---|---|---|---|---|
| Pool of light under the ring | Page load, once, CSS only | opacity | 0 → 1 | `--duration-slow` | `--ease-emphasized` | Shown at once | Everywhere |
| 3.2 and 3.4 heading and text, 3.3 heading and rows, 3.6 block | Enters the viewport, once | opacity, translateY | 0 → 1, `--space-3` → 0; the second item of a pair `--duration-fast` later | `--duration-reveal` | `--ease-emphasized` | Shown at once, no movement | Everywhere |
| 3.5 panel | Enters the viewport, once | opacity, translateY, blur | 0 → 1, `--space-3` → 0, `--space-1` → 0 | `--duration-reveal` | `--ease-emphasized` | Shown at once, no movement | Everywhere |
| Header capsule | The page leaves the top | opacity | 0 ↔ 1 | `--duration-base` | `--ease-standard` | Switches without fading | Everywhere |
| Header button | The first screen's button leaves the view | opacity | 0 → 1; no layout change | `--duration-base` | `--ease-standard` | Appears without fading | From 48rem |
| Buttons | Press | scale; colour on hover and press | `--scale-press` | `--duration-fast` | `--ease-standard` | Colour only | Everywhere |

- One blurred entrance on the page. The three rows enter together as one list, not one by
  one. No looping animation, so nothing needs a pause control (WCAG 2.2.2). The ring does not
  breathe: that effect belongs to the home page's halo.
- The hidden starting state of an entrance exists only under `html.js`. With scripts off the
  whole page is visible.
- Script: the home page's, without the pointer light: one observer for entrances, two for the
  header.

## 6. Images and alt text

| Where | What | Alt text |
|---|---|---|
| 3.1 ring | Inline SVG, `role="img"`; caption `common.illustrationNote` | `product.hero.visualAlt` |
| Icons | Inline SVG, `aria-hidden="true"` | none; the text beside them names the control |

Icons are the home page's: Lucide `globe` and `equal`. This page adds none.

## 7. Measured

Rendered with the real fonts and the real translations at 360×800, 768×1024 and 1440×900.

| | en | th | vi | id | Must be |
|---|---|---|---|---|---|
| Bottom of the first-screen button, 360×800 | 645 | 721 | 750 | 738 | ≤ 800 |
| Bottom of the first-screen button, 768×1024 | 735 | 752 | 791 | 780 | ≤ 1024 |
| Bottom of the first-screen button, 1440×900 | 714 | 797 | 783 | 771 | ≤ 900 |
| `h1` lines, 360 / 768 / 1440 | 2 / 3 / 2 | 3 / 3 / 3 | 3 / 4 / 3 | 3 / 4 / 3 | — |
| Horizontal overflow, 3 widths | none | none | none | none | none |
| Distance between the two gold points, 360 | 2179 | 2190 | 2484 | 2504 | > 800 |
| Distance between the two gold points, 1440 | 2377 | 2507 | 2510 | 2511 | > 900 |
| Entrance elements still hidden under reduced motion | 0 | 0 | 0 | 0 | 0 |

Left edges: one value per width (16 / 30.7 / 144px) across the eight blocks and the wordmark.
First-screen empty area (everything that is not text, a button or the ring itself): 53–60% at
360×800, 78–82% at 1440×900. Body paragraphs at 1440 average 57–70 characters a line in
English. Font sizes on the first screen: four (14, 16, 19, 76 at 1440).

Accessibility self-check with axe (WCAG 2.0–2.2 A and AA, plus best practice), four languages
at 360 and 1440 and the phone menu open: nine runs, no violations. In each run axe could not
decide five contrast pairs, all text over the first-screen glow; their worst case is the 6.94
in section 3.

## 8. Checked against the ten finish rules

| # | Rule | Here |
|---|---|---|
| 1 | Space | Sections `--space-6` / `--space-7`; first screen 53–82% empty (section 7) |
| 2 | Grid | Only `--space-*` values; `check.mjs` fails on any raw length. One left edge per width |
| 3 | Asymmetry | 3.2 and 3.4: heading over 10 columns, text in columns 6–12. 3.3: 5 columns against 6. First screen 7 + 5 |
| 4 | 60 / 30 / 10 | Indigo ground; one raised panel and text; accent only on buttons. `check.mjs` fails on any raw colour |
| 5 | Edges, not shadows | Rows and panel edges are 1px `--color-hairline`; one shadow, `--shadow-raised` |
| 6 | Scale | 76 / 16 = 4.75 at 1440; weights 400, 500, 600; `h1` at 500 |
| 7 | Tracking by language | From the variables, as on the home page. No capitals |
| 8 | Nested corners | Nothing is nested on this page except the header's menu panel (20 = 4 + 16) |
| 9 | One icon set | Lucide: globe, equal |
| 10 | One light | Ring wall, top edge and inside, the first-screen wash and the shadow all agree: light from the upper left, shadow to the lower right |

## 9. For engineering

Build from the tokens and this page; `product.html` is a picture of the result, not code to
copy. Class names there are local to that file.

1. `src/pages/[locale]/product.astro`: the seven blocks. Page `<title>` and description from
   `product.meta.*`.
2. `SiteHeader` and `SiteFooter` are the home page's. "Product" carries `aria-current="page"`.
   The compact header button appears once the first-screen button has left the view.
3. The 3.2 / 3.4 block and the 3.5 panel are the home page's 2.3 and 2.4. If they are
   components there, reuse them; the panel here has no button.
4. The ring drawing can be one small component holding the SVG as written in `product.html`
   (about 2.6 KB before compression). Keep the gradient ids unique if it is ever used twice on
   a page.
5. Re-measure the 360×800 first screen in Vietnamese (the tightest, 50px to spare) once the
   self-hosted fonts are in.

## 10. Not done

- **Indonesian `h1` ends on a single word** ("tidur.") at all three widths: "mengutamakan
  tidur." is wider than the column at this size. It needs a change to the Indonesian title,
  not to the layout; it goes to the native review of the Indonesian copy.
- At 360 the first-screen eyebrow takes two lines in Vietnamese and Indonesian. It still reads
  correctly; the gold point sits at the middle of the two lines.
- Not seen in a real Safari or on a real phone; rendered in headless Chrome only.
- LCP, CLS and frame rate are not measured: this is a static reference, not the built page.
- Thai line breaks were looked at by a non-native reader.
- Light theme: the product page is dark only.
- The drawing is a concept, drawn without the product's CAD. Its proportions are a guess.
