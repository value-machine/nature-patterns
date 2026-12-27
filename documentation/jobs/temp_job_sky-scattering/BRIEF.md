# Brief — Pattern: sky at any hour (Rayleigh and Mie scattering)

Task: Pattern: sky at any hour (Rayleigh and Mie scattering) · Lap: temp_job_sky-scattering · Harness: v0.44.0

## Problem

A game with a day and night cycle needs a sky colour for every sun height; the playground has clouds but no sky, and the toolbox map lists only the lookup-table form, not live.

## Success check

A pattern `sky-scattering` draws the sky towards the sun in one shader pass at every sun height from noon to dusk and every haze, without bands, with a soft sun disc, and both copy formats stand on their own.

## Owner test

app — pick the "Sky at any hour" thumbnail, move both sliders over their whole range, try the presets, copy the maths.

## In scope

- New nested feature `src/features/nature-patterns/sky-scattering/` (pattern, test, README), catalog entry, live toolbox row.
- One shared home for "cost estimated from a software renderer": this is its third use (code-style F2).

## Out of scope

- Will NOT do: lookup tables, clouds, stars or moon, full multiple scattering, a view away from the sun, an animated day — deferred.
- Will NOT touch: the renderer, the stage, the export pipeline, `src/config/app-tasks.json` (orchestrator owns it), other patterns' pictures or figures.

## Edges

| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| `nature-patterns/<pattern>/` | a `GpuPattern` gives GLSL `col(vec2 p)`; `animated: false` draws once per change | new folder `sky-scattering/` | new — same shape as `wind-waves` |
| `nature-patterns/services/patternCatalog.ts` | `NATURE_PATTERNS` in grid order | one import, one entry | ride |
| `nature-patterns/services/` | canopy, snowflake and waves each word or scale an estimated cost themselves | `estimatedCost.ts` | new — extracted, the three callers use it |
| `toolbox-map/services/toolboxMethods.ts` | "Sky scattering with lookup tables", not live | one new row before it | ride |

Overrun rule (skill-loop D51): a diff that touches a feature area **not** in this table stops the lap.

## Foundation signals

- duplication · canopy / snowflake / waves cost estimate · marked "a third use extracts it" → in this lap.
- Absorbed: none.

## Size

S — one new nested feature, one small extraction, registry lines.
Cut into laps: none.

## Decisions

DECISIONS.md D1–D8.
Claim check: 4 confirmed · 0 refuted · 0 unverifiable · inline (thread: read in the files, exercised by the catalog, export and toolbox tests)

## Plan

Acceptance test: `src/features/nature-patterns/sky-scattering/api/skyScatteringPattern.test.ts`, the existing `pattern-export` cases for every GPU pattern, and a browser look (colour cannot be judged by a unit test). Written alongside the shader, not before it.

1. Shader prototype against a 300-step reference, contact sheets over both sliders — Done.
2. Pattern file, shared estimate, catalog entry, toolbox row, READMEs — gate: type-check, lint, arch:check, validate:structure, feature-size, feature-docs, tests, build — Done.
3. Browser look at 1280 and 400 px, light and dark; timing; copied GLSL compiled in WebGL 2 — Done.
