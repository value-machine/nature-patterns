# Decisions — river-network

Job: `temp_job_river-network`
Updated: 2026-12-27

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D1 | Points | closed | One point per cell, shifted off the grid, with the eight grid neighbours | loop-plan (clear-winner) | Plain grid cells give 45° steps; a triangle mesh gives the same result for much more code |
| D2 | Look | closed | Dry warm land in relief, green banks, blue water | loop-refine (agent-pick, tie) | Alternatives: a dark map with coloured basins (reads as a chart, not as land); green land (too close to PR 16) |
| D3 | Where the picture is painted | closed | In `draw`; `make` returns land and river lines | loop-plan (agent-pick, tie) | Painting in `make`, as the sea shell does, would put the whole cost on the cost line but copy a picture instead of lines a game can use |
| D4 | Valleys | closed | Heights rebuilt from the flow (Flint's law) and drained again, four rounds | loop-build | Flow over plain noise gives streams that ignore the relief. No droplets, so it stays apart from PR 16 |
| D5 | Sliders | closed | Rainfall (0.2–3) and Lean of the land (0–1) | loop-refine (agent-pick, tie) | Alternative: stream threshold as "land per stream"; rainfall is the same maths in words a visitor knows |
| D6 | Smoothing | closed | Bigger rivers are smoothed over a longer stretch | loop-build | The same smoothing everywhere left corners in the main river |
| D7 | Grid place | closed | Between the snowflake and the leaf rosette | loop-build | Keeps it away from sand ripples, cracked mud and mountain ridges |

## Log

- 2026-12-27 — D1–D7 closed in an orchestrated thread (owner away; ties agent-picked).
