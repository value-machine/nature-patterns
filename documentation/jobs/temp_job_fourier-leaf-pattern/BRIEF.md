# Brief — Pattern: leaf outlines from a sum of waves (Fourier leaf)

Task: Pattern: leaf outlines from a sum of waves (Fourier leaf) · Lap: temp_job_fourier-leaf-pattern · Harness: v0.44.0

## Problem

The playground has no pattern for the shape of a single leaf: a game maker who wants varied leaves (oak, maple, lance, heart) from a formula has nothing to look at or copy.

## Success check

`leafRadius` gives a closed outline whose radius stays above zero for every slider value and every seeded leaf, with exactly `lobes` local maxima when only the lobe wave is on; and the copied TypeScript of the new pattern places exactly what the app places (the existing `patternExport` test, which runs for every CPU pattern in the catalog).

## Owner test

app — open the new thumbnail in the preview: a scatter of a few dozen varied leaves that read as leaves; move Lobes and Lobe depth; check 400 px wide and light / dark; press Copy the maths.

## In scope

- New nested feature `src/features/nature-patterns/fourier-leaf/`: `api/leafOutline.ts` (pure, no imports), `api/leafOutline.test.ts`, `api/fourierLeafPattern.ts` (a `CpuPattern`), `README.md`.
- One line in `services/patternCatalog.ts`; the feature README's pattern list; one row in `toolbox-map/services/toolboxMethods.ts`; the two count tests and the method count in `toolbox-map/README.md`, `README.md`, `ARCHITECTURE.md`, `index.html`, `ToolboxMapView.tsx`, `ToolboxPage.tsx`.

## Out of scope

- Will NOT do: real vein growth (space colonization), 3D leaves, the jungle, an FFT — excluded by the task.
- Will NOT do: a third slider or modes; serration, base shape, width and colour come from the seeded random per leaf.
- Will NOT touch: other patterns, the renderer, the export code, `src/config/app-tasks.json`.

## Edges

| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| `nature-patterns/services/patternCatalog.ts` | `NATURE_PATTERNS` lists 14 patterns in grid order; `SELECTABLE_PATTERNS` adds modes | one import + one array entry | ride |
| `nature-patterns/types` (`CpuPattern`), `services/patternPainting.ts` | `paintCpuPattern` calls `make(width, height, values)` then `draw(ctx, data)` and times `make`; `describePatternCost` shows that time as measured on the device | implement `CpuPattern` | ride |
| `nature-patterns/pattern-export/` | `buildPatternExport` builds TypeScript from `copy.algorithmSource`, the seeded random helper when `usesRandom`, and `copy.example`; its test runs every CPU pattern in `SELECTABLE_PATTERNS` and compares with `make` | fill `copy` | ride |
| `nature-patterns/fourier-leaf/` | Not found | new folder with `api/` | new — the vision's "one folder + one catalog line" |
| `toolbox-map/services/toolboxMethods.ts` | no method row names Fourier outlines or leaf shapes; Phyllotaxis and Space colonisation rows sit in the same family | add one row with `live: true` | ride |
| `src/pages/HomePage.test.tsx` | counts the thumbnail buttons on the page (14) | the count only (added at build: the test failed on the new thumbnail) | ride |

Overrun rule (skill-loop D51): a diff that touches a feature area **not** in this table stops the lap.

## Foundation signals

- none met. Absorbed: none.

## Size

S — one new nested feature (three files and a README), one catalog line, one toolbox row; no new mechanism, no shared code changed.
Cut into laps: none.

## Decisions

DECISIONS.md rows D1–D8.
Claim check: 6 confirmed · 0 refuted · 0 unverifiable (read-only subagent). It added: `patternCatalog.test.ts` (14 patterns) and `toolboxMethods.test.ts` (54 methods) hold counts that move with this lap; both sit in edges above.

## Plan

Acceptance test: `src/features/nature-patterns/fourier-leaf/api/leafOutline.test.ts` (written first, failing until the module exists) plus the existing `pattern-export/api/patternExport.test.ts` row for `fourier-leaf`. The look is checked in headless Chromium against the dev server: 1280 px light, 400 px dark, slider ends.

Conflict & compliance: `file-placement` (nested feature with `api/` and a README, allowed by the generic nested-feature rule; no whitelist change), `code-style` § Naming (`leafOutline`, `scatterLeaves` named for what they do), `testing` (TDD for the pure module; names `should … when …`), `architecture` § Don't reinvent (bespoke maths, 200 lines, no package), § Performance (30 × 2 × 360 × 7 wave evaluations, measured 6–7 ms in the software browser). No new package, no protected file.

| Phase | Goal | Gate | Status |
|---|---|---|---|
| 1 | `leafOutline.ts` and its test | Vitest | Done |
| 2 | Pattern, catalog line, toolbox row, count tests | Vitest, `type-check`, browser pictures | Done |
| 3 | READMEs, counts in docs | `lint`, `arch:check`, `validate:structure`, `validate:feature-docs:strict`, `validate:feature-size` | Done |

### Notes during development

- The export test compares copy and app at one setting (lobes 9, depth 0).
- Three presets (Maple, Finger maple, Plain leaf): nine shallow lobes did not read as an oak, so no preset is named Oak.
