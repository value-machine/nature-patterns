# Decisions — wind-waves-pattern

Job: `temp_job_wind-waves-pattern`
Updated: 2026-12-17

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D0 | Add the pattern | closed | Yes, technique from the gradient-water post / GPU Gems ch. 1 | owner (backlog, via orchestrator) | Own GLSL from the formulas; no code from the unlicensed repo |
| D1 | View | closed | Top-down height field shaded with a fixed oblique eye and sun | loop-refine (clear winner) | The renderer draws `col(p)` per pixel in metres; a 3D mesh would need a new renderer |
| D2 | Sliders | closed | A = crest sharpness (scales the 16 in the sharpness formula), B = wind spread (σ of the direction spread) | loop-refine | Task names both; the renderer has two slider slots |
| D3 | Random directions | closed | Hash of the wave index, turned Gaussian (Box–Muller), so GLSL needs no array | loop-plan | Same picture live and copied |
| D6 | Pattern count in copy; lone 13th tile | closed | No count in any copy ("Patterns from nature"); grid left as is | orchestrator | More patterns are coming; the vision treats twelve as the first version's size. Tests keep exact counts |
| D7 | Default sliders | closed | Crest sharpness 24, wind spread 0.73 (also the thumbnail) | owner (Change verdict, round 2, via orchestrator) | "Looks more like waves"; replaces the post's 16 / 0.2. Presets unchanged |


## Build notes

| id | topic | choice | source | notes |
|----|-------|--------|--------|-------|
| D4 | Cost figure | 0.7 ms, marked estimated | loop-build | The reference GPU (RX 6600M) is not reachable from the cloud session; SwiftShader timing at 824 × 889 put it at 4.8× caustics, 1.9× ridges, 2.7× domain warp |
| D5 | Top-down shading | eye at (0, −1.7, 1), span 16 m, glow ∝ (h / Σ2a)² | loop-build | Straight-down eye made the shallow slopes invisible (silk look); per-wave phase from a hash so crests don't all meet at the origin |
