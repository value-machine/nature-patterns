# Brief — Pattern: coral folds (differential growth)

Task: Pattern: coral folds (differential growth) · Lap: temp_job_coral-folds-pattern · Harness: v0.44.0

## Problem

The toolbox map lists "Differential growth" without a live example, and the owner picked a live sketch of it (a filled coral loop growing into folds) as a pattern to add.

## Success check

A new pattern, `differential-growth`, grows a closed loop on the processor with the task's maths (pull 0.45 toward the middle of the neighbours, push from every point within the fold width, split of stretched edges, grid for neighbours, typed arrays, at most 1,500 points); the grown loop never crosses itself; two sliders (fold width, growth); "Copy the maths" gives TypeScript that returns exactly what the app draws; the toolbox row is live.

## Owner test

`app` — pick the "Coral folds, lettuce edges" thumbnail in the preview, drag both sliders, copy the maths, compare with the "Brain coral" preset of "Spots, stripes, brain coral".

## In scope

- New nested feature `src/features/nature-patterns/differential-growth/` (`api/differentialGrowth.ts` + test, `api/differentialGrowthPattern.ts`, `README.md`), modelled on `poisson-disc/`.
- Catalog entry, toolbox row `live: true`, pattern lists in READMEs, test counts + 1 (17 after merging main).

## Out of scope

- Will NOT do: a live growth animation — processor patterns are made once per slider change; Growth is a slider (D2).
- Will NOT touch: `usePatternStage`, the renderer, the export pipeline, the pattern types, `src/config/app-tasks.json` (orchestrator's).

## Edges

| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| `nature-patterns/<pattern>/` | `CpuPattern` with `make` + `draw` + `copy` (`poisson-disc`, `phyllotaxis`, `recursive-branching`) | new folder `differential-growth/` | new — same shape as `poisson-disc` |
| `nature-patterns/services/patternCatalog.ts` | `NATURE_PATTERNS` list in grid order | one import + one entry | ride |
| `nature-patterns/pattern-export/` | its test runs every CPU pattern's copied code against `make` | none (no change) | ride |
| `toolbox-map/services/toolboxMethods.ts` | "Differential growth" row, `live: false` | flag | ride |
| `src/pages/HomePage.test.tsx` | counts the pattern buttons | count | ride |

## Foundation signals

- none met. Absorbed: none.

## Size

S — one new module plus registry lines and counts.
Cut into laps: none.

## Decisions

DECISIONS.md D1–D6.
Claim check: 5 confirmed (edges table, by the lap itself while building: every row was opened and its test run) · subagent not spawned: an orchestrated thread, and each claim is exercised by a passing test.

## Plan

Acceptance test: `src/features/nature-patterns/differential-growth/api/differentialGrowth.test.ts` (maths, no self-crossing) + `pattern-export/api/patternExport.test.ts` (copy equals app) + catalog count.

1. Algorithm with tests (TDD fits: pure functions) — gate: vitest. Done.
2. Pattern module (sliders, texts, drawing, copy), catalog, toolbox row, counts — gate: vitest, type-check, lint, arch, structure, feature-docs; browser look at 1100 px and 400 px, light and dark. Done.
3. READMEs and decisions folded — gate: validate:feature-docs. Done.
