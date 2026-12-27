# Brief — eroded-terrain

## Problem

The toolbox map lists "Droplet hydraulic erosion" without a live example, and the playground has no weathered land. Backlog task "Pattern: eroded terrain (droplet hydraulic erosion)", an owner pick from a coarse live sketch (orchestrated lap).

## Success check

A fifteenth pattern, `droplet-erosion` ("Land shaped by rain"), is made on the processor: raindrops run downhill over noise hills, dig where water is fast and steep and lay soil down where it slows, shown as shaded relief from green lowland to sand heights. It reads as eroded land (branching gullies, filled basins), with no visible grid cells and no one-cell spikes. Two sliders: rainfall (drops) and inertia. Thumbnail, the four texts, "Copy the maths" (TypeScript that returns the same height map, checked by the export test) and the toolbox row marked live. Works at 400 px wide, in light and dark. Lint, type-check, arch:check, structure, feature-docs, tests and build pass.

## Owner test

`app`: pick the new thumbnail in the preview, move both sliders, copy the maths.

## In scope

- New nested feature `src/features/nature-patterns/droplet-erosion/` (algorithm, shading, pattern, tests, README), modelled on `poisson-disc/`.
- Catalog entry, toolbox row `live: true`, counts in tests (14 → 15), "three patterns made on the processor" → four.

## Out of scope

- Will NOT change the stage, the cost line or the export pipeline: the pattern fits `CpuPattern` as is.
- Will NOT move the erosion to a worker or the GPU: the stage makes CPU patterns on the main thread; the cost is kept low with a fixed 192 × 192 map instead.
- Will NOT add thermal erosion, rivers or lakes.
- Will NOT touch `src/config/app-tasks.json` (the orchestrator owns it) or the patterns of parallel laps.

## Edges

| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| `nature-patterns/<pattern>/` modules | 14 patterns, 3 on the processor | new folder `droplet-erosion/` | new |
| `nature-patterns/services/patternCatalog.ts` | list in grid order | one import, one entry | ride |
| `nature-patterns/components/NaturePatternsView.tsx` | notice names "three" processor patterns | the count word | ride |
| `toolbox-map/services/toolboxMethods.ts` | row "Droplet hydraulic erosion", `live: false` | the flag | ride |
| `pattern-export/` | its test runs every CPU pattern's copy against `make` | none | ride |

Claim check: self-checked against the files (paths opened, counts run by the tests); no separate subagent.

## Size

M by the task; built as one new module plus registry lines.

## Plan

Acceptance tests: `src/features/nature-patterns/droplet-erosion/api/dropletErosion.test.ts` (the drop step, soil never created, same seed same land, no one-cell spikes at the heaviest rain) and the existing `pattern-export/api/patternExport.test.ts` case "should place exactly what the app places when the copied droplet-erosion code runs on its own".

| Phase | Goal | Gate | Status |
|---|---|---|---|
| 1 | Algorithm (`dropletErosion.ts`) with tests; timing in Node | vitest | Done |
| 2 | Shading (`reliefShading.ts`), pattern, catalog; look at it in Chromium at 2×, desktop and 400 px, light and dark | vitest, screenshots | Done |
| 3 | Toolbox row, counts, READMEs | `type-check`, `lint`, `arch:check`, `validate:structure`, `validate:feature-docs`, `validate:feature-size`, tests, build | Done |

Pattern & precedent: Beyer's droplet method as implemented by Sebastian Lague is the common form of this technique in games; followed, with the two deviations in D2.
