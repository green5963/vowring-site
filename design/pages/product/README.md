# Product page · visual specification v0.2

Design system v0.2 (direction A, Moonlit Night). Copy: `content/i18n`, keys `product.*`.
`product.html` in this folder is the visual reference; this page says what to build and why.
`check.mjs` checks the reference against the tokens, the copy and the home page.

```sh
node design/pages/product/check.mjs   # tokens only, copy complete, shared rules match the home page
python3 -m http.server                # from the repository root, then open
                                      # /design/pages/product/product.html?lang=th  (en, th, vi, id)
                                      # add &suggest=id to show the language suggestion
```

v0.2 changes the first screen on phones and corrects the measurements in section 7. Both are
in section 11; nothing changes from 48rem up.
Tokens 0.4 (P0-32) make section headings, lead and desktop body text larger; what changes on this page (the 3.5 panel, the space above the first screen, the measurements) is in the home page's README, section 18.
Section 12 adds the six points, each with a drawing, after the first screen, and takes block
3.3 away. Where sections 1 to 10 speak of 3.3 or `product.daily.*`, section 12 is the newer word.

Read `../home/README.md` first. Header, footer, buttons, grid, type, panel and entrance are the
home page's, rule for rule: 165 of this file's 242 CSS rules also exist in `home.html`, and
`check.mjs` fails if any of them says something different here. None is listed there as meant to
differ: the home page's stop control now has its own row under the halo (home README, 15.2) and
needs no anchor on `.hero__visual`; this page has no loop, so no control. This page only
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
| 3.1 First screen | One visible screen tall. Ring drawing centred above the text, its caption under it, 224px wide where there is room and never under 132px (section 11); one button, full width | Text in columns 1–7, drawing in columns 8–12 at the full width of those columns (466px at 1440), both centred on one line. Section is `min(100svh, 7 × --space-8)` tall |
| 3.2 The ring | Kicker, heading, text, caption | Heading across columns 1–10; text and caption in columns 6–12 |
| 3.3 Everyday use | Kicker, heading, intro; then three rows; then a caption | Heading and intro in columns 1–5; rows in columns 7–12 (one empty column between), top-aligned |
| 3.4 The app | As 3.2 | As 3.2 |
| 3.5 Where we are | One raised panel; kicker with the gold point, heading, text | Panel across all 12 columns. From 64rem: heading across the panel's columns 1–10, text under it in 6–12 (tokens 0.4; home page section 18) |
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
  first-screen eyebrow, and the point before "Where we are" in 3.5. They are 2,219–2,744px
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

Rendered with the fonts the site serves (`public/fonts`, through `src/styles/fonts.css`) and
the real translations, at 360×800, 768×1024 and 1440×900. Shorter phones and the language
suggestion are in section 11.

| | en | th | vi | id | Must be |
|---|---|---|---|---|---|
| Bottom of the first-screen button, 360×800 | 760 | 760 | 760 | 760 | ≤ 800 |
| Bottom of the first-screen button, 768×1024 | 735 | 752 | 791 | 780 | ≤ 1024 |
| Bottom of the first-screen button, 1440×900 | 714 | 797 | 783 | 771 | ≤ 900 |
| `h1` lines, 360 / 768 / 1440 | 3 / 3 / 2 | 3 / 3 / 3 | 3 / 4 / 3 | 4 / 4 / 3 | — |
| Horizontal overflow, 3 widths | none | none | none | none | none |
| Distance between the two gold points, 360 | 2249 | 2219 | 2484 | 2548 | > 800 |
| Distance between the two gold points, 1440 | 2403 | 2507 | 2510 | 2537 | > 900 |
| Entrance elements still hidden under reduced motion | 0 | 0 | 0 | 0 | 0 |

