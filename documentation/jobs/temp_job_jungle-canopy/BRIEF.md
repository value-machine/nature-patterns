# Brief — Jungle canopy seen from above, as cheap as possible

Task: Jungle canopy seen from above, as cheap as possible · Lap: temp_job_jungle-canopy · Harness: v0.44.0

## Problem

The owner wants a dense forest canopy seen from straight above, made from maths in one full-screen pass, for browser games; four rounds of sketches ended in three accepted looks (`SKETCH.md`), but the sketch flickers in its leaf mode and its cost is unknown.

## Success check

The catalog holds one more GPU pattern, `crown-canopy`, whose mode switch reads Leaves / Clumps / Sub-clumps with Leaves as the pattern itself (default and thumbnail); each mode copies as standalone GLSL and three.js; and on 40 consecutive moving frames at 824 × 889 the leaf mode shows no pixel whose brightness jumps by more than 40/255 and back (the sketch shows several per frame).

## Owner test

app — pick the canopy thumbnail in the preview, watch the leaf mode move, switch the three modes, move the sliders, read the cost line, copy the maths.

## In scope

- New nested feature `src/features/nature-patterns/crown-canopy/` with the three modes, two sliders each, texts, README.
- The sketch restructured, not pasted: one crown lookup per pixel reused by surface, leaves and shadow; closed-form normals; edges faded over one pixel; noise hoisted out of loops.
- Flicker fix in the leaf mode, verified on moving frames in a real browser.
- Frame cost of all three modes measured as well as this session can, stated in the pattern text.
- Catalog line, toolbox map row marked live, tests, feature READMEs.

## Out of scope

- Will NOT do: dome crowns, tree sprites, painted noise texture, FFT — rejected by the owner.
- Will NOT do: sketch mode `M==3` (clumps with leafy rims) — not chosen.
- Will NOT do: wind sway, 3D crowns, level-of-detail, baking to a texture — excluded from this lap.
- Will NOT touch: the renderer, the uniform set (`uRes`, `SPAN`, `T`, `A`, `B`), the mode switch, the export pipeline — the pattern fits them as they are.
- Will NOT touch: `src/config/app-tasks.json` (the orchestrator owns the backlog).

## Edges

| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| `nature-patterns/<pattern>/` | each pattern is a nested feature with `api/<name>Pattern.ts` exporting a `GpuPattern` or `CpuPattern` | new folder `crown-canopy/` | new — same shape as `wind-waves/` |
| pattern modes | `recursiveBranchingPattern.modes = [bush, tree]`; `listPatternModes` puts the group first | `modes` on the canopy pattern | ride — first GPU pattern with modes; `SELECTABLE_PATTERNS` and the renderer key programs by `pattern.id` |
| `services/patternCatalog.ts` | `NATURE_PATTERNS` list in grid order; `describePatternCost` writes the cost line from `gpuMs` | one import, one entry; cost line for an estimated figure | ride |
| `types/naturePattern.types.ts` | `GpuPattern.gpuMs` documented as measured on a Radeon RX 6600M | optional note for a cost that was not measured on that chip | ride — one optional field |
| `pattern-export/` | builds GLSL and three.js from `pattern.glsl`; its test runs over every selectable pattern | no code change; test's list of GLSL built-ins may need a name | ride |
| root `README.md` | one sentence lists the patterns | the list | ride — absorbed during build (docs) |
| `src/pages/HomePage.test.tsx` | asserts thirteen thumbnail buttons | the count | ride — absorbed during build (test only) |
| `toolbox-map/services/toolboxMethods.ts` | row "Dead leaves and texture bombing" has `live: false` | `live: true` | ride |

Overrun rule (skill-loop D51): a diff that touches a feature area **not** in this table stops the lap.

## Foundation signals

- `wind-waves` shows an estimated `gpuMs` (0.7) with the wording of a measured one → fixed in this lap only if the cost note lands as a shared field; otherwise Foundation task at ship.
- Absorbed: none.

## Size

S — one new nested feature riding the existing pattern, mode, renderer and export mechanisms, plus registry lines, one optional type field and tests. The backlog guessed M before the sketch existed; the sketch settled the design (D1).
Cut into laps: none in this lap; the outcome `jungle-from-above` keeps its other backlog tasks.

## Decisions

DECISIONS.md rows D0–D9.
Claim check: 8 confirmed · 0 refuted · 0 unverifiable (no hook or component assumes a pattern with modes is a CPU pattern)

## Plan

Acceptance test: `src/features/nature-patterns/services/patternCatalog.test.ts` › "should offer the canopy as leaves first, then the two clump modes, when its thumbnail is picked" and "should say the figure is an estimate when a pattern was not timed on the graphics chip"; `pattern-export/api/patternExport.test.ts` runs over the three modes unchanged. The moving-frame check is a browser script (not a repo test: Vitest has no WebGL): 40 frames 1/60 s apart at 824 × 889, count pixels whose brightness jumps by more than 40/255 and straight back.

Conflict & compliance: `architecture`, `app-code`, `file-placement` (nested feature with `api/`, README required, whitelist already allows `<pattern>/api/`), `code-style` § Naming (shared GLSL named for its role: `canopyGlsl`), `testing` (no TDD for shader looks; catalog and export tests alongside), `architecture` § Performance cost risk (measure, design the cheaper option first, record the trade-off). No new package, no protected file. Reuse: `spec-reuse-package` skipped — bespoke shader maths, no generic subsystem. Pattern & precedent: skipped — no new behavioural contract; the mode switch is the L-system lap's.

| Phase | Goal | Gate | Status |
|---|---|---|---|
| 1 | Proof: sketch restructured in a browser harness next to the sketch; looks match, flicker counted, cost timed | pictures side by side; flicker count; timing | Done |
| 2 | Pattern module: `crown-canopy/api/` (shared GLSL, leaf mode, two clump modes), catalog line, `costNote` field and cost line | `type-check`, catalog and export tests | Done |
| 3 | Texts, presets, READMEs, toolbox row | `validate:feature-docs:strict`, `validate:structure`, tests | Done |
| 4 | Real app in a browser: 1200 px light and 400 px dark, switch, sliders, copied GLSL and three.js compile | no console errors, no sideways scroll, shaders compile | Done |

### Notes during development

- Debt signal: `wind-waves` shows an estimated `gpuMs` (0.7) in the sentence used for measured figures. `costNote` now exists for that; not changed here (outside the brief's edges) → `Foundation:` task reported to the orchestrator.
- The software renderer runs both branches of every `if`, so early exits do not show in its timing; cuts were chosen that also remove real work (lookups, noise calls, `pow`, trigonometry).
- Sub-clumps still shows about 0.2 jumping pixels per frame (sketch 0.5): only the highest clump carries sub-clumps, so the bumps change along the crease where two clumps meet. Giving every overlapping clump its sub-clumps would cost two to four times the sub-cap work; not done.

### Decisions made

| # | Topic | Choice |
|---|---|---|
| 1 | Crown sizes | radius 0.5–0.85 cells, middle jitter 0.2–0.8 (sketch: 0.5–0.95, 0.1–0.9), so the 3 × 3 lookup is exact for surface, leaves and shadow; the sketch cut crowns at cell borders now and then |
| 2 | Dome profile for leaf heights and shadows | exponent 1/3 instead of 0.35: heights compare as cubes with no `pow` |
| 3 | Shadow in the leaf mode | from plain round crowns, not from the leaf field: one cheap lookup, and nothing small to flicker |
| 4 | Clump outline wobble | two noise values per pixel mixed per clump, instead of a four-layer noise per clump |
