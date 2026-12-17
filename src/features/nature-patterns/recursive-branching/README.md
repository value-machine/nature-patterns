# Branches, roots, river arms (`recursive-branching`)

## Purpose

One processor pattern of the nature-patterns playground: things that are placed or grown and need to know about each other, so they are made one after another, once.

## Structure

- `api/branchGrowth.ts` — the algorithm, with no imports so it copies as it is: `growBranches({ width, height, forkDegrees, shrink, random })` returns `[x1, y1, x2, y2, thickness, depth][]`.
- `api/branchGrowth.test.ts` — checks the maths.
- `api/recursiveBranchingPattern.ts` — the drawing used in the app, slider specs, texts and what the copy button adds (`copy`).

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/services/seededRandom` — repeatable random numbers.

## Copy it into a game

Open **Copy the maths for your own project** in the app and press **Copy the maths**: you get plain TypeScript with no imports — the algorithm file (`api/branchGrowth.ts`), the seeded random helper when it needs one, the sliders as named constants as you set them, and a `growTree(width, height)` function that returns the same pieces the app draws (a test checks this). In a game you place meshes or sprites at the returned positions instead of painting a canvas. It has no browser or WebGL dependency, so it also runs in a worker or on a server.

### Bake once or run every frame?

Run once per tree, root system or river delta. Each segment becomes a tapered cylinder, a line or a river channel; `depth` tells you where to put leaves (the deepest pieces).