**What v0.1 said, and why it was wrong.** v0.1 gave 645 and 738 for the 360×800 button in
English and Indonesian, two `h1` lines in English and three in Indonesian. Those were measured
with the full Inter variable font, which has an optical-size axis and sets a 40px title
narrower. The site serves the weight-only Inter, so both titles take one more line (44px).
The v0.1 layout as built measures 689 / 721 / 750 / 782: the tightest language was
Indonesian with 18px to spare, not Vietnamese with 50. Thai and Vietnamese were right. The
768 and 1440 rows were right in all four languages.

Left edges: one value per width (16 / 30.7 / 144px) across the eight blocks and the wordmark.
First-screen empty area (everything that is not text, a button or the ring itself): 52–60% at
360×800, 77–81% at 1440×900. Body paragraphs at 1440 run 39–65 characters a line in
English. Font sizes on the first screen: four (14, 18, 22, 76 at 1440; 14, 16, 19, 76 before tokens 0.4).

Accessibility self-check with axe (WCAG 2.0–2.2 A and AA, plus best practice): four languages
at 360×720 with and without the language suggestion, and 1440×900 with it; nine runs, no
violations. In each run axe could not decide five contrast pairs, all text over the
first-screen glow; their worst case is the 6.94 in section 3.

## 8. Checked against the ten finish rules

| # | Rule | Here |
|---|---|---|
| 1 | Space | Sections `--space-6` / `--space-7`; first screen 52–81% empty (section 7) |
| 2 | Grid | Only `--space-*` values; `check.mjs` fails on any raw length. One left edge per width |
| 3 | Asymmetry | 3.2 and 3.4: heading over 10 columns, text in columns 6–12. 3.3: 5 columns against 6. First screen 7 + 5 |
| 4 | 60 / 30 / 10 | Indigo ground; one raised panel and text; accent only on buttons. `check.mjs` fails on any raw colour |
| 5 | Edges, not shadows | Rows and panel edges are 1px `--color-hairline`; one shadow, `--shadow-raised` |
| 6 | Scale | 76 / 18 = 4.2 at 1440 (4.75 before tokens 0.4); weights 400, 500, 600; `h1` at 500 |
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
5. v0.2: the first screen on phones, section 11.4.

## 10. Not done

- **Indonesian `h1` ends on a single word** ("tidur.") at all three widths: "mengutamakan
  tidur." is wider than the column at this size. It needs a change to the Indonesian title,
  not to the layout; it goes to the native review of the Indonesian copy.
- At 360 the first-screen eyebrow takes two lines in Vietnamese and Indonesian. It still reads
  correctly; the gold point sits at the middle of the two lines.
- Not seen in a real Safari or on a real phone; rendered in headless Chrome only.
- The Indonesian `h1` is also what makes Indonesian the tightest language on phones: four lines
  at 360. One line less would give the drawing 44px back (section 11.3).
- LCP, CLS and frame rate are not measured: this is a static reference, not the built page.
- Thai line breaks were looked at by a non-native reader.
- Light theme: the product page is dark only.
- The drawing is a concept, drawn without the product's CAD. Its proportions are a guess.

## 11. Short phones, and the language suggestion (v0.2)

Why: a 360×800 phone shows about 720px of page once the browser's bars are on screen (the
home page's section 14). v0.1 as built ends the one button at 689 / 721 / 750 / 782, so in
that view it is cut in Vietnamese and out of sight in Indonesian. The language suggestion,
68px tall, pushes it further: 757 / 789 / 818 / 850.

### 11.1 The rule

**The first screen is one visible screen tall; the text takes the height it needs; the
drawing takes what is left, down to a floor.** It is the home page's rule with one
difference, and the difference is the point:

- On the home page the halo is light, not a subject, so it may shrink to nothing. Here the
  drawing is the only picture of the product on the page. It gives up height first, but it is
  never drawn smaller than `--space-7` (96px) tall, which is 132px wide, and it is never
  removed. Its caption stays with it.
- Where the text needs more than the floor leaves, the first screen is taller than the screen
  and the page scrolls, as in v0.1. Nothing is hidden, made smaller or reordered.
- Height: the section, header included, is `min(100svh, 7 × --space-8)`, the home page's
  rule, less `--suggest-height` (68px) while the suggestion shows. Row gap and padding are
  v0.1's.
