# Decisions — pebble-beach

Job: `temp_job_pebble-beach`
Updated: 2026-12-27

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D1 | Stone shape | closed | Smooth maximum of four wide circles at uneven angles, squeezed | loop-plan (clear-winner) | Alternatives: ellipses (all look alike), a smooth minimum of balls (shows the balls, which the owner rejected), rounded Voronoi cells (reads as cracks) |
| D2 | Sliders | closed | A = Worn round, B = Wetness | loop-plan (agent-pick, tie) | Alternative for A: stone size, but that is only the scale of `p`. Roundness is the smooth maximum itself |
| D3 | Motion | closed | Still picture, no water | loop-plan (agent-pick, tie) | Alternative: waves washing in and out; more cost, a second subject. The stage then has no pause button |
| D4 | Hiding the grid | closed | Six layers from 1.1 to 11 cm, each turned, middles pushed up to 0.42 of a cell, some cells empty | loop-build | Stones may be about 1.4 cells long or more, so neighbours overlap |
| D5 | Wetness between dry and wet | closed | Tops dry first, in patches | loop-build | Alternative: one even blend |
| D6 | Cost | closed | About 3.4, an estimate: 494 against 254 for the currents in a software renderer. 790 before covered layers were skipped and `cos`/`sin` removed | loop-build | Fewer layers would be cheaper but leave holes between the stones |
| D7 | Estimate wording | closed | Uses the shared `estimated-cost/api/estimatedCost.ts` | loop-build | This lap had extracted its own; main gained the same extraction first, so this one was dropped |

## Log

- 2026-12-27 — D1–D7 closed by the agent; the owner was away (D2, D3 are ties)
