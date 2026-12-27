# Brief — Foundation: wind-waves shows an estimated cost as if measured

Task: Foundation: wind-waves shows an estimated cost as if measured · Lap: temp_job_waves-cost-note · Harness: v0.44.0

## Problem

`windWavesPattern.gpuMs` (0.7) is an estimate per its own code comment and lap wind-waves-pattern D4, but the app prints the standard sentence, which reads as measured on the reference chip.

## Success check

`describePatternCost(wind-waves)` says the figure is an estimate, names the software renderer and the comparison it was made from, and says what was not measured. Every other GPU pattern without a recorded estimate keeps the standard sentence. No shader string changes.

## Owner test

none — a text-only change of one cost line; the sentence is pinned by a unit test.

## In scope

- `wind-waves/api/windWavesPattern.ts`: `costNote`, worded like `estimateCanopyCost` in `crown-canopy`.
- `wind-waves/README.md`, one test in `services/patternCatalog.test.ts`.
- A check of every other pattern for the same mismatch.

## Out of scope

- Will NOT touch: any GLSL, slider, preset, the renderer, `src/config/app-tasks.json`.
- Will NOT do: measure on a real chip (not reachable from a cloud session).

## Edges

| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| `nature-patterns/wind-waves/` | bare `gpuMs: 0.7`, standard sentence | `costNote` on the pattern | ride |
| `nature-patterns/services/` tests | `describePatternCost` tests | one more case | ride |

## Size

XS — one field on one pattern, its README, one test.

## Decisions

- D1 (loop-plan, clear-winner): the sentence gives all three software-renderer ratios of wind-waves-pattern D4 (4.8× caustics, 1.9× ridges, 2.7× domain warp), the costs they imply (1.5, 0.6, 0.8) and says 0.7 is a pick from that range. The measured costs of the three yardsticks are read from their patterns, not retyped. Alternative: only "an estimate" without the how — the task asks for how it was made.
- D2 (code-style F2): second copy of the estimate wording (first: `estimateCanopyCost`). Left as a copy with a marker naming the other; a third estimate extracts it.

## Mismatch check of the other patterns

Searched every pattern module, README and lap decision for a cost called estimated or not measured.

- `wind-waves` — estimate shown as measured. Fixed here.
- `crown-canopy` (3 modes) — estimates, already say so (`costNote`, lap jungle-canopy D6).
- `caustics`, `curl-flow`, `domain-warp`, `fractal-clouds`, `rain-rings`, `reaction-diffusion`, `ridged-mountains`, `sand-ripples`, `voronoi-cracks` — no source calls their figure an estimate; standard sentence kept.
- CPU patterns — timed live on the visitor's device; no stated figure.

## Plan

Acceptance test: `src/features/nature-patterns/services/patternCatalog.test.ts` — "should say the figure is an estimate and how it was made when the waves pattern is shown".

| Phase | Goal | Gate | Status |
|---|---|---|---|
| 1 | `costNote`, README, test | `type-check`, `lint`, tests, `arch:check`, `validate:structure`, `validate:feature-docs` | Done |
