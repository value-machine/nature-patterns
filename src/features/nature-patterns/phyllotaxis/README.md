# Seed heads and leaf rosettes (`phyllotaxis`)

## Purpose

One processor pattern of the nature-patterns playground: things that are placed or grown and need to know about each other, so they are made one after another, once.

## Structure

- `api/phyllotaxisPattern.ts` — the algorithm (`placeLeaves(count, turnDegrees, maxRadius)` returns `[radius, angle, age][]`), the drawing used in the app, slider specs and texts.
- `api/phyllotaxisPattern.test.ts` — checks the maths.

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).

## Copy it into a game

Press **Show the real code → Copy code** in the app: you get this module's TypeScript. Keep `placeLeaves` and drop the `draw` part: in a game you place meshes or sprites at the returned positions instead of painting a canvas. It has no browser or WebGL dependency, so it also runs in a worker or on a server.

### Bake once or run every frame?

Run once when you build the plant or group; it is a few multiplications per leaf. Use radius and angle to place leaf meshes, seeds, or members of a herd around a centre.
