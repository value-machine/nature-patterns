# Land shaped by rain (`droplet-erosion`)

## Purpose

One processor pattern of the nature-patterns playground: a height map that thousands of simulated raindrops have cut gullies into and laid sediment on (droplet hydraulic erosion, after Beyer 2015), shown as a shaded map from above.

Shown under **Ground** in the grid filter (`subject: "ground"`).

## Structure

- `api/dropletErosion.ts` — the algorithm, with no imports so it copies as it is: `makeNoiseHills(size, hillsAcross)` (land to start from), `rainOnLand(map, { drops, random, settings })` (changes the map; a map is `{ size, heights }`), and its parts `stepDroplet` (one drop, one cell) and `createErosionBrush`.
- `api/dropletErosion.test.ts` — checks the maths: a drop digs downhill and lays soil down uphill or when overloaded, soil is never created, the same seed gives the same land, no one-cell spikes, no canyon at the rim.
- `api/reliefShading.ts` — the drawing: `enlargeSmooth` (cubic B-spline, so no cell edges show) and `shadeRelief` (colour from height, steepness and what the rain changed, times light from the upper left). `api/reliefShading.test.ts` checks it.
- `api/dropletErosionPattern.ts` — slider specs, texts, `make` / `draw` and what the copy button adds (`copy`).

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/services/seededRandom` — repeatable random numbers.

## Sliders

- `A` = rainfall in drops, 0–24,000 (start 8,000). At 0 you see the plain noise hills the rain starts from.
- `B` = inertia, 0–0.9 (start 0): 0 turns straight downhill at every step (clean branching gullies, basins filled level), higher values keep water running straight, so it overshoots and leaves a rougher, streakier surface.

## Decisions

- One drop step follows the order in Sebastian Lague's published implementation of Beyer's method: turn (inertia), move one cell, compare heights, then deposit (uphill, or over capacity) or dig, then speed and evaporation. Beyer's paper itself could not be opened when this was written, so the order is checked against that implementation only. Two choices differ from it on purpose: capacity uses `max(−climb, minSlope) × speed × water × 4` as in the paper's description, and speed uses `sqrt(speed² − climb × gravity)` so water speeds up downhill (lap eroded-terrain D2).
- The brush is 2.5 cells wide: at 1 cell every drop cuts its own trench and the map turns spiky; at 2 the heaviest rain still leaves ragged one-cell cuts (a test guards this); at 3 plus a blur the gullies wash out (D3).
- The map is always 192 × 192 cells, whatever the screen: the cost depends only on the rainfall slider. The picture is enlarged with a cubic B-spline, and shaded at most 640 px wide before the browser scales it (D4).
- Drops do not dig within 3 cells of the rim: water running off the edge cut a canyon deeper than the hills are high there (a test guards this). The picture leaves out 4% of the map on each side (D10).
- Soil a drop still carries when it dries up or leaves the map is lost, as in the published method, so heavy rain lowers the land overall.
- Hollows are drawn a little darker and crests a little lighter (the height of the four points one cell away, minus the point itself). Plain hillshade alone left the gullies as faint smears (D6).
- The noise is gradient noise with each layer turned: value noise showed its grid as straight creases once shaded (D5).

## Cost

Measured in headless Chromium on a shared 2.1 GHz Xeon core (median of 7 runs of `make`, two rounds; the machine is noisy, so read these as ±20%): about 55 ms at the start value of 8,000 drops, about 115 ms at 24,000. With Chromium's 4× processor slowdown, as a stand-in for a slow phone: about 230 ms and 510 ms. No real phone was timed. The app shows the time `make` took on the visitor's device. Drawing (enlarging and shading) is extra and not in that figure: about 20 ms for a phone-sized stage, 37 ms for a desktop one, on the same core.

## Copy it into a game

Open **Copy the maths for your own project** in the app and press **Copy the maths**: you get plain TypeScript with no imports — the algorithm file (`api/dropletErosion.ts`), the seeded random helper, the sliders as named constants as you set them, and a `makeErodedLand(width, height)` function that returns the same height map the app draws (a test checks this), plus `change`: what the rain did per cell (below 0 dug, above 0 sediment). It has no browser or WebGL dependency, so it also runs in a worker or on a server. The shading in `api/reliefShading.ts` is only how this app shows the map; in a game the heights go to your terrain mesh or a normal map, and `change` tells where to put bare earth, gravel or plants.

### Bake once or run every frame?

Bake once, never per frame: when the world is made, or offline with the result stored as a height texture. To erode your own terrain, pass your own `{ size, heights }` to `rainOnLand` instead of the one from `makeNoiseHills`. Cost grows with the number of drops, not with the map size; a larger map needs more drops for the same look (roughly drops per cell: 8,000 on 192 × 192 is about one drop per five cells). On a phone, run it in a worker or lower the drops.
