# Decisions — eroded-terrain

Job: `temp_job_eroded-terrain`
Updated: 2026-12-27

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D0 | Add the pattern | closed | Yes, droplet hydraulic erosion as shaded relief | owner (backlog, via orchestrator) | Picked from a coarse sketch; "needs smoothing" |
| D1 | Name and id | closed | Folder `droplet-erosion` (the method), title "Land shaped by rain" | loop-refine (clear winner) | Folders are named for the method, titles for what you see |
| D2 | Step order and formulas | closed | Order as in Lague's published implementation; capacity `max(−climb, minSlope) × speed × water × 4`; speed `sqrt(speed² − climb × gravity)` | loop-plan | Beyer's PDF answered 503, so the paper itself was not read. Lague's code has the speed sign the other way (water slows downhill); the task's formula is the physical one |
| D3 | Smoothing | closed | Digging brush 2.5 cells, no blur pass; picture enlarged with a cubic B-spline | loop-build (agent-picked tie) | Radius 2 left ragged one-cell trenches at 24,000 drops (0.045 deep against 0.022); radius 3 plus a blur washed the gullies out. Catmull-Rom enlarging showed the cells |
| D4 | Map size and cost | closed | Fixed 192 × 192 cells; start 8,000 drops, most 24,000 | loop-build | Cost depends on the slider only, not the screen. 256 cells looked no sharper and needs 1.8× the drops. Chromium on a shared 2.1 GHz Xeon (noisy, ±20%): about 55 ms at 8,000, 115 ms at 24,000; with 4× slowdown about 230 and 510 ms |
| D5 | Start land | closed | Three layers of gradient noise, each turned, low ground pressed flat | loop-build | Value noise showed straight creases once shaded; four layers left bumps that read as noise next to the gullies |
| D6 | Shading | closed | Height colour (green low → sand high), rock on steep ground, pale sand on laid sediment, hillshade, hollows darkened | loop-build (agent-picked tie) | The first version coloured dug and laid ground with thresholds and read as blotches; plain hillshade left gullies as smears |
| D7 | Start inertia | closed | 0 (slider 0–0.9) | loop-build (agent-picked tie) | At 8,000 drops, 0 gives the cleanest gullies and level basins; 0.05–0.1 looked furry. The slider starts at its lowest value |
| D8 | Grid place | closed | Fourth, between currents and spots | loop-build | No green neighbour (README: look-alikes apart) |
| D9 | Lost soil | closed | Soil a drop still carries at its end is lost, as published | loop-build | Laying it down at the end made bumps |
| D10 | Rim | closed | No digging within the brush reach (3 cells) of the map rim | loop-build (test caught it) | Water running off the edge dug a canyon 1.1 deep at the top rim with three hills across; the crop hid most of it |
| D11 | Lint | closed | Long functions split until the new files add no warnings | loop-check | Cost about 15% of `make` speed against the first inlined version |

## Not covered

- No real phone was timed; the 4× slowdown is a stand-in.
- The first paint of the page makes the thumbnail too (one `make` at the start values).
