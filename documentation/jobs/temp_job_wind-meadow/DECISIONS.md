# Decisions — wind-meadow

Job: `temp_job_wind-meadow`
Updated: 2026-12-27

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D1 | View | closed | Perspective from standing height, with sky, far hills and a tree line | loop-refine (agent-pick, tie) | Alternative: top-down like the canopy. Blades seen from above read as noise, and depth is asked for |
| D2 | How blades are drawn | closed | Rows from near to far per pixel, three blades tested per row | loop-plan (clear-winner) | Alternative: blade meshes need a new renderer; a stretched noise surface is the striped look to avoid |
| D3 | Sliders | closed | A = wind strength (start 0.55), B = gust size in metres (3 to 12, start 5; smaller gusts deform blades, because the wind is read at the pixel) | loop-refine (agent-pick, tie) | Alternative for B: grass height, which says nothing about wind |
| D4 | Gust speed | closed | Counted in gusts per second, 0.21 | loop-build | Dragging a slider scales the field instead of scrambling it. 0.36 moved thin tips more than a pixel per frame, which read as flicker |
| D5 | Seed heads and flowers | closed | 7 % of blades carry a seed head, 3.5 % a daisy or buttercup, all maths | loop-build | Without them it read as a lawn or a crop |
| D6 | Cost wording | closed | Extracted to `services/estimatedGpuCost.ts`, used by canopy, snowflake, waves and this pattern | loop-plan (clear-winner) | Third use (code-style F2). The other patterns' sentences are unchanged |
| D7 | Cost figure | closed | 2.9, estimated from `curl-flow` | loop-build | Nearest in weight; lighter yardsticks give 1.7 to 4.1 |
| D8 | Grid place | closed | Between sand ripples and coral folds | loop-build | No green neighbour (jungle-canopy D8) |

## Log

- 2026-12-27 — D1–D8 closed in an orchestrated thread (owner away; ties agent-picked).
