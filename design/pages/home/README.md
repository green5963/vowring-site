# Home page · visual specification v0.3

Design system v0.3 (direction A, Moonlit Night). Copy: `content/i18n`, master v0.5.
`home.html` in this folder is the visual reference; this page says what to build and why.
`check.mjs` checks the reference against the tokens and the copy.
v0.2 adds section 14: the first screen on short phones, and the language suggestion row.
v0.3 adds section 15: the drawn ring on the first screen, its note, and what scrolling does
(P0-27, direction B). `ring.js` is its reference script.
Section 16 replaced block 2.2 with three points, each with a drawing.
Section 17 (P0-28/P0-29) supersedes 16: block 2.2 keeps one point, and block 2.3 becomes "Why Vowring", three cards.
Section 15 was written before 16 and 17 and is brought up to date with them (15.1, "What changed on 5 December").
Section 18 (P0-32, tokens 0.4) makes section headings, lead and desktop body text larger, and changes three rules that go with it. Where sections 2 to 17 give a size or a button position, section 18 is the newer word.

```sh
node design/pages/home/check.mjs      # tokens only, copy keys complete in 4 languages,
                                      # the first-screen note and stop control, ring.js loads nothing
python3 -m http.server                # from the repository root, then open
                                      # /design/pages/home/home.html?lang=th  (en, th, vi, id)
                                      # add &suggest=id to show the language suggestion row
```

## 1. What the page is for

One thing to remember: **Vowring is a smart ring built around sleep that leaves you calmer,
it is still in development, and you can apply to be a seed user.**

Six blocks, in this order. Each has one job, and the page has one `h1`.

| # | Block | Its one job | Copy keys | Goes to |
|---|---|---|---|---|
| 2.1 | First screen | Say the brand promise; offer the two actions | `home.hero.*`, `cta.seed`, `cta.partners` | `/seed`, `/partners` |
| 2.2 | The ring | Say what it does, in three points (section 16) | `home.what.kicker`, `.title`, `.link`; `points.sleep.*`, `points.quiet.*`, `points.words.*`; `common.illustrationNote` | `/product` |
| 2.3 | Why we're making it | Say why it is different | `home.why.*` | `/science` (until that page exists: `/product`) |
| 2.4 | Where we are | Be honest about the stage; invite seed users | `home.stage.*`, `cta.seed` | `/seed` |
| 2.5 | Closing | Offer the two actions again, each with a reason | `home.closing.*`, `cta.seed`, `cta.partners` | `/seed`, `/partners` |
| 2.6 | Wellness note | The site-wide health sentence | `common.wellnessNote` | — |

No new copy keys. The page uses 41 existing keys, all present in en, th, vi and id: 37 of
its own and, since v0.2, the four of the language suggestion (`a11y.localeSuggest`,
`localeSuggest.message`, `.accept`, `.dismiss`).

## 2. Layout

- **Container**: `--content-width` plus `--gutter` on each side. Every block's left edge is
  the container's left edge: 16px at 360, 144px at 1440, measured, with 0px difference
  between blocks.
- **Grid**: 4 columns with `--space-3` gaps below 48rem; 12 columns with `--space-4` gaps
  from 48rem. Phone first: every block is one column, in source order.
- **Between blocks**: `--space-6` above and below each section on phones (128px between two
  blocks), `--space-7` from 48rem (192px). No divider lines between blocks; the only line
  is `--color-divider` above the footer.
- **Breakpoints**: 48rem and 64rem (header, two-column panel). No others, and none on height:
  short phones are handled by the layout itself, with one container query on the halo's row
  (section 14).

| Block | Phone (below 48rem) | From 48rem |
|---|---|---|
| 2.1 First screen | One visible screen tall. Halo centred above the text, as large as the screen leaves room for (224px at most, section 14); two buttons full width, stacked, `--space-3` apart, ending `--space-5` above the fold | Text in columns 1–7, halo (up to 384px) in columns 8–12, both centred on one line; buttons side by side. Section is `min(100svh, 7 × --space-8)` tall |
| 2.2 The ring | Kicker and heading; then three points, each a drawing above its title and text; caption; link | Kicker and heading; each point is drawing and text side by side, half each. From 64rem the three points stand in a row, drawing above text (section 16) |
| 2.3 Why | Kicker, heading, text, link | Heading across columns 1–10; text and link in columns 6–12. This is the page's deliberately asymmetric block |
| 2.4 Where we are | One raised panel; kicker with the gold point, heading, text, secondary button full width | Panel across all 12 columns, `--space-5` padding. From 64rem: heading across the panel's columns 1–10, text and button under it in 6–12, as in 2.3 (tokens 0.4, section 18; it was heading 1–5, text 7–12) |
| 2.5 Closing | Heading, then two cards stacked; buttons full width | Two cards, six columns each |
| 2.6 Note | Caption, `--measure` wide, `--space-6` above the footer line | Same |

Spacing inside a text block: kicker to heading `--space-3`; heading to text `--space-4`
(`--space-5` in 2.3 from 48rem, where they are two grid rows); text to link or button
`--space-3`. In the first screen: kicker to `h1`
`--space-3`; `h1` to lead `--space-3` (phone) or `--space-4`; lead to buttons `--space-4`
(phone) or `--space-5`.

## 3. Type

| Text | Token | Notes |
|---|---|---|
| `h1` | `--font-size-display`, weight 500, `--letter-spacing-display` | 40px at 360, 76px at 1440. `text-wrap: balance` |
| Section headings (`h2`) | `--font-size-title`, weight 500, `--letter-spacing-title` | |
| Card headings (`h3`) | `--font-size-lead`, weight 600 | |
| Lead (first screen) | `--font-size-lead`, `--color-text-muted`, `--measure` | |
| Body | `--font-size-body`, `--color-text-muted`, `--measure` | `text-wrap: pretty` |
| Kicker, captions, footer | `--font-size-caption` | Kicker is weight 500 with `--letter-spacing-label`; sentence case, never capitals |

Four sizes on the first screen (14, 18, 22, 76 at 1440; they were 14, 16, 19, 76 before tokens 0.4). All tracking and line heights come
from the variables, so Thai and Vietnamese take their own values without extra rules.

The wordmark carries `lang="en"` so that it is set in Inter on every language's page; on the
Thai page it would otherwise fall to the Latin letters of the Thai font.

## 4. Colour, and where the gold goes

- Background `--color-bg` everywhere. Surfaces: `--color-surface` for the frame in 2.2 and
  the two cards in 2.5; `--color-surface-raised` for the panel in 2.4 and the floating header.
- **Gold appears twice on the page and never twice on one screen.** First screen: the point
  on the halo's first orbit, upper right. Block 2.4: the point before "Where we are". They
  are 1,820–2,210px apart depending on language and width, always more than one screen.
- So the first-screen eyebrow has **no** point (it is a kicker). The other kickers have none
  either.
- Accent (`--color-accent`) is only on things you can act on: buttons, links.
- One primary button per view: first screen (seed), closing card 1 (seed). The button in
  2.4 is secondary, because on a tall screen it can share the view with the closing cards.
- One shadow on the page: `--shadow-raised`, on the panel and on the floating header.

Text pairs used here that the build script does not list were computed by hand, all on dark:
muted text on raised surface 7.00, accent on raised surface 7.90, muted on surface 7.98,
muted on the brightest part of the first-screen glow 6.94, control outline on raised
surface 3.08 (needs 3).

## 5. The halo

Drawn in CSS from tokens. No image file, so the first screen downloads no picture.

