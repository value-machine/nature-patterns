# Decisions — snowflake-pattern

Job: `temp_job_snowflake-pattern`
Updated: 2026-12-27

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D0 | Add the pattern | closed | Reiter crystal, sliders humidity + freezing speed, GPU simulation mechanism | owner (backlog, via orchestrator) | Task description holds the maths |
| D1 | Exact rule in one pass | closed | Each cell reads its two rings (19 texels) so the neighbours' receptive state is exact | loop-plan (clear winner) | Alternative: store last step's receptive flag (7 reads) — one step late, no longer Reiter's rule |
| D2 | Precision in half floats | closed | Water = red + green: red in steps of 1/1024, green the remainder | loop-plan (clear winner) | Half floats alone step by 0.0005 near 1, coarser than the smallest freezing speed (0.0001). Alternative: `RGBA32F` — needs a renderer change and fails on phones without float render/filter support. Step counts match a 64-bit CPU run (2,621 vs 2,640 ± 20) |
| D3 | Edge of the grid | closed | Hexagonal rim (124 cells from the centre) held at humidity; when the arm along +q is 2 cells from it, everything rests 720 steps (4 s at 60 fps), then starts again | loop-plan (agent-pick, true tie hold vs restart) | Restart keeps the growth visible, which is what the owner picked; the rest shows the finished crystal. Counter lives in the corner texel, so the copy carries the cycle too |
| D4 | Slider move | closed | Starts the crystal again: the corner texel remembers the sliders it grew with, the step shader reseeds when they differ | loop-plan (clear winner) | Changing humidity mid-growth mixes two crystals. In-shader, so no stage or playground change and the three.js copy behaves the same. While paused nothing changes until Play (as reaction-diffusion) |
| D5 | Second slider's scale | closed | Slider 0–1, γ = 0.0001 · 16^B | loop-plan (clear winner) | Log scale per the task; a 0–1 slider needs no new number format |
| D6 | Start state | closed | All zeros; the first step seeds it from the sliders | loop-plan (clear winner) | `initialState()` gets no slider values; a seeded β would be wrong after the first slider move |
| D7 | Warm-up and thumbnail | closed | 1,800 steps: the start values finish at about 1,440, so the thumbnail and the first stage picture show the finished crystal, which starts again about 2 s after Play | loop-plan (clear winner) | Reduced-motion visitors (paused) see a whole crystal, not one dot |
| D8 | Grid size | closed | 256 × 256 | loop-plan (clear winner) | 512 needs 8× the warm-up work and its one-cell branches fall under a pixel on a phone |
| D9 | Shading | closed | Ice edge from the continuous water value blended over the three nearest cells and softened by one pixel; brightness from slope and thickness; air slightly lighter where vapour is left | loop-build | Owner taste: no hard on/off cells, no painted noise |
| D10 | Name of the second slider | closed | "Thickening" (constant `THICKENING`) | loop-check | The task called γ freezing speed; a CPU replica showed the arms arrive in nearly the same number of steps at both ends (1,440 vs 1,327 at humidity 0.5) while the ice share goes from 21 % to 31 % |
| D11 | Orientation and size | closed | One arm upright, 280 cells per unit (crystal 0.87 of the height, 0.75 of it wide) | loop-check | With an arm lying flat at 262 the tips were cut on a stage narrower than 0.93 of its height (the desktop stage at 1024 px wide is about 0.83) |

## Log

- 2026-12-27 — D0 by the owner before the lap; D1–D8 closed via loop-plan (clear-winner, D3 agent-pick); D9 via loop-build; D10–D11 via loop-check (review findings)
