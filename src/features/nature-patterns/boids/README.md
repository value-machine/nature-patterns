# Flock of birds, school of fish (`boids`)

## Purpose

One processor pattern of the nature-patterns playground, and the first that keeps moving: a murmuration of up to 5,000 starlings at dusk. Each bird follows three rules (separation, alignment, cohesion) toward the birds it sees, in three dimensions. Toolbox map row: "Boids".

Shown under **Animals** in the grid filter (`subject: "animals"`).

## Structure

- `api/boidsFlight.ts` — the algorithm: `createFlock({ count, spacing, unrest, random })` gives a flock in full flight; `flyFlock(flock, { spacing, unrest }, seconds)` moves it on, in place; `birdsForArea(width, height)` picks a number of birds. Its one import, `cell-buckets/api/cellBuckets`, is put in front of it by the copy button.
- `api/boidsFlight.test.ts` — the three rules on pairs of birds, sight, the grid, staying together, speed, repeatability.
- `api/boidsPattern.ts` — sky, hills and birds as drawn in the app, slider specs, texts, `copy` and `motion`.

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/cell-buckets/api/cellBuckets` — sorts birds into grid cells.
- `@/features/nature-patterns/services/seededRandom` — repeatable random numbers.

## Copy it into a game

Open **Copy the maths for your own project** in the app and press **Copy the maths**: plain TypeScript with no imports. Call `createBirds(width, height)` once and `moveBirds(flock, seconds)` every frame. `flock.position`, `flock.velocity` and `flock.lean` are flat arrays in metres (x, y, z per bird, y up): set an instanced mesh from them, point each bird along its velocity and tilt its wings by `lean`. No browser dependency, so it also runs in a worker.

### Cost

Every frame, on the processor. Measured in Node on this lap's cloud machine: 4.9 thousandths of a second per step for 3,800 birds (a laptop-sized stage), 3.2 for 2,500 (a phone-sized one). In Chromium on the same machine, with three pages running at once, 5 to 7, and 190 to 390 to get a flock going. The app shows the step time on the visitor's own device; drawing comes on top and is not in that figure. No phone was measured.

## Decisions

- Three dimensions, drawn from one side: the dark bands and folds come from looking through more birds, not from shading (lap bird-flock D3).
- A bird looks around every third step and keeps to what it saw in between; a third of the flock looks per step, so no frame is heavier than another (D4).
- Besides the three rules the flock is drawn to a wandering place and carried by slowly turning air. With the three rules alone it is one round ball (D5).
- Each bird is drawn as a small swept wing at its true tilt, so it thins out edge-on and shows its wing when it banks (D3).
- Sliders steer the running flock; they do not start it again (D2).
