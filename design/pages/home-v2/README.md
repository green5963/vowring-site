# Home v2 · first sample (P0-33, design, 6 Dec 2026)

`sample.html` is a single-file reference for the new home page (en only). It is **not** part of the built site and not served by the build.
The plan, the seven-point table, the day-to-night palette and the assumptions are in the work order: `工单/P0-33/方案_design_20261206.md` (team workspace).

| Query | Does |
|---|---|
| `?still=1` | freezes animation (for screenshots) |
| `?clock=21.5` | pins the time of day (use to measure contrast at one sky) |
| `?reduce=1` | same as "reduce motion": stepped palette, no sweep, still ring, end states |
| `?nogl=1` | no WebGL: CSS halo instead of the ring |
| `?softgl=1` | allow a software renderer (headless screenshots) |
| `?lite=1` / `?full=1` | force the light / full ring tier |
| `?lang=th` | Thai hero (only the hero is translated) |
| `?glaze=a` / `?glaze=b` | ⑧ v3 glazed type, for choosing a glaze. `a`: white porcelain at night, cobalt glaze by day. `b`: celadon, deep by day and pale at night. Without it the page is as before |
| `?glaze=c` / `?glaze=d` | ⑧ v4 black and white ceramic. `c`: black glaze by day, white at night (v5: own filters `#gz-mc` / `#gz-lc`, no dark ring, soft edge that takes the section colour). `d`: the reverse, with a thin outline |

**Glazed type (⑧ v3).** Headings and scene numbers become a relief letter through one static SVG filter (`#gz-m` on phones, `#gz-l` from 48rem): rounded shape, round-ridge shading, a thin bright highlight, a lit rim, two shadows. The glaze colour is the text's own gradient (`--g1..3` per `.day` / `.night`), so the filter is the same for every glaze. Each heading is two copies of its text: `.gzb` (filtered, on its own layer, never repainted while scrolling) and `.gzl` (unfiltered, `aria-hidden`, carries the moving sun/moon tint). Lead lines take the same pigment flat (`--gl`), no relief, so small text keeps 4.5:1. The grain layer moves under the content in this mode; on top of the letters it pits the glaze.
Measured (pixels, 360 and 1440, both glazes): lead lines 4.98:1 or better against the worst background behind them; heading body median 4.8–8.3:1; the highlight, rim and shaded edge (2.5–19% of the letter area) fall under 3:1 by design.
In the WebKit engine the relief is softer than in Chrome. Drawing `.gzb` at 1.75× with `#gz-l` and scaling it back (`transform:scale(.5714)`) sharpens it and keeps the line breaks; not applied here.

The colour spec is the `PALETTE` table in the script. Every number in the four scenes is an illustration.
Not checked yet: a real iPhone (the glazed type above all), Lighthouse, th/vi/id read by a native speaker.
