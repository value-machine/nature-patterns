# Seed heads and leaf rosettes (`phyllotaxis`)

## Purpose

One processor pattern of the nature-patterns playground: things that are placed or grown and need to know about each other, so they are made one after another, once.

Shown under **Plants** in the grid filter (`subject: "plants"`).

## Structure

- `api/phyllotaxisPlacement.ts` — the algorithm, with no imports so it copies as it is: `placeLeaves(count, turnDegrees, maxRadius)` returns `[radius, angle, age][]`.
- `api/phyllotaxisPlacement.test.ts` — checks the maths.
- `api/phyllotaxisPattern.ts` — the drawing used in the app, slider specs, texts and what the copy button adds (`copy`).

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).

## Copy it into a game

Open **Copy the maths for your own project** in the app and press **Copy the maths**: you get plain TypeScript with no imports — the algorithm file (`api/phyllotaxisPlacement.ts`), the seeded random helper when it needs one, the sliders as named constants as you set them, and a `placeRosette(width, height)` function that returns the same pieces the app draws (a test checks this). In a game you place meshes or sprites at the returned positions instead of painting a canvas. It has no browser or WebGL dependency, so it also runs in a worker or on a server.

### Bake once or run every frame?

Run once when you build the plant or group; it is a few multiplications per leaf. Use radius and angle to place leaf meshes, seeds, or members of a herd around a centre.
