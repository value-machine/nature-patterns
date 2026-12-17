# Trees that keep their distance (`poisson-disc`)

## Purpose

One processor pattern of the nature-patterns playground: things that are placed or grown and need to know about each other, so they are made one after another, once.

## Structure

- `api/poissonDiscPattern.ts` — the algorithm (`placeSpacedPoints({ width, height, gap, vary, random })` returns `[x, y, radius][]`), the drawing used in the app, slider specs and texts.
- `api/poissonDiscPattern.test.ts` — checks the maths.

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/services/seededRandom` — repeatable random numbers.

## Copy it into a game

Press **Show the real code → Copy code** in the app: you get this module's TypeScript plus the seeded random helper it imports. Keep `placeSpacedPoints` and drop the `draw` part: in a game you place meshes or sprites at the returned positions instead of painting a canvas. It has no browser or WebGL dependency, so it also runs in a worker or on a server.

### Bake once or run every frame?

Run once per area as the world loads (about 1–2 ms for a screen), ideally in a worker. Place tree, rock or bush meshes at the points. `vary` with `latticeNoise` lets ground quality change the room per tree: swap in your own moisture or slope map.
