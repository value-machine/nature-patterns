# Trees that keep their distance (`poisson-disc`)

## Purpose

One processor pattern of the nature-patterns playground: things that are placed or grown and need to know about each other, so they are made one after another, once.

Shown under **Plants** in the grid filter (`subject: "plants"`).

## Structure

- `api/poissonDiscPlacement.ts` — the algorithm, with no imports so it copies as it is: `placeSpacedPoints({ width, height, gap, vary, random })` returns `[x, y, radius][]`.
- The cell grid inside it (`createNeighbourGrid`) has a twin in `diffusion-aggregation/api/aggregateGrowth.ts` (`createTouchGrid`): both files copy without imports, so each keeps its own; a third one should be shared.
- `api/poissonDiscPlacement.test.ts` — checks the maths.
- `api/poissonDiscPattern.ts` — the drawing used in the app, slider specs, texts and what the copy button adds (`copy`).

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/services/seededRandom` — repeatable random numbers.

## Copy it into a game

Open **Copy the maths for your own project** in the app and press **Copy the maths**: you get plain TypeScript with no imports — the algorithm file (`api/poissonDiscPlacement.ts`), the seeded random helper when it needs one, the sliders as named constants as you set them, and a `placeTrees(width, height)` function that returns the same pieces the app draws (a test checks this). In a game you place meshes or sprites at the returned positions instead of painting a canvas. It has no browser or WebGL dependency, so it also runs in a worker or on a server.

### Bake once or run every frame?

Run once per area as the world loads (well under 1 ms for a screen at the start values, up to about 2.5 ms with the smallest room), ideally in a worker. Place tree, rock or bush meshes at the points. `vary` with `latticeNoise` lets ground quality change the room per tree: swap in your own moisture or slope map.
