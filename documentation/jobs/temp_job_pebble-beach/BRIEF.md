# Brief — Pattern: pebble beach (signed distance fields)

Task: Pattern: pebble beach (signed distance fields) · Lap: temp_job_pebble-beach

## Problem
The toolbox row "Signed distance fields" has no live example, and the playground has no stones.

## Success check
A pattern `distance-field-pebbles` runs live as a `GpuPattern`: stones of varied size, outline and colour from signed distances, overlapping, shaded round with contact shadows, dry to wet, in one pass, with no visible grid and no outline that shows its circles; its cost line says it is an estimate; the export tests pass; the toolbox row is live.

## Owner test
app — pick Pebble beach, move both sliders, copy the maths, check a phone.

## In scope
- New nested feature `distance-field-pebbles/`, catalog entry, toolbox row, texts, tests.
- `services/estimatedCost.ts`: the estimate arithmetic and wording, extracted at its third copy.

## Out of scope
- Will NOT do: water, waves or moving stones. Will NOT add a shape library or a tiling texture.
- Will NOT touch: renderer, exporter, other patterns' looks or cost texts, `src/config/app-tasks.json`.

## Edges
| Feature area | Hook point | Ride / new |
|---|---|---|
| `nature-patterns/<pattern>/` | new folder | new, same shape as `crown-canopy` |
| `nature-patterns/services` | catalog line; `estimatedCost.ts` | ride; extraction |
| `crown-canopy`, `wind-waves`, `snowflake-growth` | their cost helpers call the shared one | ride, same text |
| `toolbox-map/services/toolboxMethods.ts` | `live` flag, `makes` | ride |

## Foundation signals
- third copy · estimate wording in three patterns → in this lap

## Size
S

## Decisions
DECISIONS.md D1–D7. Claim check: inline, no subagent (time box).

## Plan
Acceptance test: `patternCatalog.test.ts` (pebble cost line) + `patternExport.test.ts` (runs over every pattern) + browser look.
1. Shader prototype judged in a browser — done.
2. Shared cost estimate; existing cost lines compared before and after — done, identical.
3. Module, catalog, toolbox, README, tests — done.
