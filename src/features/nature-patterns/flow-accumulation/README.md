# River basin (`flow-accumulation`)

## Purpose

One processor pattern of the nature-patterns playground: rivers and their tributaries found on a height map by raining equally on every cell and adding up the water on its way down (drainage and flow accumulation). Made once. Toolbox row: "Drainage and flow accumulation".

Shown under **Water** in the grid filter (`subject: "water"`).

## Structure

- `api/riverDrainage.ts` — the algorithm, with no imports so it copies as it is: `createHills` (land to start from), `findDrainage` (where each point drains, pits filled), `addUpFlow` (the water through each point), `drainLand` (valleys cut and drainage found again), `traceRivers` (smooth lines with widths) and `growRiverBasin` (all of it).
- `api/riverDrainage.test.ts` — checks steepest descent, pit filling, that all rain leaves over the rim, that every point runs downhill, that rivers widen downstream, join and bend without grid corners.
- `api/basinPainting.ts` — the drawing: relief, green banks, water; `api/basinPainting.test.ts` checks it.
- `api/flowAccumulationPattern.ts` — slider specs, presets, texts, `make` / `draw` and what the copy button adds (`copy`).

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/services/seededRandom` — the same land on every visit.

## Sliders

- `A` = rainfall, 0.2–3 (start 1): rain on every cell. It never moves a river; more rain brings more streams above the size that shows, and wider water.
- `B` = lean of the land, 0–1 (start 0.5): 0 is hills only, with water leaving on all sides; 1 is one long slope toward the lower right.

## The maths

1. **Points, not a grid.** Each cell's point is shifted up to 0.42 cell off its place, so the eight neighbours have no fixed directions. Slopes use the real distances.
2. **Drainage.** The land floods from the rim inward, lowest point first (priority flood, after Barnes, Lehman & Mulla 2014, written from memory of the method). A pit fills to its lowest way out. Each point drains to its steepest already-flooded neighbour, so there are no loops.
3. **Flow.** From the top down, every point passes on its own rain plus what it received.
4. **Valleys.** Heights are rebuilt from the rim up with slope = rise · flow^−0.45 (Flint's law, the long profile of real rivers; 0.45 is the usual textbook value). Steps 2–4 run four times. Without this the streams follow the noise and look scratched on.
5. **Lines.** Points are pulled toward the middle of their upstream and downstream neighbour, more often for bigger rivers, then joined with a Catmull–Rom curve. Width ∝ √flow.

## Decisions

- Dry warm land with green banks and blue water, so the river tree carries the picture and it cannot be taken for the green eroded-land pattern (lap river-network D2).
- `make` returns land and river lines; painting is in `draw`, so the copied code is data a game can use (lines, widths, heights, flow). The cost shown in the app leaves the painting out (D3).
- The hills are made before the points, so the land is the same whatever the shape of the picture. Side streams can differ a little between a phone and a desktop.
- 14% of land is computed past every edge: at the rim itself all water runs straight out.

## Cost

Measured in headless Chromium on a shared 4-core cloud machine: `make` took about 90–100 thousandths of a second, on a desktop-sized and a phone-sized stage alike (one run each, so read it as roughly that). It hardly depends on the picture size, but grows with how elongated the picture is: the number of points is fixed along the shorter side only. Painting is extra, about 150–250 thousandths for 824 × 700 pixels in Node 22 on the same machine. **Not measured:** any phone. The app shows the time `make` took on the visitor's device.

## Copy it into a game

Open **Copy the maths for your own project** in the app and press **Copy the maths**: plain TypeScript with no imports — the algorithm file, the seeded random helper, the sliders as named constants, and `makeRiverBasin(width, height)`, which returns the same basin the app draws (a test checks this). Use `rivers[].points` and `widths` for the water mesh or a mask, `land.height` for terrain, and `land.flow` for how fertile or wet a place is. The points are irregular: `land.x` and `land.y` say where each one lies.

### Bake once or run every frame?

Once, when the world is made, or offline. For your own terrain, call `findDrainage` with your points and heights, then `addUpFlow`.
