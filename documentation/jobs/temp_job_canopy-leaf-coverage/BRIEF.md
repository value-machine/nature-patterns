# Brief — Forest canopy, Leaves mode: leaves should be the crown, not a layer on top

Task: Forest canopy, Leaves mode: leaves should be the crown, not a layer on top · Lap: temp_job_canopy-leaf-coverage · Harness: v0.44.0

## Problem

In the Leaves mode of the canopy the owner sees the leaves as a layer on top of a smooth shape: the lobed crown surface shows between leaves and, most of all, along the rim where a crown borders a gap.

## Success check

In the Leaves mode at 824 × 889 no smooth crown surface is drawn (the shader has no lobed crown; what shows between leaves stays inside the leaf outline), the moving-frame flicker count stays 0 at the start values, the software-renderer time is not above the old code's in the same run, and the Clumps and Sub-clumps pictures are identical to before, byte for byte.

## Owner test

app — open the canopy in the preview, Leaves mode: crowns read as heaps of leaves, the outline at gaps is leaves, no smooth lobes; move Leaf size; check Clumps and Sub-clumps look as before.

## In scope

- `crown-canopy/api/crownCanopyPattern.ts`: the lobed crown surface removed; a smaller, quieter crown inside in its place; leaves allowed a little outside their crown.
- Texts of the mode, the cost figure, `crown-canopy/README.md`, one test file beside the code.

## Out of scope

- Will NOT do: dome crowns, tree sprites, painted noise texture — rejected by the owner.
- Will NOT do: a third leaf grid or any new layer — the fix is reductive.
- Will NOT touch: `canopyGlsl.ts`, `clumpCanopyPatterns.ts` (Clumps and Sub-clumps unchanged), the renderer, sliders, presets, `src/config/app-tasks.json`.

## Edges

| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| `nature-patterns/crown-canopy/` | `col` lays nine lobed crowns (`layLobedCrown`), then two leaf grids (`layLeaves`); a leaf exists when its middle is within 1.08 radii of a plain dome, while the lobed surface reaches up to 1.31 radii | `layLobedCrown`, the owner test in `layLeaves`, `col` | ride |
| `crown-canopy/api/` tests | none yet; `poisson-disc/api/` holds tests beside its code | `crownCanopyPattern.test.ts` | ride |

Overrun rule (skill-loop D51): a diff that touches a feature area **not** in this table stops the lap.

## Foundation signals

- none met. Absorbed: none.

## Size

S — one module of one feature, its README and one test file; no new mechanism.
Cut into laps: none.

## Decisions

DECISIONS.md rows D1–D5.
Claim check: 2 confirmed inline (both rows read in the code and seen in a browser at 824 × 889 and at twice that) · 0 refuted · no subagent: the brief's only claims are about the one function this lap rewrites.

## Plan

Acceptance test: `src/features/nature-patterns/crown-canopy/api/crownCanopyPattern.test.ts` (no lobed crown in the shader; stated cost not above the v0.44.0 figure). The look, flicker and cost are a browser script (Vitest has no WebGL): the app's own shader strings rendered in headless Chromium; 40 frames 1/60 s apart, pixels whose brightness jumps by more than 40/255 and straight back; best of three runs of six frames, old and new code in the same run.

Conflict & compliance: `architecture` § Layer consistency (the request's assumption checked in the browser: the under-surface does show, because it is wider than the leaf field — fixed at the cause, not painted over), § Performance cost risk (measured before and after), `debugging` § Reductive strategy (a function removed, a smaller one in its place), `code-style` § Naming (`layCrownInside` named for what it draws), `file-placement` (feature README staged with the code). No new package, no protected file.

| Phase | Goal | Gate | Status |
|---|---|---|---|
| 1 | See where the surface shows; remove it; fill between leaves without an outline | pictures before/after, flicker count, timing | Done |
| 2 | Texts, cost figure, README, test | `type-check`, `lint`, tests, `validate:feature-docs:strict`, `validate:structure` | Done |

### Notes during development

- Where it showed: the lobed surface reached up to 1.31 crown radii (lobes 13 % + 7 %, noise 11 %), leaves only to 1.08, so smooth lobes stuck out into every gap; inside a crown the two leaf grids cover about five sixths, and the smooth shaded surface filled the rest.
- Timing differs by about 5 % between runs on the cloud machine; old and new were timed alternately.
- With Leaf size at its smallest (0.6) the flicker count is 0.1 pixels per frame (old code 0); at the start values and at 1.6 it is 0.
