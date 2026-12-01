# Vowring design system · v0.1

Direction A, "Moonlit Night": the night is on your side. Deep indigo instead of black, soft
moonlight blue for anything you can act on, and one small point of gold.
Everything here is a CSS variable in `tokens.css`; `specimen.html` shows it rendered.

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
| `--color-divider` | Hairlines between sections, card edges | Control outlines (too faint) |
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

## 2. Type

Inter for Latin scripts (English, Vietnamese, Indonesian) and IBM Plex Sans Thai for Thai,
both SIL Open Font License, self-hosted. Three weights only: 400, 500, 600.

| Variable | Size (phone → desktop) | Weight | Used for |
|---|---|---|---|
| `--font-size-display` | 40 → 76 px | 500 | The one `h1` on a page |
| `--font-size-title` | 24 → 36 px | 500 | Section headings (`h2`) |
| `--font-size-lead` | 16 → 19 px | 400, or 600 as a card heading (`h3`) | Lead paragraphs, card headings |
| `--font-size-body` | 16 px | 400 | Body text, buttons (600) |
| `--font-size-caption` | 14 px | 400, or 500 for labels | Captions, form labels, footer |

- Body text never runs wider than `--measure`.
- `--line-height-heading`, `--line-height-body` and the three `--letter-spacing-*` variables
  change by language (`:lang(th)`, `:lang(vi)`), so always use the variables.
- `--font-size-sm/md/lg/xl` are the scaffold's old names, kept as aliases. New code uses the
  names above.

## 3. Space, shape, motion

- **Space** is an 8-point grid with a 4-point half step: `--space-1` to `--space-8` =
  4, 8, 16, 24, 40, 64, 96, 128 px. Inside components use 1–4; between sections use 6–8.
- **Radius**: `--radius-md` for fields, `--radius-lg` for cards and banners, `--radius-pill`
  for buttons. `--radius-sm` for small marks.
- **Elevation**: `--shadow-raised` for the raised card and banners. `--glow-halo` and
  `--glow-highlight` belong to the halo and the gold point only.
- **Motion**: `--duration-fast` for hover and press, `--duration-base` for things appearing,
  `--duration-slow` for the halo. One easing, `--ease-standard`. Nothing may depend on motion:
  `prefers-reduced-motion` turns it off.

## 4. Components and their states

`specimen.html` holds the reference CSS for each (`.ds-*` rules, variables only).

| Component | Default | Hover | Pressed | Focus | Disabled | Error |
|---|---|---|---|---|---|---|
| Primary button | accent fill, on-accent text, pill, `--button-height` | accent-hover fill | accent-active fill | focus ring | no fill, disabled outline and text | — |
| Secondary button | accent outline and text, no fill | accent-hover text | accent-active text | focus ring | disabled outline and text | — |
| Text link | accent, underlined | accent-hover, thicker underline | — | focus ring | — | — |
| Text field | surface fill, border outline, label above | muted outline | — | focus ring | divider outline, disabled text | error outline plus a message with an icon |
| Checkbox | accent when checked; the whole row is the target | — | — | focus ring | — | message below |
| Card | surface fill, divider edge, `--radius-lg` | — | — | — | — | — |
| Raised card | surface-raised fill, `--shadow-raised`; at most one per section | — | — | — | — | — |
| Navigation link | muted text | text colour | — | focus ring | — | — |
| Navigation link, current page | text colour, accent underline, `aria-current="page"` | | | | | |
| Language switcher | muted text; current language has a border outline | text colour | — | focus ring | — | — |
| Banner | surface-raised fill, `--shadow-raised`, message then actions | — | — | — | — | — |
| Eyebrow | caption size, weight 500, gold point before it | — | — | — | — | — |
| Footer | caption size, muted, divider above | links take text colour | — | focus ring | — | — |

Rules that hold everywhere:

- One primary button per view; a second action is a secondary button.
- The gold point appears once per screen. The focus ring is the only other gold thing, and
  only while something has keyboard focus.
- The focus ring is `--focus-width` wide and sits `--focus-offset` away from the element, so
  it is always seen against the page background.

## 5. Accessibility (WCAG 2.2 AA)

- Contrast: enforced by the build script (section 1).
- Focus: always visible; never remove the outline. Sticky headers and banners must not cover
  the focused element (2.4.11).
- Target size: every link and control is at least `--tap-target` (44 px) tall; 2.5.8 asks
  for 24 px.
- Colour is never the only signal: errors carry an icon and words, the current page has an
  underline, the current language has an outline.
- Every form field has a visible label; help and error text sit directly under the field.

## 6. Languages

- Translations may run 35% longer than English. Buttons wrap to a second line instead of
  truncating; nothing has a fixed width; navigation wraps before it overflows.
- Thai needs the taller line heights in the variables. Do not set a fixed `line-height` or
  clip overflow on text.
- `:lang()` changes the variables, but an inherited `font-family` does not re-resolve. A page
  is fine because `lang` sits on `<html>`. Any element with its own `lang` attribute (a
  language name in the switcher, the language suggestion banner) needs
  `[lang] { font-family: var(--font-sans); line-height: var(--line-height-body); }`.

## 7. Open items

| Item | Who | Note |
|---|---|---|
| Self-host Inter (variable) and IBM Plex Sans Thai (400/500/600) as WOFF2, subset per language, `font-display: swap` | eng | Until then the stack falls back to system fonts; nothing breaks |
| Add the `[lang]` rule from section 6 to the global stylesheet | eng | The header language names currently inherit the page font |
| Use `--color-divider` for the header, footer and language suggestion hairlines | eng | They use `--color-border`, which is meant for controls |
| Run `build-tokens.mjs --check` in `npm run verify` and in CI | eng | Until then a stale `tokens.css` or a failed contrast pair does not fail the build |
| Replace the fixed 3px / 2px / 1px in the global stylesheet with `--focus-width`, `--focus-offset`, `--border-width`, and the old font size names with the new ones | eng | The four aliases can be removed once nothing uses them |
| Decide whether Latin text on Thai pages uses Inter or the Latin glyphs of IBM Plex Sans Thai | design | Needs the self-hosted fonts first; "Tiếng Việt" must not mix two typefaces |
| Logo and product renders | owner | The ring mark in the specimen is a placeholder drawn in CSS |
| Thai type reviewed by a native reader | design | Not yet done |

## 8. Changing the system

Edit `tokens.json`, run `node design/build-tokens.mjs`, check `specimen.html` in both themes,
and update this page if a rule changed. Never put a raw colour, size or font name in a
component: add or reuse a token.
