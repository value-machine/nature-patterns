# Brief — App: faster first load

Tasks: "App: faster first load" and "Foundation: poisson-disc: make placeSpacedPoints cheaper" · Lap: temp_job_fast-first-load · Harness: v0.44.0

## Problem

Opening `/` paints every thumbnail inside one mount pass, warm-up steps of both simulations included, so the page does not answer until all are done.

## Success check

Nothing is painted before a thumbnail comes near view; then one thumbnail per turn with room between, until each is drawn. `placeSpacedPoints` returns the same points as the plain rule, in less time.

## Owner test

app — open the preview on a phone: the page scrolls and answers at once while the pictures fill in.

## In scope

- Turn queue, near-view trigger, simulation warm-up in slices sized to the device, own simulation copy for thumbnails.
- `placeSpacedPoints`: neighbour test without allocation, map of taken ground.

## Out of scope

- Will NOT do: slice the stage's own warm-up (choosing a simulation before its thumbnail is drawn, or pressing a preset, still warms up at once) — deferred.
- Will NOT touch: grid filters, the selection hook, `src/config/app-tasks.json`.

## Edges

| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| nature-patterns | mount effect → paint each thumbnail | `usePatternThumbnail`, renderer | ride |
| poisson-disc | dart throwing, array per test | `placeSpacedPoints` | ride |

## Size

S — one feature area and one nested feature.

## Plan

Acceptance tests: `thumbnail-painting/api/thumbnailPainting.test.ts`, `poisson-disc/api/poissonDiscPlacement.test.ts`.

1. Placement: same points, cheaper — gate: tests, comparison with the old file. Done.
2. Thumbnails: queue, observer, sliced warm-up — gate: tests, browser measurement at 400 and 1280 px. Done.