- The drawing is centred in its row. Its box is `--space-7` to 162px tall and up to 224px
  wide; the SVG keeps its proportions inside it.
- So the button ends `--space-5` (40px) above the fold wherever the drawing is above its
  floor, in every language and whatever the font.
- No container query and no height breakpoint: the row is `1fr`, and its smallest size is the
  drawing's floor plus the caption. `system.md` needs no new entry.
- Browsers without `svh` keep the v0.1 layout: the block sits inside the same `@supports` as
  the home page's.
- From 48rem nothing changes: same rules, same measurements as v0.1.

### 11.2 The language suggestion

The row itself is the home page's (its section 14.2), unchanged: one capsule row above the
header, 68px in all, and `has-suggest` on `<html>` while it shows. On this page the first
screen gives that height back out of the drawing, down to the same floor.

**With the suggestion showing, the button is not guaranteed to be in view, and that is
chosen.** Keeping it there in Vietnamese and Indonesian at 360×720 would mean removing the
drawing. The suggestion is seen only by a visitor whose browser language is not the page's;
the row's own link is the action meant for them, and closing it returns the layout below.
v0.2 still moves the button up by 66–67px in that state.

### 11.3 Measured

Fonts as served, real translations. The suggestion is offered in Indonesian (the longest
link), or in Vietnamese on the Indonesian page. Bottom of the button / width of the drawing.
✗ = the button's bottom is below the fold, by the number in brackets.

| Visible area | en | th | vi | id |
|---|---|---|---|---|
| 360×800 | 760 / 224 | 760 / 224 | 760 / 224 | 760 / 194 |
| 360×800, suggestion | 760 / 224 | 760 / 183 | 760 / 145 | 783 / 132 |
| **360×720** | **680** / 211 | **680** / 167 | **683** / 132 | **715** / 132 |
| **360×720, suggestion** | **691** / 132 | 723 ✗ (3) | 751 ✗ (31) | 783 ✗ (63) |
| 360×700 | 660 / 183 | 660 / 139 | 683 / 132 | 715 ✗ (15) |
| 360×700, suggestion | 691 / 132 | 723 ✗ (23) | 751 ✗ (51) | 783 ✗ (83) |
| 360×670 (three-button navigation) | 630 / 142 | 655 / 132 | 683 ✗ (13) | 715 ✗ (45) |
| 412×780 | 740 / 224 | 740 / 224 | 740 / 224 | 740 / 224 |
| 412×780, suggestion | 740 / 224 | 740 / 224 | 740 / 171 | 740 / 157 |
| 390×664 (iPhone 13–15, Safari) | 624 / 224 | 624 / 166 | 639 / 132 | 672 ✗ (8) |
| 390×664, suggestion | 625 / 132 | 668 ✗ (4) | 707 ✗ (43) | 740 ✗ (76) |
| 360×640 | 623 / 132 | 655 ✗ (15) | 683 ✗ (43) | 715 ✗ (75) |
| 375×553 (iPhone SE, Safari) | 623 ✗ (70) | 656 ✗ (103) | 684 ✗ (131) | 672 ✗ (119) |
| 320×568 | 647 ✗ (79) | 704 ✗ (136) | 761 ✗ (193) | 739 ✗ (171) |
| 768×1024 | 735 | 752 | 791 | 780 |
| 1440×900 | 714 | 797 | 783 | 771 |
| 1440×900, suggestion | 782 | 865 | 851 | 839 |

- At 360×720 without the suggestion the button is fully in view in all four languages.
  v0.1 as built: 689, 721 (cut by 1), 750 (cut by 30), 782 (out of sight).
- Wherever the row shows ✗ the drawing is at its floor, 132px wide, and the button is 66–67px
  higher than v0.1 puts it. No row is worse than v0.1 for being in view.
- Indonesian is the tightest: 5px to spare at 360×720, cut from about 715 down. Its four-line
  `h1` is the cause (section 10).
