# Decisions — lsystem-branching

Job: `temp_job_lsystem-branching`
Updated: 2026-12-17

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D1 | How bush/tree differ from presets | closed | Modes (each a full pattern with own sliders, texts and copy), not presets | loop-refine | Presets only set the two slider values; a grammar is more than two numbers. Alternatives: extra preset fields (would leak grammar into every consumer), separate thumbnails (owner asked to extend the existing pattern). |
| D2 | 2D or 3D turtle | closed | 3D turtle (pitch, roll) drawn as an orthographic side view | loop-refine | Task asks pitch/roll; games instance leaves in 3D. Real 3D rendering stays out of scope. |
| D3 | Coordinates of the copied plant | closed | y up, base of the trunk at the origin, scaled to fit `width × height` | loop-plan | Game-friendly; keeps the `(width, height)` copy contract the other CPU patterns use. |
| D4 | Roll between side branches | closed | Golden angle 137.5°, fixed (not a slider) | loop-plan | Same reason as the phyllotaxis pattern: branches avoid shading each other. |
| D5 | Fork mode | closed | Unchanged; it stays the pattern's own (first) mode | loop-refine | Owner: "extend" the existing pattern. |

## Open

| id | topic | status | options briefly | blocked phase |
|----|-------|--------|-----------------|---------------|

## Log

- 2026-12-17 — D1, D2, D5 closed via loop-refine (clear-winner); D3, D4 via loop-plan (agent-pick)
