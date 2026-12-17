# Brief — lsystem-branching

## Problem

The branching pattern only grows one shape: a binary fork in 2D. Game makers who want bushes and trees need a grammar they can edit, branches that taper, and the positions and orientations of leaves so they can instance leaf meshes. Owner-approved backlog task "L-system trees and bushes for the branching pattern" (method learned from jysandy's procedural-trees post; our own code and our own grammars, the source has no licence).

## Success check

On the branching pattern a mode switch offers Fork / Bush / Tree. Bush and Tree are grown by a bracketed L-system with a 3D turtle (F, + −, & ^ pitch, / \ roll, [ ], L leaf), branch radius tapers along and at every branch, and each `L` records a leaf mount (position, heading, up, size). Sliders: turn angle and generations. "Copy the maths" for Bush or Tree gives standalone TypeScript whose `growLSystemBush` / `growLSystemTree(width, height)` (the Fork mode already exports `growTree`) returns exactly what the app draws, including the leaf list. Fork mode is unchanged. Gates: lint, type-check, arch:check, validate:structure, tests, build.

## Owner test

`app`: on the preview, open the branching thumbnail, switch modes, move the sliders, copy the maths of Tree.

## In scope

- `recursive-branching/api/lsystemGrowth.ts` (algorithm, no imports, with the two grammars) + test; `recursive-branching/api/lsystemPlantPatterns.ts` (Bush and Tree as modes).
- A generic "modes" seam: optional `modeLabel` / `modes` on a pattern; catalog lookup over modes; playground keeps values per mode and highlights the parent thumbnail; a mode switch in the controls.
- Tests that iterate patterns also iterate modes (export equality, slider ranges, constant names).
- READMEs: `recursive-branching`, `nature-patterns`.

## Out of scope

- Will NOT change the fork algorithm (`branchGrowth.ts`) or its sliders.
- Will NOT render real 3D (WebGL meshes): the 3D turtle is drawn as an orthographic side view on the 2D canvas.
- Will NOT add a grammar editor in the UI; game makers edit the grammar in the copied code.
- Will NOT touch the `NATURE_PATTERNS` list order, the thumbnail count, or `src/config/app-tasks.json`.

## Edges

| Area | Ride / new | Note |
|---|---|---|
| `nature-patterns/types` | ride | two optional fields on `PatternBase` |
| `nature-patterns/services/patternCatalog.ts` | ride | `SELECTABLE_PATTERNS`, `findPattern`, `findPatternGroup` |
| `nature-patterns/hooks/usePatternPlayground.ts` | ride | start values include modes; `group` for the grid |
| `nature-patterns/components/PatternControls.tsx`, `NaturePatternsView.tsx` | ride | mode switch, grid highlight |
| `nature-patterns/recursive-branching/` | ride + new files | the L-system |
| `pattern-export` | ride (tests only) | export already works per `CpuPattern` |

Generality: the modes seam is generic (any pattern may get modes); first consumer is branching.

## Size

S — one feature area (nature-patterns and its nested pattern feature), no data, no new dependency.

Claim check: 6 confirmed, 0 refuted (read-only subagent). Added from it: the grid highlight needs the group id; Tree's copy entry renamed to avoid the Fork's `growTree`.

## Plan

Acceptance test: `recursive-branching/api/lsystemGrowth.test.ts` (grammar rewriting, taper, leaf mounts, fit) and the existing export test running over modes (copied `growLSystemBush`/`growLSystemTree` equal `make`).

1. Algorithm `lsystemGrowth.ts`: `rewrite(grammar, generations, random)` with stochastic rules and a symbol cap; `growPlant({ grammar, width, height, turnDegrees, generations, random })` runs the 3D turtle (heading/left/up), tapers radius per F and per `[`, shrinks length per `[`, droops by the grammar's gravity, records `StemPiece` (from, to, radii, depth) and `LeafMount` (position, heading, up, size), then scales and centres to fit `width × height` (y up, base at origin). Exports `BUSH_GRAMMAR`, `TREE_GRAMMAR`. Gate: unit tests.
2. Patterns `lsystemPlantPatterns.ts`: `lsystemBushPattern`, `lsystemTreePattern` (sliders "Turn angle (°)", "Generations"; texts; copy with `growBush`/`growTree`; draw: side view, painter-sorted by depth, leaves as oriented ellipses). Attach as `modes` of `recursiveBranchingPattern` with `modeLabel: "Fork"`. Gate: export test.
3. Seam: types, catalog, playground, controls, view. Gate: type-check, lint, catalog test.
4. READMEs, full gates, browser check at 1200 px and 400 px.

## Check summary

- Gates: `lint` (0 errors, no new warnings), `type-check`, `arch:check`, `validate:structure`, `validate:feature-size`, `vitest` (107 passed).
- Browser at 1200 px and 400 px: Fork / Bush / Tree switch, both plants drawn, no console errors, no horizontal scroll.