- Closing the suggestion at 360×720 returns every language to the row above it (680 / 680 /
  683 / 715) and `has-suggest` is removed.
- Horizontal overflow: none in the 88 states measured. The button is not covered in any, and
  the caption never touches the text.
- Reduced motion: the same layout; no entrance element stays hidden. Without scripts the
  suggestion never shows and these rules are CSS only; that state was not rendered here.
- Keyboard with the suggestion showing: the link, then the close button, then the wordmark, in
  that order in all four languages and at 1440; Enter on the close button removes the row.
- 768×1024 and 1440×900 without the suggestion: identical to v0.1 as built.

### 11.4 For engineering

1. `src/styles/product.css`, the last three rules (the ones that switch the home page's phone
   first screen off for `.hero--product`): delete them, and put in their place the five
   `.hero--product` rules from `product.html` (search "Phones: as on the home page"), inside
   the same `@supports (container-type:size) and (height:1svh)` and
   `@media not all and (min-width:48rem)` that `home.css` uses. `home.css` does not change.
2. Keep them at the end of the file, where those three rules are now.
3. Nothing changes in `LocaleSuggest.astro`, `RingDrawing.astro` or the markup:
   `hero--product`, `.ring`, `.ring__art` and `--suggest-height` are already there.
4. To check: 360×720 in four languages, button bottom 680 / 680 / 683 / 715; with the
   suggestion 691 / 723 / 751 / 783; 1440×900 unchanged at 714 / 797 / 783 / 771.

