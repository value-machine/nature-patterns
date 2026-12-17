# Branches, roots, river arms (`recursive-branching`)

## Purpose

One processor pattern of the nature-patterns playground: things that are placed or grown and need to know about each other, so they are made one after another, once.

## Structure

- `api/recursiveBranchingPattern.ts` — the algorithm (`growBranches({ width, height, forkDegrees, shrink, random })` returns `[x1, y1, x2, y2, thickness, depth][]`), the drawing used in the app, slider specs and texts.
- `api/recursiveBranchingPattern.test.ts` — checks the maths.

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/services/seededRandom` — repeatable random numbers.

## Copy it into a game

Press **Show the real code → Copy code** in the app: you get this module's TypeScript plus the seeded random helper it imports. Keep `growBranches` and drop the `draw` part: in a game you place meshes or sprites at the returned positions instead of painting a canvas. It has no browser or WebGL dependency, so it also runs in a worker or on a server.

### Bake once or run every frame?

Run once per tree, root system or river delta. Each segment becomes a tapered cylinder, a line or a river channel; `depth` tells you where to put leaves (the deepest pieces).
