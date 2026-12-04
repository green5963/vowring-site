# Home page · visual specification v0.2

Design system v0.3 (direction A, Moonlit Night). Copy: `content/i18n`, master v0.5.
`home.html` in this folder is the visual reference; this page says what to build and why.
`check.mjs` checks the reference against the tokens and the copy.
v0.2 adds section 14: the first screen on short phones, and the language suggestion row.
Section 16 replaces block 2.2 with three points, each with a drawing. (Section 15 is the drawn
ring, in pull request #24; 16 does not depend on it.)
Section 17 (P0-28/P0-29) supersedes 16: block 2.2 keeps one point, and block 2.3 becomes "Why Vowring", three cards.

```sh
node design/pages/home/check.mjs      # tokens only, copy keys complete in 4 languages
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
| 2.4 Where we are | One raised panel; kicker with the gold point, heading, text, secondary button full width | Panel across all 12 columns, `--space-5` padding. From 64rem: heading in the panel's columns 1–5, text and button in 7–12, top-aligned |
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

Four sizes on the first screen (14, 16, 19, 76 at 1440). All tracking and line heights come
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
- **Header button**: from 48rem the header has a compact secondary "Apply as a seed user"
  button, but only once the first screen's two buttons have scrolled out of view; while
  they are visible the header has none. Its place is kept in the row's free space, to the
  left of the languages, so nothing moves when it fades in. It is `visibility: hidden`
  until then, so it is not in the tab order. Phones never show it.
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
| 6 | Scale | 76 / 16 = 4.75 at 1440; weights 400, 500, 600; `h1` at 500 |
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

Real fonts and real translations. The suggestion is offered in Indonesian (the longest), or in
Vietnamese and English on the Indonesian page. Bottom of the second button / halo diameter;
"none" = halo not drawn.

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
| 375×553 (iPhone SE, Safari) | 513 / none | 513 / none | 513 / none | 513 / none |
| 375×553, suggestion | 567 ✗ | 521 | 575 ✗ | 567 ✗ |
| 320×568 | 528 / none | 528 / none | 528 / none | 570 ✗ |
| 320×568, suggestion | 565 / none | 548 / none | 579 ✗ | 638 ✗ |
| 1440×900 | 714 | 691 | 722 | 730 |
| 1440×900, suggestion | 782 | 759 | 790 | 798 |

- ✗ = the second button's bottom is below the fold: by 14–22px on an iPhone SE while the
  suggestion shows (closing it brings the button back to 513); at 320 wide by 2px in
  Indonesian, and by 11px (Vietnamese) and 70px (Indonesian) while the suggestion shows.
  The `h1` and the lead are in view in every row; so is the first button, except in that
  last case (Indonesian, 320 wide, suggestion showing), where its last 2px are cut.
- Closing the suggestion at 360×720 returns every language to 680 with the larger halo.
- Horizontal overflow: none in 189 measurements (the 90 states of the other rows with the
  real fonts and again with system fonts, and the 9 at 360×670). Neither button is covered
  in any.
- With system fonts, which is what the site serves until the fonts are self-hosted, the bottom
  of the second button is the same to the pixel on every phone row. What differs: the English
  halo at 390 wide (135 instead of 109; 67 instead of none with the suggestion), and the
  768 and 1440 rows in Vietnamese and Indonesian, as in v0.1.
- Reduced motion and no scripts at 360×720: the same 680 (without scripts the suggestion never
  shows). Keyboard: the link, then the close button, then the wordmark; each has the focus
  ring and is not covered. axe with the suggestion showing: no violations in 8 runs.
- 1440×900 and 768×1024 without the suggestion: identical to v0.1.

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