5. Tried on `main` d92455f with exactly this change to `product.css`, built, and measured in
   `dist`: four languages at 360×800, 360×720, 768×1024 and 1440×900, with and without the
   suggestion (shown by the site's own script). All 32 states measure the same as this
   reference, to the pixel. The change to `src/` was not committed.

### 11.5 Not done

- Not seen in Safari or on a real phone. Here the things to look at are `svh`, and an SVG
  that is a flex item with a `max-height` inside a stretched grid row.
- 720 is still an assumed figure for a 360×800 phone. Indonesian has 5px to spare there.
- With the suggestion showing, the button is below the fold in Thai (3px), Vietnamese and
  Indonesian at 360×720. Chosen, see 11.2.
- The measurements in the home page's section 14.3 were taken with the same full Inter font
  that misled section 7 here. Its phone rows hold for the button (the halo absorbs the
  difference); its halo diameters and its 1440 row have not been re-measured with the fonts
  as served.

## 12. The six points, each with a drawing

The owner's note on the demo (2 December) was that the page says too little about what the ring
does. A new block after the first screen now says it in six points, each with a drawing. The
home page shows three of them; read its section 16 first. Frame, layout, the unit `--u` and
the entrance are the same there, rule for rule, and `check.mjs` compares them.

**The six points are assumptions.** They were written from the copy already on the site and
the health wording rules, not from the VoW app's development files, which have not arrived.
Each one is to be checked against those files before it goes to production.

### 12.1 What is on the page

The block sits between 3.1 and 3.2: kicker `points.kicker`, heading `points.title` (an `h2`),
the six points, then the caption `common.illustrationNote` once.

| Point | Title and text | Drawing | Alt text |
|---|---|---|---|
| 1 Sleep | `points.sleep.*` | A glowing ring above a band of five segments | `points.sleep.alt` |
| 2 Quiet | `points.quiet.*` | A phone lit by notifications; a ring in the dark | `points.quiet.alt` |
| 3 Wear | `points.wear.*` | A ring at two places on one arc from a sun to a moon | `points.wear.alt` |
| 4 Words | `points.words.*` | A phone with one note, `points.words.sampleLabel` and `.sample` | `points.words.alt` |
| 5 Rhythm | `points.rhythm.*` | Fine lines inside a soft band; one leaves it a little, with a soft light | `points.rhythm.alt` |
| 6 Beyond | `points.beyond.*` | Three arcs round one centre: the inner one solid and named `points.beyond.sleepLabel`, the outer two dashed | `points.beyond.alt` |

**Block 3.3 (everyday use) is gone.** Its three rows said sleep, activity and stress with equal
weight; point 6 says the same thing and says which two are still in development. The ten
`product.daily.*` keys stay in the copy files until the pull request that changes `src/`,
because the built page still reads them; `check.mjs` lists them as not shown.

Three things differ from what sections 1 to 10 say:

- **A drawn app screen.** Section 1 says "no picture of the app". Drawing 4 is one: a phone
  outline, one sample sentence, two grey bars, and the caption under the block. Whether that is
  enough to keep it from reading as a finished feature is for the compliance review.
- **The tag.** Point 6 ends with `points.beyond.tag` ("In development") as a small outlined
  label under its text: `--font-size-caption`, `--color-text-muted`, a 1px
  `--color-hairline-strong` edge, `--radius-pill`. It is text, not a button. It sits under the
  text and not between drawing and title, so the sixth title stays level with the fourth and
  fifth.
- **No gold in the drawings.** Drawing 3 shows the sun as a disc with eight short rays, in the
  light of the first-screen ring (`--color-text` mixed 55% into `--color-accent`), and the arc
  runs from that light to `--color-accent`. The sun reads as a sun by its shape, not by a
  colour. v0.1 of this block painted it with `--color-highlight`; at 1920 x 1080 that put a
  third gold one screen under the first. The gold stays on the two markers of section 3, and
  `check.mjs` fails if any other rule takes `--color-highlight` or `--glow-highlight`. With
  this block in place the two markers are 2,820 to 4,119px apart (four languages, five
  screen sizes from 360 x 720 to 1920 x 1080), at least 2.6 screens.

The numbering of the other blocks is unchanged, so 3.3 is now a gap.

### 12.2 Layout and motion

As the home page's 16.2 to 16.4, with six points: one column on phones; drawing and text half
each from 48rem; three columns and two rows from 64rem. The label inside drawing 6 is SVG
text, 10 units of the 320 wide drawing, so it scales with the drawing.

The drawings draw themselves once, by the classes and rules of the home page's 16.4. The
three drawings only this page has:

| Drawing | Order |
|---|---|
| Wear | The arc is drawn from the sun to the moon; the ring appears at its first place, then at its second. Sun and moon are there from the start |
| Rhythm | The one line that leaves the band is drawn; the point where it leaves comes after, then its glow |
| Beyond | The sleep arc is drawn; the two dashed arcs in development follow, inner first |

### 12.3 Measured

Headless Chrome, fonts as served, four languages, 360×720, 768×1024 and 1440×900: 12 states.
Drawing widths and the words inside drawing 4 are the home page's 16.5 (328 / 341 / 368px;
the sentence takes 2 lines in every state). Titles take 1 or 2 lines. The tag takes one line
and stays inside its point in all 12. Horizontal overflow 0. The first screen does not change:
the bottom of its button is where it was before the block was added, in all 12 states.
axe: 0 violations in 8 runs (four languages, 360 and 1440). The six drawings' accessible names
were read back in each language and are the ones in the copy files (24 of 24).

### 12.4 For engineering

1. The block goes between the first screen and the ring block in `src/`; block 3.3 and its
   row styles go.
2. The rules are the home page's; keep them in one place (home section 16.6).
3. The ten `product.daily.*` keys can leave the four copy files in the same pull request.

### 12.5 Not done

- The points are not checked against the VoW app's development files (0 of 6 have a source).
- Thai, Vietnamese and Indonesian, including the six alt texts, were not read by native
  speakers.
- The drawings' motion was measured in Chrome only, and looked at in one frame per drawing.
  Nobody has watched it at phone frame rates.
- Not seen in Safari or on a real phone. Not measured at 320. axe was not run at 768.
- The row styles of block 3.3 are still in `product.html`, unused. Sections 1, 2, 5 and 8 above
  still describe 3.3.

## 13. The three questions, one day, and two more points (P0-28, P0-29)

