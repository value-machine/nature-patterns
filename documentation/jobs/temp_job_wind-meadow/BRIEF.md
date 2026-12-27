# Brief — Pattern: wind through a grass meadow (wind sway)

Task: Pattern: wind through a grass meadow (wind sway) · Lap: temp_job_wind-meadow · Harness: v0.44.0

## Problem

The toolbox map lists "Wind sway" without a live example, and no pattern shows wind.

## Success check

A pattern `wind-sway` draws, in one shader pass, a meadow in perspective with separate blades that bend in gusts travelling over the field; a blade is never lost at a cell edge and pixels do not flicker; the toolbox row is live and the cost says it is an estimate.

## Owner test

app — pick "Wind over a meadow" in the preview, watch it, move both sliders, try the presets, copy the maths.

## In scope

- New nested feature `src/features/nature-patterns/wind-sway/`, catalog entry, toolbox row live, README lines.
- The estimate wording and scaling, now used a third time, extracted to `services/estimatedGpuCost.ts` (code-style F2).

## Out of scope

- Will NOT do: grass meshes or a vertex shader, a moving camera — deferred.
- Will NOT touch: the renderer, the export pipeline, `src/config/app-tasks.json` (orchestrator owns it).

## Edges

| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| `nature-patterns/<pattern>/` | one nested feature per pattern | new folder `wind-sway/` | new |
| `nature-patterns/services/` | catalog list; cost wording copied in `crown-canopy`, `snowflake-growth`, `wind-waves` | one entry; shared cost helper | ride / new |
| `toolbox-map/services/toolboxMethods.ts` | "Wind sway" row, `live: false` | flag and wording | ride |

## Foundation signals

- Third copy of "software timing scaled by a measured pattern" → in this lap.

## Size

S. Cut into laps: none.

## Decisions

DECISIONS.md D1–D8.
Claim check: 3 confirmed · 0 refuted · 0 unverifiable · inline (the claims were read in the files)

## Plan

Acceptance test: `patternCatalog.test.ts` (estimate wording of `wind-sway`), `estimatedGpuCost.test.ts`, the export test over every pattern; look and flicker checked in Chromium (a shader cannot run in Vitest).

1. Shader: rows, blades, gusts, light; look at frames, compare with wider search — Done.
2. Shared cost helper, texts of the other patterns unchanged (compared before and after) — Done.
3. Catalog, toolbox row, READMEs, gates, browser check at 1280 and 400 px in light and dark — Done.
