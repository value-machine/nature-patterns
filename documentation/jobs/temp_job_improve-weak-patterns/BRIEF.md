# Brief — Better versions of the weakest patterns

Task: from the orchestrator (no backlog row) · Lap: temp_job_improve-weak-patterns · Harness: v0.44.0

## Problem

Three older patterns read as the primitive they are built from. **Mountain ridges:** ranges follow the square noise grid, and the coast is stepped. **Trees that keep their distance:** every crown is the same cog shape on a flat brown ground. **Rain rings:** drops look like fat bubbles over square blotches.

## Success check

At the start values and both ends of each slider, at 824 × 889 and 400 × 440: no square ranges or stepped coast; no two crowns alike; several fine rings per drop. Ids, sliders, ranges and start values unchanged. A cost that is no longer measured says so in the app.

## Owner test

app — the three patterns, preview against the live site.

## In scope

- The three pattern modules, their READMEs and tests; one function in `estimated-cost`.
- `wind-waves`: the yardstick in its cost sentence only, because it read the ridges' figure.

## Out of scope

- Will NOT touch: the look or values of `wind-waves`, or any file of `crown-canopy`, `fourier-leaf`, `snowflake-growth`, `differential-growth`, `shell-growth`, `recursive-branching`; `src/config/app-tasks.json`.

## Edges

| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| `ridged-mountains`, `rain-rings` | GLSL `col` | same | ride |
| `poisson-disc` | `draw` paints cogs | `api/treeCrownPainting.ts` | new file |
| `estimated-cost` | scales and words estimates | `estimateReworkedCost` | ride |
| `wind-waves` | cost sentence reads `ridgedMountainsPattern.gpuMs` | `FIRST_RIDGES_GPU_MS` | ride |

## Size

S. Claim check: read inline in the code and seen in the browser; no subagent.

## Plan

Acceptance tests: `estimated-cost/api/estimatedCost.test.ts` and `wind-waves/api/windWavesPattern.test.ts` (cost sentences), `poisson-disc/api/treeCrownPainting.test.ts` (trees differ, repeat, stay in place). Look, flicker and cost by browser script: Vitest has no WebGL.

| Phase | Goal | Gate | Status |
|---|---|---|---|
| 1 | Pictures of every pattern and mode, ranking | contact sheets | Done |
| 2 | Rework the three | pictures, flicker count, timing | Done |
| 3 | Cost sentences, READMEs, tests | tooling gate list | Done |