**Replaces section 12** (the six points). Structure and wording follow `工单/卖点包装/合规初审与首发卖点_v1_20261205.md`, sections 2–4.
**The words are assumptions** until the VoW app file is checked (0 of 6 have a source). Order on the page: first screen, the ring (3.2), three questions,
one day, two more points, the app (3.4), where we are, closing.

### 13.1 Three questions
Each question is a row: a drawing, a heading (the question), one sentence. Keys `product.ask.kicker`, `.title`, `.q1/.q2/.q3.title`, `.body`;
drawing names `product.ask.alt1/2/3`; the note inside the drawing: q1 `points.words.sampleLabel` + `.sample`, q2 `product.ask.q2.label` + `.sample`, q3 `.q3.label` + `.sample`.
Question 2 is about sleep and daily rhythm against the visitor's own usual, never "normal", "fine" or "worry" (口径 v0.3). No figure, no score, no word for a disease.

| Question | Drawing |
|---|---|
| What happened last night? | A phone with one short note (as before) |
| Is it different from your usual? | Several fine lines on a soft band, one drifting out; a note under it |
| What could you try today? | Three small steps rising from a moon to a sun; a note under it |

Below 48rem the rows stack, drawing first; from 48rem drawing and text are half each and the drawing alternates sides (`order`). The note under a drawing is the phone's note card
(`.note-strip`, unit 1/320 of the picture); its label is 11 units, its text 14 units, so at 360 the label is 11.3px and the text about 14px.

### 13.2 One day (24 hours)
Three stops on one line: night (moon), morning (sunrise), daytime (sun). Keys `product.day.kicker`, `.title`, `.nightLabel`, `.night`, `.morningLabel`, `.morning`, `.dayLabel`, `.day`;
`product.day.alt` names the whole group (`aria-label` on the list). **No hour is written.**
- Night and morning: a solid line in `--color-accent`. Morning carries a sketch of the app: three bars, each with a dash "—" where a value would be (nothing is shown that could be read as a number or a score;
  `check.mjs` fails if the sketch holds anything but three dashes).
- Daytime: a dashed line in `--color-hairline-strong`; two dashed chips, `product.daily.activityTitle` and `.stressTitle`; and the tag `points.beyond.tag` (in development).
- Below 64rem the line runs down the left, the stops are stacked; from 64rem the three stops stand across (at 768 the tag in Indonesian does not fit one line in a third of the width).
- The illustration note `common.illustrationNote` sits under it.

### 13.3 Two more points
Point 4 (`points.quiet.*`, the sun-ring-moon arc) and point 6 (`points.beyond.*`, three arcs, the outer two dashed, with the tag). Section kicker and heading `points.kicker`, `points.title`.
Side by side from 48rem, drawing above text.

### 13.4 Measured
Four languages × 360×720, 768×1024, 1440×900 = 12 cells: overflow 0; console errors 0; notes fit their pictures with at least 16px under them and at most 2 lines at 360;
the drawing clears the note by at least 10px (10.6 measured); chips and the tag on one line; the three stops on one line from 1024; label in point 6 inside its arc; gold not used in `main`.
axe 3 sizes × 4 languages × 2 pages: 0. Reduced motion: no animation, all drawn. `check.mjs` has new rules: the sketch is three dashes, the daytime stop has the tag, no figure in the timeline (4 of 4 broken copies fail).
Evidence: `工单/P0-28P0-29/证据_1205_design/`.

### 13.5 For engineering
1. In `src/`, replace the six points with the three blocks between the comments in `product.html`; the `.glyph` rule is the home page's, same text.
2. `.ask` and `.day` are `<ol>`; keep the list semantics (axe: an `<ol>` with `role="group"` makes its items violations).
3. `product.daily.*` stays only for `activityTitle` and `stressTitle` (the chips); the rest of the block leaves `en.json` with the PR that changes `src/`.

### 13.6 Not done
Words not checked against the app file; no native review of th / vi / id; no entrance motion for the timeline beyond `.reveal`; not seen in Safari or on a real phone; not measured at 320;
`.daily`, `.rows` and `.row` styles are still in `product.html`, unused.

