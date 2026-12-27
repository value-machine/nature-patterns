# Decisions — frost-lichen-pattern

Job: `temp_job_frost-lichen-pattern`
Updated: 2026-12-27

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D1 | Grid or no grid | closed | Round particles off any grid: a new one rests exactly one diameter from the particle it touched, at the angle it arrived | loop-refine (clear-winner) | The owner rejected the sketch for looking pixelly, and a lattice shows as steps and right angles however it is blurred. Alternative: lattice plus a distance/blur pass (cheaper, but the grid directions stay visible in the branches) |
| D2 | How it is drawn | closed | Never the particles: each is joined to its parent by a curve that bends through the joints, round-ended, width from how much hangs on it, colour from arrival order; frost gets six faint wide coats as a halo | loop-build | Vector strokes are anti-aliased at any zoom. Alternatives: soft discs (reads as beads, the primitive), offscreen blur (`ctx.filter` is missing in Safari) |
| D3 | What low stickiness does | closed | A walker that touches but does not stick stays put and walks on; it never passes through the cluster | loop-plan (clear-winner) | The task's maths: stick with probability p. Low p fills the gaps (dense), high p leaves thin ferns |
| D4 | Speed | closed | A per-cell "nearest particle is about this far" map lets a walker in open space jump that distance at once; close by it steps one particle width; a step budget bounds the worst case | loop-build | Measured 3 to 4 times faster than fixed coarse grids. One particle width cannot slip between two touching particles |
| D5 | One look or two | closed | Both: Frost is the pattern (thumbnail, default), Lichen is its mode | loop-refine (agent-pick, tie) | Task title names both and offers modes "if both looks are kept". The same algorithm with another seed shape and paint; the Lichen look is the weaker of the two (reported to the orchestrator) |
| D6 | Sliders | closed | Frost: Stickiness 0.1–1 (start 0.3), Crystals 500–4,000 (start 3,400). Lichen: Stickiness 0.08–0.6 (start 0.12), Size 300–1,800 (start 1,500) | loop-build | As the task asks (a = p, b = count). Ranges end where the area is full or the cost passes about 140 ms on the test machine |
| D7 | Grid position and name | closed | After rain rings, before mountain ridges; thumbnail name "Frost on a window", mode name "Lichen on a stone" | loop-build (agent-pick) | Far from the other branching picture; names say what you see, like the other patterns |

## Open

| id | topic | status | options briefly | blocked phase |
|----|-------|--------|-----------------|---------------|

## Log

- 2026-12-27 — D1, D3 closed via loop-refine / loop-plan (clear-winner); D5, D7 agent-pick; D2, D4, D6 via loop-build
