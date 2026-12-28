# Decisions — fast-first-load

Job: `temp_job_fast-first-load`
Updated: 2026-12-27

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D1 | How to fill the area | closed | Keep dart throwing; a fine map of ground already taken refuses most darts with one lookup | loop-plan (agent-pick, tie) | The points stay exactly the same per seed. Alternative: Bridson's method, which gives a different point set and so changes every pattern that reuses it |
| D2 | Simulation in a thumbnail | closed | Its own `still` copy at the start values, handed to the stage when painted | loop-plan (agent-pick) | With one shared copy, a visitor who picks a pattern early and moves a slider would change the thumbnail. Alternative: warm up twice, which makes choosing the pattern slow |
| D3 | Order | closed | Page order, the two simulations last | loop-build (agent-pick) | In plain page order a slow simulation held up all quick pictures after it |
| D4 | Warm-up slices | closed | Steps per turn follow the device: aim at 30 ms of graphics work, checked with a fence without waiting | loop-build (agent-pick) | A fixed number is either slow on fast devices or blocks weak ones |

## Open

None.
