# Frost on a window, lichen on a stone (`diffusion-aggregation`)

## Purpose

One processor pattern of the nature-patterns playground: diffusion-limited aggregation (Witten & Sander 1981). Random walkers wander one at a time and stick where they first touch the cluster, which grows branches by itself. Two modes on a switch above the sliders: **Frost** (grows up from the bottom edge) and **Lichen** (grows out from one seed in the middle).

Shown under **Ice** in the grid filter (`subject: "ice"`).

## Structure

- `api/aggregateGrowth.ts` — the algorithm, with no imports so it copies as it is: `growAggregate({ width, height, from, count, radius, stickiness, random, maxSteps? })` returns `{ radius, particles }`, each particle `[x, y, parent]` in arrival order; `countDescendants(particles)` gives how much hangs on each particle (1 at a tip).
- `api/aggregateGrowth.test.ts` — checks the maths: exact touching, no overlap, bounds, denser at low stickiness, the three stops, repeatability.
- `api/aggregatePainting.ts` — `paintAggregate(ctx, aggregate, coats)`: paints a cluster as smooth round-ended curves through the joints, one pass per coat (halo, body, shadow).
- `api/diffusionAggregationPattern.ts` — the Frost mode as used in the app (drawing, sliders, texts, `copy` with `growFrost`); lists Lichen as its mode.
- `api/lichenAggregationPattern.ts` — the Lichen mode (`copy` with `growLichen`).

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/services/seededRandom` — repeatable random numbers.

## Decisions

- Particles are round and placed off any grid: a new one rests exactly one diameter from the particle it touched, at whatever angle it arrived. A grid version shows its cells as steps and right angles (lap frost-lichen-pattern D1).
- The app never draws the particles. It joins each one to its parent with a curve and takes thickness from `countDescendants` and colour from the arrival order, so the picture reads as ice or lichen and stays sharp at any zoom (D2).
- A walker that touches but does not stick stays where it is and walks on; it never passes through ice. Low stickiness therefore fills the gaps (dense), high stickiness leaves thin ferns (D3).
- Speed: every grid cell knows roughly how far the nearest particle is (each new particle stamps its surroundings), so a walker in open space jumps that whole distance at once and only takes steps of one particle width when close. One particle width is too short to slip between two touching particles. `maxSteps` (default 1,500,000) bounds the worst case; inside the app's slider ranges it is never reached (D4).
- Lichen is kept as a mode of Frost, not a pattern of its own: the same algorithm with another start shape and paint (D5).
- Slider ranges end where the area is full or one growth passes about 140 ms on a slow machine: Frost stickiness 0.1–1 and 500–4,000 crystals, Lichen stickiness 0.08–0.6 and size 300–1,800 (D6).
- Growth also stops when the cluster reaches the top (Frost) or the nearest side (Lichen), so the top of the size slider can do nothing at high stickiness: the area is full.

## Copy it into a game

Open **Copy the maths for your own project** in the app and press **Copy the maths**: you get plain TypeScript with no imports — the algorithm file, the seeded random helper, the sliders as named constants as you set them, and `growFrost(width, height)` or `growLichen(width, height)`, which returns the same cluster the app draws (a test checks this). It has no browser or WebGL dependency, so it also runs in a worker or on a server.

Drawing is yours: join each particle to `particles[parent]` (a line, a curve, a tube mesh), with width from `countDescendants`. Because particles are in arrival order, showing only the first `n` and raising `n` over time animates the growth with no further maths.

### Bake once or run every frame?

Once. Measured with `performance.now()` around `make` in headless Chromium on a 4-core cloud machine without a graphics chip, stage 621 × 640 px, five runs each: Frost at its start values 43–93 ms, at its slowest corner (stickiness 0.1, 4,000 crystals) 108–139 ms, at stickiness 1 about 29 ms; Lichen 41–48 ms at its start values and 58–70 ms at its slowest. Low stickiness is what costs: a walker that slips keeps walking. Grow it at load time or in a worker, then bake the drawing into a texture. The app shows the time on the visitor's own device.
