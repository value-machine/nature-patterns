# Brief — Pattern: frost and lichen (diffusion-limited aggregation)

Task: Pattern: frost and lichen (diffusion-limited aggregation) · Lap: temp_job_frost-lichen-pattern · Harness: v0.44.0

## Problem

The playground has no growth-by-aggregation pattern (toolbox row "Diffusion-limited aggregation" is not live). The owner picked it from a live sketch of frost growing from the bottom edge, and rejected the sketch's pixelly look.

## Success check

`growAggregate` (pure, seeded) grows a cluster in which every particle rests exactly one diameter from the particle it stuck to, none overlap, and lower stickiness packs it denser; the app shows it as a fifteenth thumbnail with Frost / Lichen modes, two sliders each, and "Copy the maths" returns exactly what `make` grows. At 2x zoom no grid cells or steps are visible.

## Owner test

app — on the preview: open "Frost on a window", move both sliders, switch to Lichen, zoom the browser to 200 %, copy the maths, find the toolbox row marked live.

## In scope

- New nested feature `src/features/nature-patterns/diffusion-aggregation/` (algorithm + test, painting helper, Frost pattern, Lichen mode, README).
- One catalog line, grid position, counts in the catalog and home-page tests, the no-WebGL notice ("four patterns made on the processor").
- Toolbox row "Diffusion-limited aggregation" → live.
- `nature-patterns/README.md`.

## Out of scope

- Will NOT do: animated growth in the app — excluded (CPU patterns are stills here; the README says how a game animates it from the arrival order).
- Will NOT do: a web worker — deferred; the measured cost fits a slider move.
- Will NOT touch: the CPU-pattern contract, the modes mechanism, the export code, `src/config/app-tasks.json` (orchestrator's).

## Edges

| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| `nature-patterns/services/patternCatalog.ts` | `NATURE_PATTERNS` lists 14 patterns; modes flattened into `SELECTABLE_PATTERNS` | one import + one list entry | ride |
| `nature-patterns/<pattern>/api` | a `CpuPattern` gives `make`, `draw`, `copy` (algorithm file via `?raw`, no imports) | new folder `diffusion-aggregation/` | new — one folder per pattern is the growth path the vision names |
| `nature-patterns/types` `modes` / `modeLabel` | used by `recursive-branching` and `crown-canopy` | Lichen is a mode of Frost | ride |
| `pattern-export` | the export test runs every CPU pattern and mode: copied `entry(400, 300)` must equal `make` | covered by the existing test | ride |
| `toolbox-map/services/toolboxMethods.ts` | row exists with `live: false` | flip to `true` | ride |
| `pages/HomePage.test.tsx`, `components/NaturePatternsView.tsx` | count 14 buttons; notice says "three patterns made on the processor" | counts | ride |

Overrun rule (skill-loop D51): a diff that touches a feature area **not** in this table stops the lap.

## Foundation signals

- None met on the path. Absorbed: none.

## Size

S — one feature area and one flag in a second; no data, no dependency.
Cut into laps: none.

## Decisions

DECISIONS.md D1–D7. No conflict with a recorded decision.
Claim check: 13 confirmed · 0 refuted (read-only subagent).

## Plan

Acceptance test: `src/features/nature-patterns/diffusion-aggregation/api/aggregateGrowth.test.ts` plus the existing `src/features/nature-patterns/pattern-export/api/patternExport.test.ts` (runs over the new pattern and its mode).

1. Algorithm `aggregateGrowth.ts` (no imports): `growAggregate`, `countDescendants`; unit tests. Gate: vitest.
2. `aggregatePainting.ts` (`paintAggregate`), Frost pattern, Lichen mode; catalog entry. Gate: export test, type-check.
3. Counts, notice text, toolbox row, READMEs. Gate: lint (no new warnings), type-check, arch:check, validate:structure, validate:feature-size, validate:feature-docs, vitest, build.
4. Browser: desktop at device scale 2, 400 px in light and dark; measure `make` in Chromium.

Build note: the algorithm was prototyped before its tests were written (to find out whether the look could work at all), so step 1 was not test-first; the tests were added before the performance rewrite and guarded it.

## Check summary

- Gates: `lint` (0 errors, 9 warnings, the same 9 as on `main`), `type-check`, `arch:check`, `validate:structure`, `validate:feature-size`, `validate:feature-docs`, `validate:docs`, `vitest` (135 passed), `build`.
- Rule review (read-only subagent: code-style, app-code, testing, file-placement): 2 blockers (toolbox README not updated, a test name without "when") and the warnings (second cell grid without a marker, lichen text said "food") fixed; advisories taken (file renamed to `aggregateGrowth.ts`, `paintAggregate`, named constants, JSDoc).
- Brief and algorithm review (read-only subagent): claims 13 confirmed, 0 refuted; D1–D7 match the code; brute force over 8 canvas sizes, both modes, 5 slider corners and 6 seeds found no overlap, no out-of-bounds particle and no exhausted step budget.
- Browser (headless Chromium, software rendering): desktop 1280 px at device scale 2 and 400 px in light and dark: smooth curves, no cells or steps, no sideways scroll, no console errors; Frost / Lichen switch, sliders and cost line work.
- Not covered: a real phone or Safari; the owner's eye on whether Lichen reads as lichen.
