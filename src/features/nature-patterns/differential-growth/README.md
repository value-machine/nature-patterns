# Coral folds, lettuce edges (`differential-growth`)

## Purpose

One processor pattern of the nature-patterns playground: a closed line that keeps getting longer in the same room, so it buckles into folds (differential growth). Drawn as one filled body with a lighter rim on a dark ground.

Shown under **Animals** in the grid filter (`subject: "animals"`).

## Structure

- `api/differentialGrowth.ts` — the algorithm (its one import, `cell-buckets/api/cellBuckets`, is put in front of it by the copy button): `growLoopOnce(points, { radius, maxPoints, width, height, random })` returns the loop one step later; `growFoldedLoop({ width, height, radius, growth, random })` grows a small ring and returns `{ points, radius }` (`points` is `[x0, y0, x1, y1, …]`, closed).
- `api/differentialGrowth.test.ts` — checks the maths: the pull toward neighbours, the push, the splits, the point cap, and that a grown loop never crosses itself or reaches the edge.
- `api/differentialGrowthPattern.ts` — the drawing used in the app, slider specs, texts and what the copy button adds (`copy`).

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/services/seededRandom` — repeatable random numbers.
- `@/features/nature-patterns/cell-buckets/api/cellBuckets` — sorts points into grid cells.

## Copy it into a game

Open **Copy the maths for your own project** in the app and press **Copy the maths**: you get plain TypeScript with no imports — the algorithm file, the grid and seeded random helpers, the sliders as named constants as you set them, and a `growCoral(width, height)` function that returns the same loop the app draws (a test checks this). In a game you fill the loop as a shape, extrude it into a wall or a ruffled rim, or place things along it. It has no browser or WebGL dependency, so it also runs in a worker or on a server.

### Bake once or run every frame?

Bake once. A loop has at most 1,500 points (`MAX_LOOP_POINTS`); growing it fully took 12 to 48 thousandths of a second in Node on this lap's cloud machine (measured, v0.44.0: 12 at the widest folds, 48 at the narrowest; 26 to 35 in Chromium at the start values), and the app shows the time on the visitor's own device. One step costs about as much as the loop has points, thanks to the grid, so to show the growth as an animation call `growLoopOnce` a few times per frame instead of regrowing.

## Decisions

- The numbers of the method (pull 0.45, push 0.09 · width · (1 − d / width), split above 0.55 of the width) follow the source the owner picked (inconvergent, "Shepherding random growth"). The chance of a random split is 0.015 per edge and step: at the "rare" 0.0015 first tried, growth stalled near 200 points (lap coral-folds-pattern D3).
- Growth is a slider, not an animation: processor patterns are made once per slider change, and the same seed makes a lower Growth an earlier moment of the same loop (D2).
- Full growth aims at folds over about half the canvas (2.6 points per canvas area / width²), capped at 1,500 points for phones; narrow folds therefore stay a smaller body (D4).
- The rim shading is many thin see-through strokes clipped to the body, not a few bands and not a texture: no band edges, nothing that repeats (D5).
