# Home page · visual specification v0.1

Design system v0.3 (direction A, Moonlit Night). Copy: `content/i18n`, master v0.5.
`home.html` in this folder is the visual reference; this page says what to build and why.
`check.mjs` checks the reference against the tokens and the copy.

```sh
node design/pages/home/check.mjs      # tokens only, copy keys complete in 4 languages
python3 -m http.server                # from the repository root, then open
                                      # /design/pages/home/home.html?lang=th  (en, th, vi, id)
```

## 1. What the page is for

One thing to remember: **Vowring is a smart ring built around sleep that leaves you calmer,
it is still in development, and you can apply to be a seed user.**

Six blocks, in this order. Each has one job, and the page has one `h1`.

| # | Block | Its one job | Copy keys | Goes to |
|---|---|---|---|---|
| 2.1 | First screen | Say the brand promise; offer the two actions | `home.hero.*`, `cta.seed`, `cta.partners` | `/seed`, `/partners` |
| 2.2 | The ring | Say what it is | `home.what.*`, `common.illustrationNote` | `/product` |
| 2.3 | Why we're making it | Say why it is different | `home.why.*` | `/science` (until that page exists: `/product`) |
| 2.4 | Where we are | Be honest about the stage; invite seed users | `home.stage.*`, `cta.seed` | `/seed` |
| 2.5 | Closing | Offer the two actions again, each with a reason | `home.closing.*`, `cta.seed`, `cta.partners` | `/seed`, `/partners` |
| 2.6 | Wellness note | The site-wide health sentence | `common.wellnessNote` | — |

No new copy keys. The page uses 37 existing keys, all present in en, th, vi and id.

## 2. Layout

- **Container**: `--content-width` plus `--gutter` on each side. Every block's left edge is
  the container's left edge: 16px at 360, 144px at 1440, measured, with 0px difference
  between blocks.
- **Grid**: 4 columns with `--space-3` gaps below 48rem; 12 columns with `--space-4` gaps
  from 48rem. Phone first: every block is one column, in source order.
- **Between blocks**: `--space-6` above and below each section on phones (128px between two
  blocks), `--space-7` from 48rem (192px). No divider lines between blocks; the only line
  is `--color-divider` above the footer.
- **Breakpoints**: 48rem and 64rem (header, two-column panel). No others.

| Block | Phone (below 48rem) | From 48rem |
|---|---|---|
| 2.1 First screen | Halo (224px) centred above the text; two buttons full width, stacked, `--space-3` apart | Text in columns 1–7, halo (up to 384px) in columns 8–12, both centred on one line; buttons side by side. Section is `min(100svh, 7 × --space-8)` tall |
| 2.2 The ring | Framed visual, then text | Frame in columns 1–5, text in columns 7–12 (one empty column between) |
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

- A band (`--space-3` wide from 48rem, 12px on phones) coloured by a conic gradient that is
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
  animates `box-shadow`: 720 paints). At the top of the breath the lowest text contrast in
  the first screen is 6.04:1 (the kicker on phones; 6.40:1 at rest).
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
| 2.2 framed visual | CSS drawing, `role="img"`; caption `common.illustrationNote` | `home.hero.visualAlt` (same drawing, cropped) |
| Icons | Inline SVG, `aria-hidden="true"` | none; the text beside them names the control |

The page has no bitmap. When our own renders arrive: AVIF with a WebP fallback at 1x and
2x, first-screen image not lazy loaded and at most 200 KB, lit from the upper left with a
real contact shadow.

## 9. Measured

Rendered with the real fonts and the real translations (not lengthened English), at
360×800, 768×1024 and 1440×900.

| | en | th | vi | id | Must be |
|---|---|---|---|---|---|
| Bottom of the second button, 360×800 | 754 | 709 | 762 | 780 | ≤ 800 |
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
   measurements in section 9 will differ slightly. Re-measure the 360×800 first screen in
   Indonesian (the tightest, 20px to spare) once they are in.
6. The breath (section 7): two extra declarations on the aura, one extra element (the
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
