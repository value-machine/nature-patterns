# Decisions — sea-shell-pattern

Job: `temp_job_sea-shell-pattern`
Updated: 2026-12-27

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D1 | Harness shape | closed | Processor pattern (`CpuPattern`), made once | loop-refine (agent-pick, tie) | Alternative: a GPU pattern whose simulation texture scrolls the pigment so the shell grows on screen. Lost because its cost could only be an estimate here (software renderer), the copied code would need a two-texture simulation in the game, and a third copy of the estimate wording would force an extraction that collides with the parallel pattern laps. The task itself says the pigment is cheap enough for the processor. Cost: the shell does not animate |
| D2 | Where the picture is painted | closed | In the algorithm file, into an RGBA array on the shell (`paintShell`), inside `make`; `draw` only puts it on the canvas | loop-plan (clear-winner) | The cost shown is then the whole cost, the copied code gives a finished texture, and the picture is testable without a canvas. Alternative: paint in `draw` like `phyllotaxis` (cost shown would leave out nine tenths of the work) |
| D3 | Sliders | closed | A = widening per turn (Raup's W, 1.6–4.5, start 3); B = stripes per turn (6–40, start 16) | loop-refine (clear-winner) | The task's own examples (coil tightness, stripe rhythm). B changes how many time steps pass per growth line, so the same pigment history is sampled finer or coarser and the picture changes smoothly |
| D4 | Pigment equations | closed | Fowler, Meinhardt & Prusinkiewicz 1992 eq. 9 without inhibitor spread and base inhibitor production: base production inside the bracket, divided by the inhibitor | loop-plan | The task's from-memory form added the base production undivided; a research subagent read the paper and Meinhardt's BASIC programs. The book's eq. 2.1 itself was not opened |
| D5 | Constants | closed | μ = ρ = 0.08, ν = 0.03, D = 0.08, ρ₀ = 0.05, κ = 0.2 | loop-build | The task's "wavy bands" set (ν 0.02, ρ₀ 0.01, κ 0.1) gave thin lines a quarter turn apart; these give stripes about as wide as the gaps |
| D6 | What keeps it from being a pinwheel | closed | Cells run 14 % faster at the rim than at the seam and ±3 % each (seeded); growth lines trail 0.07·across² turns towards the rim | loop-build | Identical cells lock into dead-straight spokes (looked like a beach ball). Both are inside the model, no painted noise (owner taste). A 35 % pace difference gave diagonal chevrons instead of radial stripes |
| D7 | Turns grown | closed | Enough for the innermost to be about a fortieth of the lip: 3 to 8 | loop-build | A fixed 4 left a blank disc in tight coils |
| D8 | Toolbox map | closed | New row "Growth-line records (shell pigment)" in Growth, made once, weight 1, live; the map counts 55 | loop-refine (clear-winner) | No existing row fits: "Reaction-diffusion" is the 2-D grid with memory and already points at its own pattern |

## Log

- 2026-12-27 — D1–D8 closed in an orchestrated thread (owner away from the thread; ties agent-picked).
