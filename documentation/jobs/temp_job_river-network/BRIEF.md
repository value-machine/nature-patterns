# Brief — Pattern: river network (drainage and flow accumulation)

Task: Pattern: river network (drainage and flow accumulation) · Lap: temp_job_river-network · Harness: v0.44.0

## Problem

The playground shows land, but nothing that explains why rivers form a tree. The toolbox row for the method is not live.

## Success check

A processor pattern, `flow-accumulation`, rains equally on every cell of a height map, fills pits, adds up the flow and draws rivers as smooth lines that widen downstream; all rain reaches the rim, and the copied TypeScript returns exactly the basin the app makes.

## Owner test

app — pick "River basin", move both sliders, try the presets, copy the maths.

## In scope

- New nested feature `src/features/nature-patterns/flow-accumulation/` (algorithm, painting, tests, pattern file, README).
- Catalog entry; toolbox row "Drainage and flow accumulation" live.

## Out of scope

- Will NOT do: lakes drawn as water, moving water, droplet erosion (PR 16 owns that look).
- Will NOT touch: the pattern types, the export, `src/config/app-tasks.json` (orchestrator), other patterns.

## Edges

| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| `nature-patterns/<pattern>/` | `shell-growth` is a `CpuPattern` with `make`, `draw`, `copy` | new folder `flow-accumulation/` | new — same shape |
| `nature-patterns/services/patternCatalog.ts` | list in grid order | one import, one entry | ride |
| `nature-patterns/pattern-export/` | its test runs every CPU pattern's copied code against `make` | none | ride — no change |
| `toolbox-map/services/toolboxMethods.ts` | the row exists, not live | `live: true` | ride |

## Foundation signals

- `enlargeField` is the second copy of the B-spline enlarging in PR 16 (`enlargeSmooth`); marked in the code, extract at a third use.

## Size

S — one new nested feature plus two registry lines.

## Decisions

DECISIONS.md D1–D7.
Claim check: 4 confirmed · inline (the edges were read in the files; the catalog, export and toolbox tests exercise them)

## Plan

Acceptance test: `src/features/nature-patterns/flow-accumulation/api/riverDrainage.test.ts`, plus the existing `pattern-export/api/patternExport.test.ts` case for `flow-accumulation`.

1. Algorithm and painting, judged on rendered pictures — Done.
2. Pattern file, tests, catalog entry, toolbox row, README — gate: type-check, lint, arch:check, validate:structure, feature-size, feature-docs, docs, tests, build. Done.
3. Real browser at 1280 and 400 px, light and dark, stage at 2× zoom — Done.