- A band (`--space-3` wide from 48rem; on phones 3/56 of the halo's diameter, which is 12px at full size) coloured by a conic gradient that is
  brightest at the upper left (`--color-text`), falls through `--color-accent` to
  `--color-glow` at the lower right. **One light source: the moon, upper left.**
  The band is cut with a shape, not with a gradient: the element has a padding as wide as
  the band plus half of `--border-width`, and its mask leaves out the content box
  (`mask: linear-gradient(black 0 0) content-box exclude, linear-gradient(black 0 0)`, with
  the `-webkit-` pair for older browsers). Until 6 December the mask was a radial gradient
  with a 1px step. In WebKit (27.2, the build Playwright ships; not Safari itself) the
  inner edge of that came out in steps: 0.10–0.15px from one half degree to the next at 2×,
  0.005px in Chrome. A wider step did not help. With the shape it is 0.03–0.04px in both,
  and the edge stays where the middle of the old step was (in Chrome on a 1× screen it
  lands on a whole pixel, up to 0.5px away).
- A disc inside it, lit from the same side; `--glow-halo` around it; a soft aura behind.
- A bloom between the disc and the band: `--glow-halo` again, twice outward and once
  inward, on a circle whose edge lies under the middle of the band and which leans 1% to
  the upper left. It is invisible at rest and is what the breath brings up (section 7).
- Two orbit lines, 1px `--color-hairline`. The gold point (`--space-2`, `--color-highlight`,
  `--glow-highlight`) sits on the first orbit at the upper right. It is a brand mark, not a
  highlight, so it does not follow the light.
- The first screen has a faint wash of `--color-glow` from the upper left corner and grain
  at `--noise-opacity`; both fade out before the section ends, so there is no edge.
- `role="img"` with `home.hero.visualAlt` as its name. The children are empty spans.
- Without `color-mix()` or `mask` the halo must still read as a ring: give the band a plain
  `--color-accent` border first and put the gradient version behind `@supports`.

Block 2.2 reuses the same drawing, cropped: night, and the edge of the halo coming into
view from the lower right. It stands in for product photography until our own renders
exist, and carries `common.illustrationNote` as its caption.

## 6. Header

One row: wordmark, navigation, languages.

- **Below 64rem**: wordmark; a language disclosure (globe icon and the current code, e.g.
  "EN"); a menu disclosure (two-line icon). Both are `details` with the same `name`, so
  opening one closes the other and neither needs a script. The menu's accessible name is the
  existing `a11y.mainNav`. The language one is named by its content: `a11y.languageNav` as
  visually hidden text, then the visible code ("Language EN"), so the visible text is part
  of the name (WCAG 2.5.3; an `aria-label` of "Language" alone fails it). Panels: `--color-surface-raised`,
  `--color-hairline`, `--shadow-raised`, `--radius-lg`, `--space-3` padding; rows are
  `--tap-target` tall with `--radius-sm` (4 + 16 = 20). The current language has the control
  outline as well as the brighter colour.
- **From 64rem**: navigation inline after the wordmark; languages inline as codes (EN TH VI
  ID), the current one outlined. Each code's accessible name is the code plus the language's
  own name ("TH ไทย"), so the visible text is part of the name (WCAG 2.5.3).
- **Floating state**: the header is `position: sticky`. As soon as the page leaves the top,
  a capsule fades in behind the row (opacity only; nothing changes size).
- **Header button**: the header has a compact secondary "Apply as a seed user" button, to
  the left of the languages, from the first screen on and at every width (owner, 2026-12-07;
  before that it waited until the first screen's two buttons had scrolled away, and phones
  never showed it). Below 48rem it shows the short label `cta.seedShort` ("Apply"): measured
  at 360px, the full label overflows the row by 33 to 119px, depending on the language. The
  link's accessible name is the full label at every width. Below 22.5rem its side padding
  eases from `--space-3` to `--space-2`, so the row still fits at 20rem. `home.html` in this
  folder still draws the earlier behaviour.
- The capsule is **opaque**, not glass. Worst case, over the brightest part of the halo's
  band and before any blur, muted navigation text on a capsule that is 80% opaque is 3.86:1;
  it reaches 4.5:1 only from 85%. That close to opaque the blur barely shows, and it still
  costs frames on phones.
- `scroll-padding-top` keeps a focused element out from under the sticky header (2.4.11).
- Icons: Lucide `globe`, `equal` (the two-line menu mark), `arrow-right`, `pause`, `play`; 1.5px stroke,
  round caps, `currentColor`, 1.25em. Take them from the `lucide` package when building;
  the paths in `home.html` were written to match and not compared file against file.

## 7. Motion

Only `opacity`, `transform` and, for two entrances, `filter` are animated. **Nothing in the
first screen waits for a script**: the `h1`, the lead and both buttons are in the first
paint. On phones the lead paragraph is larger than the `h1` and is the likely LCP element,
so it has no entrance either.

| Element | Trigger | What moves | Amount | Duration | Easing | Reduced motion | Where |
|---|---|---|---|---|---|---|---|
| Halo aura and orbits | Page load, once | opacity | 0 → 1; outer orbit 120ms later | `--duration-slow` | `--ease-emphasized` | Shown at once | Everywhere |
| Gold point on the halo | Page load, once, after the aura | opacity, scale | 0 → 1, 0.6 → 1; delay `--duration-slow` | `--duration-slow` | `--ease-emphasized` | Shown at once | Everywhere |
| Halo breath: bloom | After the arrival (2 × `--duration-slow`), then repeating while the first screen is in view | opacity | 0 → 1 → 0. In for 40% of the cycle, out for 50%, still for 10% | `--duration-breath` (6s) | `--ease-breath`, on each leg | Not run: the still drawing, no stop control | Everywhere; only under `html.js` |
| Halo breath: aura | With the bloom | scale | 1 → 1.06 → 1, same legs | `--duration-breath` | `--ease-breath` | Not run | Everywhere; only under `html.js` |
| Stop control | Press | icon swaps pause ↔ play; `aria-pressed`; the breath holds where it is, or goes on | — | `--duration-base` for the hover colour | `--ease-standard` | Not shown | Everywhere; only under `html.js` |
| 2.2 frame, 2.4 panel | Enters the viewport, once | opacity, translateY, blur | 0 → 1, `--space-3` → 0, `--space-1` → 0 | `--duration-reveal` | `--ease-emphasized` | Shown at once, no movement | Everywhere |
| 2.2 text, 2.3 heading and text, 2.5 heading and cards | Enters the viewport, once | opacity, translateY | 0 → 1, `--space-3` → 0; the second item of a pair `--duration-fast` later | `--duration-reveal` | `--ease-emphasized` | Shown at once, no movement | Everywhere |
| Header capsule | The page leaves the top | opacity | 0 ↔ 1 | `--duration-base` | `--ease-standard` | Switches without fading | Everywhere |
| Header button | The first screen's buttons leave the view | opacity | 0 → 1; no layout change | `--duration-base` | `--ease-standard` | Appears without fading | From 48rem |
| Buttons | Press | scale; colour on hover and press | `--scale-press` | `--duration-fast` | `--ease-standard` | Colour only | Everywhere |
| Link arrow | Hover | translateX | `--space-1` | `--duration-base` | `--ease-standard` | None | `(hover: hover)` |
| 2.2 visual inside its frame | Hover | scale | `--scale-hover` | `--duration-media` | `--ease-emphasized` | None | `(hover: hover)` |
| 2.5 cards | Hover; pointer move | edge to `--color-hairline-strong`; a 256px light follows the pointer along the 1px edge (opacity 0 → 1) | — | `--duration-base` | `--ease-standard` | Edge changes without fading | `(hover: hover) and (pointer: fine)` |

- Blurred entrances: two on the page, never two on one screen.
- **The breath is the page's one loop**, asked for by the owner on 2026-12-02. Rest is the
  still drawing of section 5, so the light only ever adds to it and every earlier
  screenshot is still the resting state. One breath is 6 seconds: in for 2.4s, out for 3s,
  still for 0.6s. It is a pace, not a claim about anyone's breathing; nothing on the page
  says so in words.
- A loop that starts by itself and runs past five seconds needs a way to stop it (WCAG
  2.2.2). That is the stop control: a `button` with `aria-pressed` and the name
  `a11y.pauseMotion`, `--tap-target` square, icon `--space-3`, `--color-text-muted`, no edge
  until hover, at the lower right corner of the visual, outside the ring. It is absolutely
  placed and changes no measurement of the first screen. The breath also rests whenever the
  first screen is out of view.
- Because the control needs a script, the loop exists only under `html.js`. With scripts
  off, or with reduced motion, the halo is the still drawing and there is no control.
- What the breath costs, measured in headless Chrome over one 6s cycle: 0 layouts and 0
  paints at 360×800 and at 1440×900 (the same count on a deliberately bad version that
  animates `box-shadow`: 722 paints). At the top of the breath the lowest text contrast in
  the first screen is 6.17:1 on phones (the kicker; 6.44:1 at rest) and 6.60:1 at 1440×900
  (the stop control; 6.75:1 at rest). Measured on 3 December on the English page, with the
  fonts the site serves and the one-screen-high first screen of section 14.
- With the ring of section 15 this is still the one loop and the one control: the ring
  breathes at the same pace in the halo's place, and the control moves from the corner of
  the visual into the row under the halo (15.2).
- The hidden starting state of an entrance exists only under `html.js`. With scripts off the
  whole page is visible (checked: `状态_桌面_无脚本_整页.png` in the design hand-off).
- Script: one inline block, about 1.1 KB minified, in `home.html`: one observer for
  entrances, two for the header, one for the breath and its button's click, one
  `pointermove` handler that only writes two CSS
  variables. The pointer handler is not attached on touch devices.

## 8. Images and alt text

| Where | What | Alt text |
|---|---|---|
| 2.1 halo | CSS drawing, `role="img"` | `home.hero.visualAlt` |
| 2.2 three drawings | Inline SVG, `role="img"`; one caption under the three, `common.illustrationNote` | `points.sleep.alt`, `points.quiet.alt`, `points.words.alt` |
| Icons | Inline SVG, `aria-hidden="true"` | none; the text beside them names the control |

The page has no bitmap. When our own renders arrive: AVIF with a WebP fallback at 1x and
2x, first-screen image not lazy loaded and at most 200 KB, lit from the upper left with a
real contact shadow.

## 9. Measured

Rendered with the real fonts and the real translations (not lengthened English), at
360×800, 768×1024 and 1440×900.

| | en | th | vi | id | Must be |
|---|---|---|---|---|---|
| Bottom of the second button, 360×800 | 760 | 760 | 760 | 760 | ≤ 800 (v0.1: 754 / 709 / 762 / 780) |
| Bottom of the second button, 360×720 | 680 | 680 | 680 | 680 | ≤ 720 (v0.1: 754 / 709 / 762 / 780) |
| The same with the language suggestion showing | 680 | 680 | 680 | 680 | ≤ 720 (v0.1 component: 871–939) |
| Bottom of the second button, 1440×900 | 714 | 691 | 722 | 730 | ≤ 900 |
| `h1` lines, 360 / 1440 | 2 / 2 | 1 / 1 | 2 / 2 | 2 / 2 | — |
| Horizontal overflow, 3 widths | none | none | none | none | none |
| Distance between the two gold points, 360 | 2029 | 2026 | 2150 | 2210 | > 800 |
| Distance between the two gold points, 1440 | 1870 | 1871 | 1899 | 1935 | > 900 |

First-screen empty area (everything that is not text, a button or the halo's own circle):
46–49% at 360×800, 75–78% at 1440×900. The guide asks for 30–50%; the desktop figure is
higher because orbit lines and glow count as empty. Left edges: one value per width.
Body lines at 1440 average 59–62 characters in English, including each paragraph's short
last line.

## 10. Checked against the ten finish rules

| # | Rule | Here |
|---|---|---|
| 1 | Space | Sections `--space-6` / `--space-7`; first screen 46–78% empty (section 9) |
| 2 | Grid | Only `--space-*` values; `check.mjs` fails on any raw length. Left edges 16 / 30.7 / 144px, one per width |
| 3 | Asymmetry | 2.3: heading over 10 columns, text in columns 6–12. First screen 7 + 5 |
| 4 | 60 / 30 / 10 | Indigo ground; surfaces and text; accent only on buttons and links. No `#000`, no `#fff` (`check.mjs` fails on any raw colour) |
| 5 | Edges, not shadows | Every surface edge is 1px `--color-hairline`; one shadow, `--shadow-raised` (0.24) |
| 6 | Scale | 76 / 18 = 4.2 at 1440 (4.75 before tokens 0.4); weights 400, 500, 600; `h1` at 500 |
| 7 | Tracking by language | From the variables: en, id −0.025em; vi −0.015em; th 0. No capitals |
| 8 | Nested corners | Frame `--radius-xl` (24) = image `--radius-md` (8) + `--space-3` (16). Menu panel `--radius-lg` (20) = row `--radius-sm` (4) + `--space-3` (16) |
| 9 | One icon set | Lucide, 1.5px, round caps: globe, equal, arrow-right, pause, play |
| 10 | One light | Halo band, disc, first-screen wash and the 2.2 visual are all brightest at the upper left |

## 11. What changed from the earlier plan, and why

| Earlier plan (2 December, reconciliation note) | Now | Why |
|---|---|---|
| Lead and buttons of the first screen enter with a blur | Nothing in the first screen is hidden | On phones the lead is the LCP element; a hidden call to action also depends on the script starting |
| Gold point pulses three times on the first-screen eyebrow | That eyebrow has no point; the halo's point fades in once | With the halo's point there would be two golds on one screen |
| Floating header as glass | Opaque capsule | Contrast over the halo (section 6) |
| Blurred entrances on the first screen | Moved to the 2.2 frame and the 2.4 panel | Still at most three a screen; in fact one |

## 12. For engineering

Build from the tokens and this page; `home.html` is a picture of the result, not code to
copy. Class names there are local to that file.

1. `src/pages/[locale]/index.astro`: the six blocks. Page `<title>` and description from
   `home.meta.*` (`home.description` and `home.lead` are the old placeholders and are no
   longer shown).
2. `SiteHeader`: section 6. It is used by every page; a page without first-screen buttons
   shows the compact button from the start. The capsule can
   ship after the page if time is short: the page does not depend on it.
3. `SiteFooter`: `--color-divider` line, caption size, current language in weight 600.
4. Global stylesheet: `text-wrap`, `::selection`, the `html.js` class set by an inline
   script in `<head>`, `scroll-padding-top` (already listed in `system.md`, section 8).
5. Fonts: until the self-hosted fonts land, the page falls back to system fonts and the
   desktop measurements in section 9 will differ slightly. On phones the bottom of the second
   button no longer depends on the font or the language (section 14); what changes is the
   halo's size.
6. Short phones and the language suggestion: section 14.4.
7. The breath (section 7): two extra declarations on the aura, one extra element (the
   bloom), one button, five lines of script. Keep it to `opacity` and `transform`; do not
   animate `box-shadow`, `filter` or the gradient itself. `will-change` goes on those two
   layers only. If a mid-range Android phone drops frames, step down in this order and
   stop at the first that holds 60fps: (a) drop the aura's scale and keep the bloom;
   (b) no breath below 48rem, still drawing only. Which phone and which step is yours to
   measure; nothing in the design depends on the answer.
8. The ring, its note, the place of the stop control, what scrolling does: section 15.7.

## 13. Not done

- Not seen in a real Safari or on a real phone; rendered in headless Chrome only.
- The breath was measured for layout and paint work, not for frame rate on a real phone,
  and was not seen in Safari. The Thai, Vietnamese and Indonesian names of the stop control
  were not read by a native speaker.
- LCP, CLS and frame rate are not measured: this is a static reference, not the built page.
  The rule "no entrance on the first screen" is there so that they cannot get worse.
- Thai line breaks were looked at by a non-native reader.
- Light theme: the home page is dark only.

## 14. Short phones, and the language suggestion (v0.2)

Why: a 360×800 phone shows about 700–720px of page once the browser's bars are on screen.
v0.1 ended the second button at 754–780 in English, Vietnamese and Indonesian, so it was cut
or out of view. The language suggestion, 129–162px tall at 360, pushed both buttons out in
every language. The rule since MVP v1.6: both buttons fully visible in a 360×720 view, with
the suggestion showing too.

### 14.1 The first screen on phones (below 48rem)

**The first screen is one visible screen tall; the text takes the height it needs; the halo
takes what is left.** No height breakpoint, no second layout, no type or button made smaller.

- Height: the section, header included, is `min(100svh, 7 × --space-8)`: the rule the page
  already had from 48rem, now on phones as well. `svh` is the height with the browser's bars
  showing, so nothing moves when they slide away.
- Two rows: the halo's row is `minmax(0, 1fr)`, the text's row is `auto`. Row gap
  `--space-4`, padding `--space-3` above and `--space-5` below, as in v0.1.
- The halo is centred in its row. Diameter: the row's height less `--space-2` above and
  below, never more than 224px or the row's width. The band is 3/56 of the diameter (12px at
  224), so the drawing keeps its proportions; the gold point and the 1px orbits keep their size.
- **The second button ends `--space-5` (40px) above the fold in every language**, whatever
  the font, because the halo absorbs the difference in text height. Thai, the shortest text,
  gets the largest halo.
- With less than 64px (`--space-6`) left for it, the halo is not drawn: at that size the
  point and the band no longer read as the halo. The row stays as empty night under the
  first screen's moonlight; the text does not jump. This is the one container query, on the
  row's height: `5rem` = `--space-6` + 2 × `--space-2`, a literal because a query cannot read
  a variable. It is listed in `system.md`, section 4.
- If the text alone is taller than the screen, the row is 0, the section grows with the
  text, and the page scrolls as any page does.
- Browsers without `svh` or container units (Safari before 16) keep the v0.1 layout: the
  block is inside `@supports (container-type: size) and (height: 1svh)`.
- From 48rem nothing changes: same rules, same measurements as v0.1.

### 14.2 The language suggestion

One row above the header, in the page flow. It scrolls away with the page; the header then
gets its own capsule, so the two are never on screen together. It is on every page, not
only this one.

| | |
|---|---|
| Shape | The header's capsule: `--radius-pill`, `--color-surface-raised`, 1px `--color-hairline`, `--shadow-raised`. Row `--tap-target` + 2 × `--space-2` (60px) tall, `--space-2` above it: 68px in all, at every width |
| Content, in order | Globe icon (the one in the header's language control, `aria-hidden`); the message `localeSuggest.message`; the link `localeSuggest.accept`; a close button |
| Below 48rem | The message is visually hidden (it is still read out); icon, link and close button fit one line at 320 in all four languages (widest: Indonesian, 200px) |
| Link | The system's text link (accent, underlined), weight 600, `--tap-target` tall. No filled button: the first screen keeps exactly one |
| Close | 44×44, Lucide `x`, `--color-text-muted`; on hover `--color-text` and a hairline ring. Its accessible name is `localeSuggest.dismiss` ("Stay on this page"), which is what it does |
| Language | The row carries the `lang` of the language it offers, as now |
| Copy | No new keys |

When the row shows, its script also sets `has-suggest` on `<html>`; closing it removes the
class. With the class the first screen is 68px shorter, so the row and the first screen
together are still one screen: **the halo gets smaller and the buttons stay where they were.**
The row is shown by a script that runs before first paint, so nothing shifts after it.

### 14.3 Measured

The fonts the site serves (`public/fonts`) and real translations. The suggestion is offered
in Indonesian (the longest), or in Vietnamese and English on the Indonesian page. Bottom of
the second button / halo diameter; "none" = halo not drawn.

Measured again for v0.3 with the served font files. The first measurement used the complete
Inter file, which has an optical-size axis and sets a large title narrower. Four cells
moved, all Indonesian on the two narrowest phones (the `h1` takes one more line at 320 wide);
every other cell, and every halo diameter, came out the same.

| Visible area | en | th | vi | id |
|---|---|---|---|---|
| 360×800 | 760 / 224 | 760 / 224 | 760 / 224 | 760 / 220 |
| **360×720** | **680** / 166 | **680** / 211 | **680** / 158 | **680** / 140 |
| **360×720, suggestion showing** | **680** / 98 | **680** / 143 | **680** / 90 | **680** / 72 |
| 360×700 | 660 / 146 | 660 / 191 | 660 / 138 | 660 / 120 |
| 360×700, suggestion | 660 / 78 | 660 / 123 | 660 / 70 | 660 / none |
| 360×670 (three-button navigation; recorded, not judged) | 630 / 116 | 630 / 161 | 630 / 108 | 630 / 90 |
| 360×670, suggestion | 630 / none | 630 / 93 | 630 / none | 630 / none |
| 412×780 | 740 / 224 | 740 / 224 | 740 / 224 | 740 / 222 |
| 390×664 (iPhone 13–15, Safari) | 624 / 109 | 624 / 155 | 624 / 101 | 624 / 109 |
| 390×664, suggestion | 624 / none | 624 / 87 | 624 / none | 624 / none |
| 360×640 | 600 / 86 | 600 / 131 | 600 / 78 | 600 / none |
| 360×640, suggestion | 600 / none | 600 / none | 600 / none | 600 / none |
| 375×553 (iPhone SE, Safari) | 513 / none | 513 / none | 513 / none | 525 / none |
| 375×553, suggestion | 567 ✗ | 521 | 575 ✗ | 593 ✗ |
| 320×568 | 528 / none | 528 / none | 528 / none | 614 ✗ |
| 320×568, suggestion | 565 / none | 548 / none | 579 ✗ | 682 ✗ |
| 1440×900 | 714 | 691 | 722 | 730 |
| 1440×900, suggestion | 782 | 759 | 790 | 798 |

- ✗ = the second button's bottom is below the fold: by 14–40px on an iPhone SE while the
  suggestion shows (closing it brings the button back to 513, 525 in Indonesian); at 320
  wide by 46px in Indonesian, whose `h1` takes three lines there, and by 11px (Vietnamese)
  and 114px (Indonesian) while the suggestion shows. The `h1` and the lead are in view in
  every row; so is the first button, except in that last case (Indonesian, 320 wide,
  suggestion showing), where only its top 6px are. 320 wide is recorded, not judged; the
  line this page is held to is 360×720.
- Closing the suggestion at 360×720 returns every language to 680 with the larger halo.
- Horizontal overflow: none in 189 measurements (the 90 states of the other rows with the
  real fonts and again with system fonts, and the 9 at 360×670). Neither button is covered
  in any.
- With system fonts (what a visitor sees if the font files do not arrive; the site has served
  its own since P0-20), v0.2's first measurement found the bottom of the second button the
  same to the pixel on every phone row, and a different English halo at 390 wide (135
  instead of 109; 67 instead of none with the suggestion). That comparison was made against
  the complete Inter file and has not been repeated against the served files.
- Reduced motion and no scripts at 360×720: the same 680 (without scripts the suggestion never
  shows). Keyboard: the link, then the close button, then the wordmark; each has the focus
  ring and is not covered. axe with the suggestion showing: no violations in 8 runs.
- 1440×900 and 768×1024 without the suggestion: identical to v0.1. With the served fonts the
  768×1024 row is 705 / 675 / 744 / 769 (15.6); 1440×900 is as in the table.

### 14.4 For engineering

1. `home.css`, first screen: the `@supports` block and the `@container` rule in `home.html`
   (search "Phones: the first screen"). `--header-height` is already on `.hero`.
2. `LocaleSuggest.astro`: the markup and the `.suggest*` rules in `home.html` (written with
   classes, so they can be compared rule by rule), and two lines in its script: add
   `has-suggest` to `document.documentElement` where it unhides the box, remove it where it
   hides it. `.has-suggest{--suggest-height}` goes in the global stylesheet; only the home
   first screen reads it today.
3. The close button has no visible text: `aria-label` from `localeSuggest.dismiss`, in the
   offered language like the rest of the row.
4. With the breath (PR #11; the rule below is in `home.html` from that PR on): the stop control sits in the lower right
   corner of the halo's row, which is now as tall as the halo plus 16px. When the halo is
   not drawn there is nothing to stop, so the control goes with it. That takes one more
   rule, **written after** `.js .breath-toggle{display:grid}` (same weight, so the later
   one wins): `@container (max-height:5rem){.js .breath-toggle{display:none}}`.
   **Since v0.3** the note, the control and the halo's row are one figure and the rule is
   `@container (max-height:8rem){.hero__figure>*{display:none}}` (section 15.2); build that
   one if the ring is built.
   Tried on PR #11's head with this change applied (`home.html` merges without conflict):
   at 360×720 the control is there in all four languages, with and without the suggestion,
   44×44, fully in view, nothing over it, 33–84px clear of the halo and 24px above the
   text; at 1440×900 it is where PR #11 put it. 64 states, none wrong.
5. Changing `display` on the halo replays its arrival (0.5–1s fade of the orbits and the
   point). That happens only when the row crosses 5rem, for instance on rotating the phone.

### 14.5 Not done

- Not seen in Safari or on a real phone. `svh`, size containers inside a grid row with a
  definite `min-height`, and `cqh` units are the three things to look at there.
- 720 is still an assumed figure for a 360×800 phone. The layout does not depend on it: any
  visible height from about 630 (645 in Indonesian) keeps both buttons and the halo; down to
  553 it keeps both buttons.
- A phone held sideways is at least 48rem wide and about 360 tall, so it gets the wide
  layout and its buttons are below the fold, as in v0.1. Not addressed here.
- The product page's first screen shares `.hero__grid`; it is not changed and not part of
  this rule.
- `design/specimen.html` still shows only the multi-line banner.
- PR #11 (the breath) and this change both edit this file and the first comment of
  `check.mjs`. Whichever lands second takes both texts; `home.html` does not conflict.

## 15. The ring on the first screen, its note, and what scrolling does (v0.3)

Why: the owner asked for a first screen and a scroll with more presence (P0-27). This is
direction B of that plan: the flat halo becomes a ring drawn in real time. Direction B is
the plan's default and was taken when its date passed (3 December) without another choice.
**It ships only after its frame rate has been read on a real phone** (15.7, item 5); until
then the site keeps the halo and its breath (section 7). Nothing here changes a size, a
colour or a line of copy in the text of the page.

`ring.js` beside this file is the reference: one fragment shader on one canvas, no library,
no image, no request. The page is complete without it.

### 15.1 What is added

| | What the reader sees | Where |
|---|---|---|
| The ring | After the page has loaded, the halo "stands up": it turns from facing us (the flat halo, same diameter, same place) to a tilted band with a lit rim. Then it sways slowly and its light breathes, at the pace the halo breathed | First screen, everywhere |
| The gold point | The halo's gold point becomes a small star that passes near the ring once every 36 seconds. It is never drawn on the ring (15.3) | First screen |
| The turn | Scrolling on, the ring turns with the page: 40° by the time the first screen has gone | First screen, everywhere |
| The heading that lights up | The heading of 2.3 ("Designed to calm, not to alarm.") goes from disabled to full text colour word by word as it is scrolled into view | Everywhere |
| The sky | The page background is very slightly lighter at the end of the page than at the top: night to first light | Everywhere |

**What changed on 5 December.** The first version of this section (3 December) had the ring
leave the first screen: from 48rem it flew down into the framed picture of block 2.2 and
faded into an empty column of block 2.3; on phones it faded from one to the other. Both
places left the page when the selling points came in (section 17): 2.2 is one point with its
own drawing, 2.3 is three cards. The ring now has one place, the halo's. The flight, the
fade and the fading of the note's row are gone from `ring.js`; the turn replaces them. The
ring is not put into 2.2 or 2.3: their drawings are already the picture there, and a
second ring beside the drawn one in 2.2 would be two pictures of the same thing.

### 15.2 The note and the stop control

The first screen's visual is now a `figure`: the drawing, and one row under it.

- **The note** is `common.illustrationNote`, the sentence 2.2 already carries under its drawing
  ("Illustration only. The final product may look different."). No new copy. It is the
  `figcaption`, at caption size and `--color-text-muted`, and it is in the markup: it shows
  in the first paint, before the ring, without scripts, and under reduced motion. The flat
  halo is an illustration too.
- **The stop control** is at the right end of the same row: 44×44, Lucide `pause` / `play`,
  `--color-text-muted`, a hairline ring on hover. One label, `a11y.pauseMotion`, and
  `aria-pressed`; the label does not change when pressed. **It is the control of section 7,
  moved here from the corner of the visual; there is one, not two.** It stops the halo's
  breath, and the ring once the ring is drawn. It is shown whenever scripts run and motion is
  allowed, because the halo breathes from the start; not under reduced motion, not without
  scripts. It keeps its place when it is not shown, so the note never re-wraps.
- From 48rem the row is as wide as the halo; on phones it is the full column. The note
  wraps to two lines in English, Vietnamese and Indonesian, and in Thai on phones.
- **Phones.** The figure takes the row the halo had in section 14; the halo takes what the
  note leaves. So the halo is 37–45px smaller than in v0.2 on a phone where it was not
  already at its largest (15.6). The buttons do not move.
- **When the halo is not drawn, the note and the control are not drawn either**: there is
  nothing to caption or to stop. The container query of 14.1 moves from `5rem` to `8rem`
  (the same `--space-6` + 2 × `--space-2`, plus the row under the halo, about 3rem) and now
  hides all three: `@container (max-height:8rem){.hero__figure>*{display:none}}`. It is
  written after the rules that set their `display`; `check.mjs` fails if it is moved up.
- The halo's two orbit lines reach below the halo, into the row. They fade out before the
  halo's lower edge (a mask on each orbit), so no line runs through the note; the note and
  the control are positioned, so they sit above the orbits and the control can be pressed.

### 15.3 What the ring is, and is not

The product's look is not decided, so the ring is an abstract drawing and stays one.

1. A plain band. **No engraving, logo, button, sensor window, light or size marking**, on
   the outside or the inside.
2. **The gold point is a star near the ring, never a light on it** (the page says the ring
   has "no screen and no indicator lights"). On screen it is drawn only where it is clear of
   the ring: it fades out when it comes within 0.3 ring radii of the ring's outline and is
   gone at 0.14, in front of the ring as well as behind it, and comes back on the other
   side. Its path is not drawn. It stays inside the square the ring is drawn in, so it
   cannot pass over the text or the note.
3. **No word for a material or a finish** in the alt text or the note, in any language
   (`check.mjs` looks for the common ones in four languages). The alt text stays
   `home.hero.visualAlt`, "softly glowing ring".
4. The note of 15.2 is always with it.
5. Colours are the tokens' values written as numbers, because a shader cannot read a CSS
   variable: `--color-glow` for the light, `--color-highlight` for the gold point, and the
   night of `--color-bg` in what the band reflects. If a token changes, these change by hand.

### 15.4 Motion

| Element | Trigger | What moves | Amount | Duration | Easing | Reduced motion | Where |
|---|---|---|---|---|---|---|---|
| Ring, arrival | Page loaded and idle, once | The canvas fades in over the halo while the halo, with its breath, fades out as one piece and then rests; the ring tips from facing us (90°) to 57° | opacity 0 → 1; pitch 90° → 57°, yaw 0 → −20° | fade 500ms; tip 350–2050ms; its light comes up over 1800ms | quintic in-out; light: exponential out | One still frame in its final pose, no fade | Everywhere |
| Ring, sway | After arrival, loops | Rotation | yaw ±16°, pitch ±4° | 12s a cycle | sine | None | First screen only |
| Ring, breath | After arrival, loops | Brightness of the light on the band and of the glow around it | glow × 1 → 1.9 | 6s: in 2.4, out 3, rest 0.6 (P0-23's figures) | sine in, sine out | None | First screen only |
| Gold point | After 1.5s, loops | Position along its orbit; opacity near the ring (15.3) | one orbit | 36s | linear | Still, at its start, upper right | First screen only |
| Ring, pointer | Pointer moves over the first screen | Rotation towards the pointer | at most yaw ±7°, pitch ±4°; eased 6% a frame | — | — | None | `(hover: hover) and (pointer: fine)` |
| Ring, turn | Scroll | Rotation; tied to the scroll position, not to time | yaw 0 → 40° over the first screen's height, then held | — | linear on the scroll position | None | Everywhere |
| Heading of 2.3 | Scroll | Colour of each word, `--color-text-disabled` → `--color-text` | from 88% of the screen height to 46% | — | linear on the scroll position | All words lit | Everywhere |
| Sky | Scroll | opacity of one fixed layer | 0 at the top → 1 at the end | — | linear | Not drawn | Everywhere |

- The loop runs only while the first screen is on screen and the tab is visible.
- **One loop, handed over.** Until the ring arrives the halo breathes (section 7). The ring
  takes its place and breathes at the same pace; the halo's own animation is paused under
  it and is there again if the ring is lost. To the reader it is one drawing that breathes.
- **Stop control**: stops the sway, the breath, the gold point and the pointer tilt at once,
  where they are; pressing again continues from there. Scrolling still turns the ring.
  `ring.js` does not own the control: it follows the button's `aria-pressed`, which the
  page's script sets. Pressed before the ring has arrived, the halo holds and the ring
  waits unseen; pressed again, the ring arrives.
- The first screen's text and buttons never wait: the script starts after `load`, at idle.

### 15.5 When the ring is not drawn

In each of these the page shows the CSS halo with its breath and its stop control
(section 7), the note under it, and everything else as it is without this section:

- no scripts (then no breath and no control either); no WebGL, or the shader does not link;
  the graphics context is lost;
- the browser can only draw WebGL in software, on the processor (the script asks the browser
  to refuse such a context, and reads the renderer's name as well): there every frame holds
  the main thread, and the page stops answering taps while the ring moves;
- the first frames are slow even at half resolution (below);
- the visitor asked to save data; the device reports 2GB of memory or less, or 2 cores or less;
- the script has not arrived yet.

On a short phone where the halo is not drawn (15.2), the ring is not drawn either; it comes
when the halo's place does (the language suggestion is closed, the phone is turned).

Reduced motion is not in that list: the ring is drawn, as one still frame, with no loop, no
turn, no stop control, no sky and the heading fully lit.

Stepping down, in two stages (`data-ring-quality` on `<html>` says where it is):

1. **The first frames** (added 5 December). From the second frame on, among the first
   fifteen: three frames more than 50ms apart and the canvas goes straight to 50% of its
   resolution; three more at 50% and the ring is taken away (`off`). The canvas is removed,
   the halo and its breath are back, the heading of 2.3 is fully lit, and the stop control
   goes on working on the halo. A device on which every frame is slow loses the ring
   after seven frames.
2. **After the arrival**, the script times its frames on the first screen. Over 24ms a frame
   on average, the canvas is drawn at 75%, then 50% of its resolution; over 30ms at 50%, the
   loop stops and the ring only turns with the scroll (`still`).

Stage 1 has been seen to trigger only with the drawing slowed on purpose (15.6); stage 2
**has not been seen to trigger**: the machine it was written on is too fast.

The graphics context and the shader are made when the ring starts (after `load`, at idle),
not when the script is first run. Before 5 December the reference made them at once, and on
a slow renderer that held the first paint.

### 15.6 Measured

Headless Chrome, the fonts the site serves (`src/styles/fonts.css`, `public/fonts`), the
reference as it is in this folder against the home page on `main` (8030de1: v0.2 with the
breath and the selling points). Measured again on 5 December, after this section was
brought up to date; the table below came out the same, cell for cell, as on 3 December.

Bottom of the second button / halo diameter, v0.3 ("none" = halo, note and control not
drawn). On phones the bottom of the second button is the same as on `main` in every cell;
only the halo changes.

**The table was measured again on 6 December** and 38 of its 48 cells moved. Two things
had changed since 5 December. The first screen's sentence was rewritten in the four
languages (P0-28, on `main` since `f525248`): at 412 wide the Vietnamese sentence takes one
line more and the halo is 26px smaller, at 390 wide the English one takes one line less and
the halo is 27px larger. And tokens 0.4 (section 18): on phones the lead is a little smaller (16.02px at
360 wide, 16.2px before), which leaves the halo 1–2px more; from 768 wide the space above the first screen is
one step smaller, so the buttons end 3–27px from where they did (section 18.3). No cell
went from drawn to not drawn, or back. What was measured this time is the site as built
from tokens 0.4 together with engineering's ring in `src/` (#40 at `cdd7249` merged with
#37 at `6b1684b`, built on this machine), not the reference in this folder; the same script
on #37 alone gave the table of 5 December in all 48 cells.

| Visible area | en | th | vi | id |
|---|---|---|---|---|
| 360×800 | 760 / 210 | 760 / 224 | 760 / 202 | 760 / 185 |
| 360×800, suggestion | 760 / 142 | 760 / 182 | 760 / 134 | 760 / 117 |
| **360×720** | **680** / 130 | **680** / 170 | **680** / 122 | **680** / 105 |
| **360×720, suggestion showing** | **680** / none | **680** / 102 | **680** / none | **680** / none |
| 360×700 | 660 / 110 | 660 / 150 | 660 / 102 | 660 / 85 |
| 360×670 | 630 / 80 | 630 / 120 | 630 / 72 | 630 / none |
| 412×780 | 740 / 213 | 740 / 224 | 740 / 178 | 740 / 187 |
| 412×780, suggestion | 740 / 145 | 740 / 166 | 740 / 110 | 740 / 119 |
| 390×664 (iPhone 13–15, Safari) | 624 / 99 | 624 / 113 | 624 / none | 624 / 73 |
| 360×640 | 600 / none | 600 / 90 | 600 / none | 600 / none |
| 768×1024 | 678 / 280 | 663 / 280 | 732 / 280 | 757 / 280 |
| 1440×900 | 710 / 384 | 687 / 384 | 735 / 384 | 727 / 384 |

The points below are as measured on 5 December, on the reference, except where a number
from the table is quoted; those are the table's.

- **What the note costs.** At 360×720 with the language suggestion showing, English,
  Vietnamese and Indonesian have no drawing on the first screen (without the note: a halo
  of 99, 91 and 73px); closing the suggestion brings the ring back at 130, 122 and 105px.
  On an iPhone 13–15 in Safari the ring is 99px in English, 73px in Indonesian and not
  drawn in Vietnamese (without the note: 136, 110, 102). The note is one line only in Thai at these widths (its one-line
  width is 348 / 314 / 343 / 362px in en / th / vi / id; a 360 phone has 328).
- The note: on screen in the first paint at the same place with and without the ring;
  no part of the halo lies over it. Contrast against the brightest pixel behind it: 6.9–7.0:1
  with the ring at the top of its breath. Over the CSS halo, before the ring or without it:
  6.6–7.5:1 at rest, and **4.9–5.0:1 at the top of the halo's breath on a 360 phone** (6.1–6.9:1
  at 1440×900): the bloom of section 7 reaches the row under the halo. The line is 4.5.
  The stop control's icon: 8.4–8.6:1 at every one of those moments.
- The gold point: a full orbit, 720 frames, read back from the canvas at 1440×900 and at
  360×720. Visible in 358 frames, hidden in 362. In no frame does a gold pixel touch a pixel
  of the ring; the nearest it comes is 0.15 ring radii. With the ring turned by the scroll
  (10°, 20°, 30°, 40°; 180 frames each, both sizes): no frame touches, nearest 0.16–0.17.
- The ring's place: at 12 widths and languages, every 120px of scroll down the whole page,
  its centre and diameter are the halo's (0.0px off); the page is no wider than the screen;
  the canvas layer takes no pointer events.
- Largest contentful paint is the same element as in v0.2 (the lead on phones, the `h1` on
  desktop) and layout shift is the same (0.0000 and 0.0001), with the processor slowed four
  times. These compare v0.3 with v0.2 on one machine; they are not a phone's numbers.
- Reduced motion, at 360×720 and 1440×900: nothing in the page hidden or half transparent,
  no animation frame requested in 1.5s, no stop control, the note in place, 680 and 710.
- Stop control, by mouse and by keyboard, at 360×720 and 1440×900: the picture changes
  while playing, holds when stopped, changes again when continued; 44×44, nothing over it.
  Without the ring it stops and restarts the halo's breath. Pressed before the ring has
  arrived: the ring stays unseen and the halo holds; pressed again, the ring arrives.
  With the ring drawn, the halo is at opacity 0 and none of its animations is running.
- Short phone, 360×720 with the language suggestion (English: no halo): no ring. The
  suggestion closed: halo 130px, ring 130px, arrived. (Before 5 December the ring did not
  come back here; `ring.js` now also watches the halo's own box.)
- The heading that lights up, four languages, at both sizes: split into 8, 9, 12 and 8
  parts (en, th, vi, id); none lit before it enters, all lit once read; its text, read
  back, is the copy letter for letter.
- axe, WCAG 2.0–2.2 A and AA: no violations in 16 runs (four languages; phone, phone with
  the suggestion, desktop, desktop scrolled).
- `ring.js`: 9.3KB minified, 4.6KB gzipped, including the few lines that only the measuring
  scripts use (8.6KB and 4.3KB before the step-down of 5 December; 9.8KB and 4.9KB with the
  flight). One file, loaded after the page.
- **Software renderers and slow first frames (5 December).** Why: engineering's build of
  this section (#37 at 13bd703) failed Lighthouse in CI on all four pages: performance 0.7
  against a line of 0.9, total blocking time 4.3–7.2s against 0.2s. The CI machine most
  likely draws WebGL on its processor; that was not confirmed on the machine itself.
  Measured on that build's preview, its script replaced by the same script with the changes
  of 15.5 applied; Chrome, 412×823 at 1.75, processor slowed four times, 9s a run, 3 runs,
  English and Thai:
  - Chrome without a graphics card (it falls back to software by itself): the browser
    refuses the context. 0 frames drawn (as built: 535–538), blocking time 0ms at the
    median (as built: 51 and 22ms on this machine, which is far faster than CI's). Halo,
    breath and stop control as on `main`; the heading not split, fully lit.
  - Software renderer chosen by a launch flag (the browser does not refuse): caught by the
    renderer's name, 0 frames (as built: 388–525 frames, 0.9–3.3s blocked). One long task
    of 2.3–2.8s is still there. It is the browser starting its graphics process: the same
    call takes 4–9ms three seconds after `load`, and `main`, with no ring, took 2.5–2.7s to
    its first paint in this mode in two runs of three. No visitor's browser is started this way.
  - A real graphics card: the ring at full resolution, 537–539 frames (as built: 538–540); the second
    button's bottom at 360×720 is 680 in the four languages, as built.
  - Every frame slowed by 70ms at any resolution: the ring is taken away after 7 frames,
    149ms blocked (as built: 130 frames in the 9s, 2.6s blocked, the ring still drawn);
    the halo breathes, the control shows, the heading is fully lit. Slowed only at full
    resolution: it stays at 50%.
  - Reduced motion: the ring as a still frame, no stop control, the heading fully lit.
  The reference in this folder, measured again in full after the change (sections A to K
  of the measuring script): the table and every count above came out the same. One reading
  moved inside its range: the note's contrast at 360×720 without the ring, 7.09:1 (7.18 in
  the morning).
- No console message and no page error in any of the pages opened for the above.
- `check.mjs` for this page and for the product page pass. The product page's check listed
  `.hero__visual` as meant to differ (the anchor for the corner control); it is the same
  rule again and the entry is gone.

### 15.7 For engineering

`ring.js` is a reference, as `home.html` is: it shows the result and holds the numbers.

1. Markup: the first screen's visual becomes `figure` › stage (the halo) + `button` +
   `figcaption`, as in `home.html`. `data-ring` marks the halo, the ring's one place.
   `data-scrub` marks the heading of 2.3. One `aria-hidden` `.sky` element first in `body`.
2. Styles: the rules between "On this page the visual is a figure" and "the ring (v0.3)" in
   `home.html`, and the lines under "the ring (v0.3)". The order note in 15.2 matters. The
   halo steps back as one piece (`opacity` on `.halo`, not on its layers: the bloom's own
   animation would win over an opacity set on it).
3. Copy: nothing new. `a11y.pauseMotion` and `common.illustrationNote` are on `main`.
4. Loading: its own file, on the home page only, `defer`red or injected after `load`; never
   inline in `<head>`, never before the first paint. It must start after the page's copy is
   in place, because it splits one heading into words (by `Intl.Segmenter` in the page's
   language; Thai has no spaces).
5. Phones: a lighter shader is engineering's call (fewer march steps, no second bounce).
   Keep the pose, the timing and rule 15.3-2. The step-down of 15.5 needs to be seen
   working on a real mid-range Android phone before this ships.
6. The canvas sits in a layer the size of the page with `overflow: clip`, or its glow
   widens the page on a narrow screen. It never takes pointer events.
7. `window.__ringManual`, `__ringDraw` and `documentElement.__ring` exist for recording and
   measuring; keep them behind a debug switch or drop them.
8. The breath of section 7 is not in `src/` yet (5 December). It can be built first and by
   itself, with its control in the corner as section 7 says. When the ring is built, the
   control moves into the row under the halo and `ring.js` follows its `aria-pressed`
   (15.4); do not add a second control or a second pause state.
9. Nothing of WebGL when the script is first run: the context, the shader and the split of
   the heading belong to the start (after `load`, at idle), in that order, and the heading
   is split only once the context is certain. The software-renderer test and the two
   stages of 15.5 are part of the ring, not an option: with the ring drawn, the
   Lighthouse run in CI fails (15.6).

### 15.8 Not done, and assumed

- Not seen on a real phone or in Safari. Frame rate on a mid-range Android phone is not
  known. Stage 1 of the step-down has been seen to trigger only with the drawing slowed on
  purpose; stage 2 has never been seen to trigger.
- Stage 1's figures (50ms, 3 frames of the first 15) are assumptions. Too strict and a good
  phone that stutters once after loading shows the ring at half resolution, or the halo
  instead; too loose and a slow phone runs the ring badly for longer. They are checked with
  the reading from a real phone (`data-ring-quality`), and are three numbers in `ring.js`.
- The list of software renderers' names in `ring.js` is what Chrome, Firefox and Mesa call
  theirs today. Safari gives no renderer name; there only the browser's own refusal and
  the two stages apply.
- The 9.3KB / 4.6KB above is the reference. Engineering's file without the measuring hooks
  is 9.2KB / 4.6KB with the step-down (8.5KB / 4.3KB without). With the page's other
  motion scripts (about 1.1KB) that is a little over 10KB minified; a phone variant of the
  shader would add to it.
- The turn (40°, linear on the scroll) was chosen by eye on one machine, in headless Chrome.
  It is an assumption until it is seen on a phone; one number in `ring.js` (`TURN`).
- The note's contrast over the halo at the top of its breath (4.9:1 on a 360 phone) is
  measured in headless Chrome only.
- The sky and the heading that lights up were not looked at by anyone but their author.
- On phones the ring is smaller than the halo was (15.6). Giving the note its own place
  beside the ring on short phones was considered and not drawn.

## 16. Block 2.2: three points, each with a drawing

The owner's note on the demo (2 December) was that the page says too little about what the ring
does. Block 2.2 was one drawing beside one long paragraph. It is now three short points, each
with its own drawing, under the same kicker and heading. The product page carries all six
(its section 12); the home page shows the first, second and fourth.

**The six points are assumptions.** They were written from the copy already on the site and
the health wording rules, not from the VoW app's development files, which have not arrived.
Each one is to be checked against those files before it goes to production.

### 16.1 What is on the page

| Point | Title and text | Drawing | Alt text |
|---|---|---|---|
| 1 Sleep | `points.sleep.title`, `.body` | A glowing ring above a band of five segments, a night passing | `points.sleep.alt` |
| 2 Quiet | `points.quiet.title`, `.body` | Left half: a phone lit by notifications. Right half, in the page colour: a ring in the dark | `points.quiet.alt` |
| 4 Words | `points.words.title`, `.body` | A phone with one note: `points.words.sampleLabel` and `points.words.sample`, and two grey bars | `points.words.alt` |

`home.what.kicker`, `home.what.title` and `home.what.link` stay where they were.
`home.what.body` is no longer on the page; it stays in the copy files until the pull request
that changes `src/`, because the built page still reads it. `check.mjs` lists it as not shown.

The caption `common.illustrationNote` sits once under the three drawings, above the link.
The third drawing shows an app screen. The product page's rule was "no picture of the app",
so that nobody reads a drawn screen as a finished feature. This drawing is one sentence and
two grey bars, with the caption under it; whether that is enough is for the compliance review.

### 16.2 Layout

| Width | Points | One point |
|---|---|---|
| Below 48rem | One column, `--space-5` between points | Drawing, then `--space-3`, then title and text `--space-2` apart |
| 48rem to 64rem | One column | Drawing and text side by side, half each, `--space-4` between, centred on one line |
| From 64rem | Three columns, `--space-4` between | Drawing above text, as on a phone |

Half each at 48rem keeps every drawing at least as wide as on a 360 phone: the words inside
the third drawing scale with it (16.3), and at five columns of twelve they fell to 8.9px.

Titles are `h3` in the page's `.subtitle` style, text is `.body`. The list is a `ul`.

### 16.3 The drawings

- One frame for all: 16:10, `--radius-lg`, `--color-surface`, a 1px `--color-hairline` edge
  drawn on top (the second drawing fills its right half with `--color-bg`, which would
  otherwise cover the edge).
- SVG with a `0 0 320 200` view box. Strokes and fills are classes that read tokens
  (`--color-accent`, `--color-text-muted`, `--color-border`, `--color-surface-raised`,
  `--color-bg`, `--color-divider`, `--color-glow`). No raw colour, no bitmap, no supplier art.
  None of the three uses the gold.
- The words in the third drawing are HTML, not SVG text, so they wrap and translate. They are
  laid over the drawing in its own unit, `--u`, one 320th of the drawing's width (a container
  query unit): label `10 × --u`, sentence `13 × --u`. The numbers in `calc()` are positions
  in the 320 × 200 drawing, not lengths on the page.
- Thai gets line height 1.6 on those two lines.

### 16.4 Motion

Each point is one `.reveal` item, like the other blocks (section 7): once, opacity and
`translateY`, and visible without script and with reduced motion.

Each drawing also draws itself once, when its point gets `.is-in`. Three movements, CSS only:

| Class | What moves | Property | Duration | Easing |
|---|---|---|---|---|
| `.a-fade` | A part appears | opacity, 0 to its own value | `--duration-slow` | `--ease-emphasized` |
| `.a-grow` | A bar grows from its left end | `transform: scaleX`, 0 to 1 | `--duration-slow` | `--ease-emphasized` |
| `.a-draw` | A line is drawn from its start | `stroke-dashoffset` on a path with `pathLength="1"` | `--duration-media` | `--ease-emphasized` |

`.d1` to `.d5` delay a part by one to five times `--duration-base`, so the parts of one
drawing arrive in the order its sentence is read. The last part ends 1,480ms after the point
comes into view.

| Drawing | Order |
|---|---|
| Sleep | The night fills in from left to right, five parts; the ring's glow comes up with the second. The ring itself is there from the start |
| Quiet | The four notifications arrive on the phone one by one. The ring on the right does not move: that is the point |
| Words | The note, then its two bars, then the second card |

Rules that keep it safe:

- Every animation is `backwards` only and has no `to` state of its own (the drawn line's
  `to` only keeps the dash pattern until the end), so each drawing ends exactly as it is
  drawn in the markup. Nothing is hidden by a rule: without the script, or with reduced
  motion, the drawing is simply there.
- Nothing loops and nothing lasts five seconds, so there is no control to pause it.
- Only opacity, transform and `stroke-dashoffset` move. No size or position changes.

### 16.5 Measured

Headless Chrome, fonts as served, four languages, 360×720, 768×1024 and 1440×900: 12 states.

| | 360 | 768 | 1440 |
|---|---|---|---|
| Drawing width | 328px | 341px | 368px |
| Label in the third drawing | 10.3px | 10.7px | 11.5px |
| Sentence in the third drawing | 13.3px, 2 lines in every language | 13.9px, 2 lines | 14.9px, 2 lines |
| Room left under the sentence (least, Thai) | 50.7px | 52.7px | 56.8px |
| Titles | 1 or 2 lines | 1 or 2 lines | 1 or 2 lines |
| Horizontal overflow | 0 | 0 | 0 |

The first screen does not change: the bottom of its second button is where it was before the
block was replaced, in all 12 states (680 at 360×720 in every language). axe: 0 violations in
8 runs (four languages, 360 and 1440). The three drawings' accessible names were read back in
each language and are the ones in the copy files (12 of 12).

### 16.6 For engineering

1. Block 2.2 in `src/` takes the markup and the rules between the comments `points` and
   `2.3 why` in `home.html`. The same rules serve the product page; keep them in one place.
2. Alt texts come from `points.<name>.alt`; the reference sets them with `data-i18n-attr`.
3. `home.what.body` can leave the four copy files in the same pull request.
4. Two SVG gradients have an `id` (`g2`, and `g3` on the product page). If a page ever shows a
   drawing twice, the ids must stay unique.

### 16.7 Not done

- The points are not checked against the VoW app's development files (0 of 6 have a source).
- Thai, Vietnamese and Indonesian, including the six alt texts, were not read by native
  speakers.
- The drawings' motion was measured in Chrome only, and looked at in one frame per drawing.
  Nobody has watched it at phone frame rates.
- Not seen in Safari or on a real phone. Not measured at 320. axe was not run at 768.
- Two rules of the old block 2.2 (`.what`) are still in `home.html`, unused.

## 17. Blocks 2.2 and 2.3: one point, then "Why Vowring" in three cards (P0-28, P0-29)

**Supersedes section 16.** Copy and structure follow `工单/卖点包装/合规初审与首发卖点_v1_20261205.md` (3 main + 3 supporting points).
**The words are assumptions** until the VoW app's development file is checked against them (0 of 6 have a source).

### 17.1 What is on the page

| Block | Content | Keys |
|---|---|---|
| 2.2 The ring | Kicker and heading as before; one point with a drawing: a sun, a ring and a moon on one arc (point 4, worn like jewellery); the illustration note; the link | `home.what.kicker`, `.title`, `.link`; `points.quiet.title`, `.body`, `.alt`; `common.illustrationNote` |
| 2.3 Why Vowring | Kicker, heading (the calm line), one sentence; three cards: points 1, 2, 3, each a line icon, a title, a sentence; the link | `home.why.kicker`, `.title`, `.body`, `.link`; `points.sleep.*`, `points.rhythm.*`, `points.words.*` (`.title`, `.body`) |

The three cards have no drawing and so no alt text: the icon is `aria-hidden`, the title and sentence carry the meaning.
`points.sleep.alt`, `points.rhythm.alt`, `points.words.alt` are gone from `en.json` (the product page has its own, `product.ask.alt1/2`).

### 17.2 Layout

| Width | 2.2 | 2.3 cards |
|---|---|---|
| Below 48rem | Drawing, then text | One column, `--space-3` apart; icon above title |
| 48rem | Drawing and text side by side, half each | One column; icon beside title and sentence |
| 64rem and up | Same, half each | Three across, `--space-4` apart; icon above title |

Card: `--space-4` padding, `--radius-lg`, `--color-surface-raised`, a hairline; no shadow (the panel keeps the page's one raised surface),
and not the closing cards' `.card` rules, which have the pointer light.
Icon: `.glyph`, `--space-5` square, 24-unit viewBox, 1.5px stroke on screen at any size (`vector-effect: non-scaling-stroke`),
`--color-accent`. The same `.glyph` rule is on the product page's timeline. No gold anywhere in these blocks.

### 17.3 Measured (reference, Chrome, live fonts)

Four languages × 360×720, 768×1024, 1440×900 = 12 cells for the home page (and 12 for the product page, its section 13):
horizontal overflow 0; console errors 0; cards in one row from 1024; card titles at most 2 lines; first-screen second button bottom 680 at 360×720 in all four
languages (unchanged, the first screen was not touched); stroke 1.5px. axe, 3 sizes × 4 languages × 2 pages: 0 violations.
Reduced motion: no animation, everything drawn. Evidence: `工单/P0-28P0-29/证据_1205_design/`.

### 17.4 For engineering

1. 2.2 and 2.3 in `src/` take the markup and rules between the comments in `home.html` (`2.2 the ring`, `2.3 Why Vowring`) and the CSS from `.glyph` to `.why-card`.
2. `home.why.*` and `points.*` are the keys `src/` already reads or will read; `home.what.body` is no longer shown.
3. Do not reuse `.card`: it is the closing cards' class.

### 17.5 Not done

Words not checked against the app file; the three cards have no entrance motion beyond the page's `.reveal`; no Thai/Vietnamese/Indonesian native review;
not seen in Safari or on a real phone; not measured at 320.

## 18. Larger type: tokens 0.4 and the three rules that go with it (P0-32)

### 18.1 What changed, and why

Measured on 6 December against five other ring makers' home pages, our section headings were
the smallest: 36px on desktop and 25px on phones, where the five sit at 48–100px and 28–56px.
From `h1` to `h2` we dropped by half (76 to 36).

| Token | Before | Since tokens 0.4 | At 360 | At 768 | At 1280 | At 1440 and up |
|---|---|---|---|---|---|---|
| `--font-size-title` | 24 → 36 | 32 → 56 | 32 | 41 | 52 | 56 |
| `--font-size-lead` | 16 → 19 | 16 → 22 | 16 | 18 | 21 | 22 |
| `--font-size-body` | 16 | 16 → 18 | 16 | 16 | 18 | 18 |
| `--letter-spacing-title` | −0.015em | −0.02em (en, id), −0.015em (vi), 0 (th) | | | | |

`--font-size-display` and `--font-size-caption` are unchanged. A larger step was tried
(36 → 64, lead 18 on phones) and not taken: on a 360×720 phone it pushes the product page's
button off the first screen in Vietnamese and Indonesian (726 and 758), and at 1440 it sets
the 2.4 heading on five lines.

### 18.2 Three rules that change with the tokens

The tokens alone are not enough. Each of these was a fault with the tokens applied and
nothing else changed:

1. **The 2.4 panel from 64rem**: heading across the panel's columns 1–10, text and button
   under it in 6–12, the same shape as 2.3. In five columns (433px) the 56px heading ran to
   3 lines in English, 4 in Thai and Vietnamese and 5 in Indonesian; across ten it is 2 at
   most. This is also the product page's 3.5 panel.
2. **First screen from 48rem**: `--space-5` above the grid, not `--space-6`. On a window
   1280×720 the larger lead put the Thai product page's button at 731, 11px under the fold
   (it was 719); with one step less above it is at 707. No breakpoint on height was added
   (system.md, section 4). On taller windows the text is centred in the screen, so it only
   moves up by 12px.
3. **Form and legal pages** (`src/styles/global.css`, not in these references): `.page h1`
   takes `line-height: var(--line-height-heading)`. It had none and inherited the body's
   1.6, which at 56px is a 90px line; "Apply as a seed user" is two lines there.

### 18.3 Measured

On the live pages (main `b187fb1`) with the three tokens and the three rules laid over them,
Chrome, live fonts: home, product, seed, partners, privacy and cookies × four languages ×
eight windows (360×640, 360×720, 390×844, 768×1024, 1280×720, 1366×768, 1440×900,
1920×1080) = 192 cells. Then on `home.html` and `product.html` here with tokens 0.4 itself,
48 cells.

| | en | th | vi | id | Before |
|---|---|---|---|---|---|
| Bottom of the second button, home, 360×720 | 680 | 680 | 680 | 680 | the same |
| The same, 1280×720 | 620 | 597 | 644 | 637 | 626 / 603 / 634 / 642 |
| The same, 1440×900 | 710 | 687 | 735 | 727 | 714 / 691 / 722 / 730 |
| Bottom of the button, product, 360×720 | 680 | 680 | 682 | 714 | 680 / 680 / 683 / 715 |
| The same, 1280×720 | 620 | 707 | 690 | 678 | 626 / 719 / 695 / 683 |
| The same, 1440×900 | 727 | 794 | 798 | 787 | 714 / 797 / 783 / 771 |

- Horizontal overflow: 0 of 192. Script errors: 0.
- Headings wider than their box, or cut by a clipping parent: 0 of 1,376 (`h1`, `h2`, `h3`).
- Lines in a section heading: 2 at most from 1280 (4 before, on the 2.4 panel in
  Indonesian); on phones 5 at most, the same Indonesian heading in the panel's 280px (4
  before), Vietnamese 4 (3 before).
- The product page's button is under the fold at 360×640 in Thai, Vietnamese and Indonesian
  (654, 682, 714), as it is today (655, 683, 715); that page scrolls there by design
  (product README, section 11).
- Body text at 1440, paragraphs of three lines or more: median 66 characters a line in
  English, 66 Thai, 62 Vietnamese, 64 Indonesian (69, 71, 79, 72 before; the target is
  60–75).
- Type sizes on one first screen: 4 at most, as before.
- Page length at 1440×900: home 4.1 → 4.5 screens in English, product 6.6 → 6.9; at 360×720
  home 5.8 → 5.9, product 8.2 → 8.4.

Evidence: `工单/P0-32/证据_1206_design/` (`对比_now_A_A3_B.md`; A3 is what this section
describes), side-by-side pictures in `产出/design/字号阶梯_v0.1/对比图/`.

### 18.4 For engineering

`src/layouts/BaseLayout.astro` imports `design/tokens.css`, so the pull request that changes
the tokens changes the site. The three rules go in with it, in the same pull request:

1. `src/styles/home.css`, in `@media (min-width:64rem)`: `.panel .statement__head{grid-column:1/span 10}` and `.panel .block{grid-column:6/span 7}`.
2. `src/styles/home.css`, in `@media (min-width:48rem)`: `.hero__grid{…;padding-block:var(--space-5) var(--space-7)}`.
3. `src/styles/global.css`: add `line-height:var(--line-height-heading)` to `.page h1`.

### 18.5 Not done

Largest Contentful Paint and layout shift were not measured (the pictures were made by
laying styles over the live page; the pull request's Lighthouse run is the measurement);
axe not run; not seen in Safari or on a real phone; text zoom at 200% not looked at, only
the arithmetic (each size's largest value is at most 1.75 times its smallest); no native
reader has seen the longer Thai, Vietnamese and Indonesian headings; the sizes were chosen
from one page of each of five sites.

### 18.6 Together with the ring in `src/` (PR #37)

PR #37 changes the same first screen. The two branches merge without a conflict (#40 at
`cdd7249`, #37 at `6b1684b`) and the merged site builds. The walk of section 15 was run on
that build and, for comparison, on #37's own preview: 259 checks each, home page, four
languages.

- The bottom of the second button is what tokens 0.4 give without the ring (#40's own
  preview), in all 48 cells of the table in 15.6.
- The halo's diameter differs from the table of 5 December in 30 of the 40 phone cells: by
  1–2px in 27, by one line of text (26–27px) in 3. 15.6 says why and has the new table. The
  same 8 cells have no halo. From 768 wide the halo is the size it was.
- Everything else came out as on #37 alone: the ring's centre within 0.1px of the halo's
  at 12 sizes and languages and every 120px down the page; the stop control by mouse, Enter
  and Space; the heading split into 8, 9, 12 and 8 parts and fully lit once read; reduced
  motion; scripts off; the short phone with the suggestion closed; a device with two cores,
  slow frames and no graphics card. The note's contrast is 4.90:1 at its lowest (4.91 on
  #37 alone; the line is 4.5). No console message, no page error.
- Not done: the product page and the other pages (the ring is on the home page only); axe,
  Lighthouse, Safari and a real phone on the merged build; the reference in this folder was
  not measured again.

Evidence: `工单/P0-32/证据_1206_design/合量_37加40/`.

