# Decisions — bird-flock

Job: `temp_job_bird-flock`
Updated: 2026-12-27

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D1 | Mechanism | closed | Optional `motion: { step, entry }` on `CpuPattern`; `cpuPatternPlayer` steps it from the stage's one visible-only loop (`useVisibleFrames`) | loop-plan (clear-winner) | Alternatives: a third `kind` of pattern (every switch on kind grows); a second loop beside the GPU one (two copies of visibility and pause). Patterns without `motion` keep make-once |
| D2 | Sliders on a moving pattern | closed | Steer the running flock; make again only when a slider moves while paused; a resize only redraws | loop-refine (agent-pick, tie) | Restarting on every slider tick would jump and cost about 0.2 s each. The cost line sits beside the canvas and can change its height, so remaking on resize could restart the flock |
| D3 | Look | closed | 3-D flock, each bird a small swept wing at its true tilt, eight depth layers, dusk gradient, two rows of hills | loop-build | Alternatives: dots or 2-D triangles (read as the primitive) |
| D4 | Neighbour search | closed | Grid of cells one sight wide, birds copied in cell order; a third of the flock looks per step | loop-build | All birds every step cost about 10 thousandths of a second for 4,000 birds on the cloud machine |
| D5 | Folding | closed | A wandering roost plus slowly turning air (three sine waves), strength on the "Unrest" slider | loop-build | At Unrest 0 the flock is one round ball |
| D6 | Third neighbour grid | closed | Counting sort extracted to `cell-buckets/api/cellBuckets.ts`, used by `differential-growth` and `boids`; `copy.helperSources` puts it in the copied code | loop-build (code-style F2) | `poisson-disc` keeps its own: points are added one by one there, and another lap is changing it |
| D7 | Sliders | closed | A = room per bird 0.6 to 1.4 m, start 1; B = unrest 0 to 1, start 0.8 | loop-refine (clear-winner) | Alternative: number of birds (needs a new flock, only changes cost) |
| D8 | Birds shown | closed | 1,000 to 5,000 by canvas area | loop-build | A phone and a thumbnail need fewer and are slower |

## Open

None.
