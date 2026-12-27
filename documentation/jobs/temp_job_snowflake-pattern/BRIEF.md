# Brief — Pattern: snowflake growth (Reiter crystal)

Task: Pattern: snowflake growth (Reiter crystal) · Lap: temp_job_snowflake-pattern · Harness: v0.44.0

## Problem

The owner picked a growing six-armed ice crystal from live sketches; the playground has no crystal and the toolbox row "Cellular automata" has no live example.

## Success check

A fifteenth pattern, `snowflake-growth`, runs live as a `GpuPattern` with a `simulation`: Reiter's rule on a hexagonal grid (axial coordinates in a 256 × 256 state texture), two sliders (humidity β, and γ on a log scale, named Thickening, D10), a thumbnail showing a grown crystal, the four texts, a cost line that says it is an estimate, and "Copy the maths" output (GLSL and three.js) that passes the export tests. On the stage the crystal grows from the centre, rests when an arm reaches the rim, then starts again; a slider move starts it again with the new values.

## Owner test

app — pick the Snowflake thumbnail in the preview, watch it grow and restart, move both sliders, copy the maths, check 400 px and dark mode.

## In scope

- New nested feature `src/features/nature-patterns/snowflake-growth/` (`api/snowflakeGrowthPattern.ts`, `api/snowflakeGrowthSeed.ts`, `README.md`), modelled on `reaction-diffusion/`.
- Catalog entry, toolbox row "Cellular automata" → live, counts in tests.
- `PatternSimulation` gains two text fields (what the state channels hold, the start state in words) so the copy text is no longer written for reaction-diffusion only.

## Out of scope

- Will NOT do: 32-bit float state, a second render pass, or a larger grid — the half-float two-texture mechanism stays as it is.
- Will NOT do: 3D ice, facets from Gravner–Griffeath, or random asymmetry — deferred.
- Will NOT touch: `usePatternStage`, `usePatternPlayground`, the renderer, other patterns' looks, `src/config/app-tasks.json`.

## Edges

| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| `nature-patterns/<pattern>/` modules | `reaction-diffusion/api/` exports a `GpuPattern` with `simulation` (step GLSL + seed file read with `?raw`) | new folder `snowflake-growth/` | new — same shape as `reaction-diffusion` |
| `nature-patterns/types` + `services/patternCatalog.ts` | `NATURE_PATTERNS` list; `describePatternCost` returns `costNote` when set | one import + one entry; two text fields on `PatternSimulation` | ride |
| `nature-patterns/services/webgl2PatternRenderer.ts` | state = two `RGBA16F` textures, `warmUpSimulation` runs `warmupSteps` when age is 0, stage runs `stepsPerFrame` | none | ride — no change |
| `nature-patterns/pattern-export/` | simulation copy text says "red = u, green = v" and describes reaction-diffusion's start state for every simulation | reads the two new fields | ride — generalised |
| `toolbox-map/services/toolboxMethods.ts` | "Cellular automata" `live: false` | flag + `makes` | ride |

Overrun rule (skill-loop D51): a diff that touches a feature area **not** in this table stops the lap.

## Foundation signals

- instance-encoded text · `pattern-export/api/patternExport.ts` (`displayDeclarations`, `buildSimulationGlslExport`) · reaction-diffusion's channels and start state written into the generic simulation copy → in this lap
- Absorbed: none

## Size

S — one new module, registry lines, two text fields moved from the exporter to the pattern.
Cut into laps: none

## Decisions

DECISIONS.md rows D1–D9.
Claim check: see DECISIONS.md log.

## Plan

Acceptance test: `src/features/nature-patterns/services/patternCatalog.test.ts` (catalog holds `snowflake-growth` as a simulation whose cost line says "estimate") + `pattern-export/api/patternExport.test.ts` (runs over every pattern: copied shaders stand alone) + browser check on moving frames.

Conflict & compliance: placement `src/features/nature-patterns/<pattern>/api/*.ts` + `README.md` (as `reaction-diffusion`); imports only from this feature's `types`/`services`; no new dependency; no backend. Reuse check (`spec-reuse-package`): bespoke 30-line cellular rule, no package applies. Performance: 19 texture reads per cell per step on 256 × 256, 3 steps per frame; warm-up 1,800 steps once for the thumbnail (reaction-diffusion: 3,000 steps of 9 reads) — measured in the software renderer, stated as an estimate.

1. Types + export text: add `channels` and `startState` to `PatternSimulation`, move reaction-diffusion's wording there — gate: type-check, export tests.
2. Pattern module (step GLSL, display GLSL, seed, texts, README) + catalog + toolbox + tests — gate: lint, type-check, test:run, arch:check, validate:structure, validate:feature-docs, validate:feature-size.
3. Browser: stage on moving frames, thumbnail, 400 px, light and dark, copy panel; time step and display in the software renderer for the cost line — gate: build.
