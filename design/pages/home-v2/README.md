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

The colour spec is the `PALETTE` table in the script. Every number in the four scenes is an illustration.
Not checked yet: a real iPhone, Lighthouse, th/vi/id.
