# Branches, roots, river arms (`recursive-branching`)

## Purpose

One processor pattern of the nature-patterns playground: things that are placed or grown and need to know about each other, so they are made one after another, once. It has three modes on a switch above the sliders: **Fork** (binary forking, 2D), **Bush** and **Tree** (L-system grammars walked by a 3D turtle, drawn from the side).

Shown under **Plants** in the grid filter (`subject: "plants"`).

## Structure

- `api/branchGrowth.ts` — the algorithm, with no imports so it copies as it is: `growBranches({ width, height, forkDegrees, shrink, random })` returns `[x1, y1, x2, y2, thickness, depth][]`.
- `api/branchGrowth.test.ts` — checks the maths.
- `api/recursiveBranchingPattern.ts` — the Fork mode as used in the app (drawing, sliders, texts, `copy`); lists Bush and Tree as its `modes`.
- `api/lsystemGrowth.ts` — the L-system, no imports: `rewrite` (bracketed string rewriting, random choice between rules, symbol cap), `interpret` (3D turtle: `F`, `+ −` turn, `& ^` pitch, `/ \\` roll by the golden angle, `[ ]` branch, `L` leaf), `fitPlant`, `growPlant`; the grammars `BUSH_GRAMMAR` and `TREE_GRAMMAR`. Returns `{ stems, leaves }`: tapered stem pieces (`from`, `to`, `radiusFrom`, `radiusTo`, `depth`) and leaf mounts (`position`, `heading`, `up`, `size`).
- `api/lsystemGrowth.test.ts` — rewriting, taper, branch stack, leaf mounts, fit.
- `api/lsystemPlantPatterns.ts` — the Bush and Tree modes: sliders "Turn angle (°)" and "Generations", texts, side-view drawing (far pieces first and darker), `copy` with `growLSystemBush` / `growLSystemTree`.

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/services/seededRandom` — repeatable random numbers.

## Copy it into a game

Open **Copy the maths for your own project** in the app and press **Copy the maths**: you get plain TypeScript with no imports — the algorithm file (`api/branchGrowth.ts`), the seeded random helper when it needs one, the sliders as named constants as you set them, and a `growTree(width, height)` function that returns the same pieces the app draws (a test checks this). In a game you place meshes or sprites at the returned positions instead of painting a canvas. It has no browser or WebGL dependency, so it also runs in a worker or on a server.

For Bush and Tree you get `lsystemGrowth.ts` with the grammars and `growLSystemBush(width, height)` / `growLSystemTree(width, height)`. The plant is y up with the trunk at the origin, scaled to fit the box. Each `stems` entry is a tapered cylinder; each `leaves` entry is one instance of a leaf mesh: put its origin at `position`, its length axis along `heading`, its face towards `up` (left = up × heading) and scale it by `size`. Edit the grammar (or write your own) for other plants; unknown letters only grow.

### Bake once or run every frame?

Run once per tree, root system or river delta. Each segment becomes a tapered cylinder, a line or a river channel; `depth` tells you where to put leaves (the deepest pieces). L-system plants: grow once per plant; a few generations more multiplies the pieces (the text is capped at 200 000 symbols).

## Decisions

- Bush and Tree are modes, not presets: a grammar is more than two slider values (lap lsystem-branching D1).
- The turtle is 3D (pitch, roll) so leaf mounts are usable in 3D games; the app draws an orthographic side view (D2). Copied plants are y up, trunk at the origin, fitted to `width × height` (D3).
- Side branches roll by the golden angle 137.5°, fixed (D4). Our own grammars, written for this app.
