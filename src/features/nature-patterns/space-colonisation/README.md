# Leaf veins that grow to fill the blade (`space-colonisation`)

## Purpose

One processor pattern of the nature-patterns playground: veins grown by space colonisation (Runions and others, 2005) inside one large leaf, from the stalk until the blade is filled, thicker near the stalk.

Shown under **Plants** in the grid filter (`subject: "plants"`).

## Structure

- `api/veinGrowth.ts` — the algorithm, with no imports so it copies as it is: `startVeinGrowth`, `stepVeinGrowth(growth, step, kill)` (one step; returns the next state and leaves its input alone), `growVeins({ rootX, rootY, points, step, kill })` (steps until no growth point is left, trims stubs, adds widths), `trimVeinStubs(nodes, parents)`, `veinWidths(parents)`, `isInsideOutline(outline, x, y)`. It knows nothing about leaves: any start point and any set of growth points work.
- `api/veinGrowth.test.ts` — checks the maths: one step towards the average direction, points removed within the kill distance, every point reached, a tree with one step between nodes, stubs trimmed, the cube rule for widths.
- `api/leafVenation.test.ts` — the leaf fits the area, tip up or to the right, about as many points as asked, and the growth does not run away.
- `api/leafVenation.ts` — `growLeafVeins({ width, height, growthPoints, killPercent, random })`: fits one fixed leaf to the area, spreads the growth points in it, grows the veins.
- `api/spaceColonisationPattern.ts` — the drawing used in the app, slider specs, texts and what the copy button adds (`copy`).

## Dependencies

- `@/features/nature-patterns/fourier-leaf/api/leafOutline` (the outline), `@/features/nature-patterns/poisson-disc/api/poissonDiscPlacement` (the growth points), `@/features/nature-patterns/types/naturePattern.types` (types only), `@/features/nature-patterns/services/seededRandom`.

## Decisions

- A pattern of its own, not a mode of the leaf shapes: it is another method with its own row on the toolbox map, and a mode there that imports the outline back would be an import cycle (lap leaf-veins-pattern D1).
- Open venation: the veins form a tree and never join into loops. The closed form of the paper is not built (D2).
- One fixed plain leaf (no lobes, no teeth), tip up on a tall canvas and to the right on a wide one, so the picture is the same on every visit and the sliders are about the veins only (D3).
- "Growth points" is a target: the Poisson-disc gap is set so about that many points land in the blade (points ≈ 0.62 × area / gap²). "Kill distance" is a share of the blade's length (stalk join to tip), so the picture is the same at every size; it is never below one step (0.6 % of that length), or a vein could step over its point (D4, D5).
- No spatial grid in the growth: each growth point remembers its nearest node and is compared only with the nodes added in the last step. The grid is in the Poisson-disc placement, which takes about half of the time (measured: 45 to 53 %, D6, D12).
- Two additions the paper does not have. A node that would grow the same way twice, or whose points pull against each other, heads for the nearest of its points instead; without it the growth stalls and repeats one child for ever. Growth also stops after 1000 steps (D7).
- Side twigs of one or two steps are trimmed after the growth, in one pass, and a fork always keeps one branch: a vein that passes a point just outside the kill distance leaves a stub, and many stubs read as hairs, not veins. A point can so end up two steps beyond the kill distance from the nearest vein, and a fork that lost a stub can itself be left as a short twig (D9).
- Veins are drawn in thirteen width classes from thin to thick, thin ones less pale, so the thick veins lie on top and the fine ones do not flicker against the green.

## Copy it into a game

Open **Copy the maths for your own project** in the app and press **Copy the maths**: you get plain TypeScript with no imports — the leaf outline file, the Poisson-disc file, the growth file (`api/veinGrowth.ts`), the file that puts them together (`api/leafVenation.ts`), the seeded random helper, the sliders as named constants as you set them, and a `growVeinedLeaf(width, height)` function that returns the same leaf and veins the app draws (a test checks this). For veins, roots or a tree crown in your own shape you need only `api/veinGrowth.ts`: scatter points in the shape, call `growVeins`, and draw a line from each node to its parent, `widths` times the width you want for a tip (widths are relative: a tip is 1).

### Bake once or run every frame?

Bake. Measured in a browser without a graphics chip (median of 9 runs): about 55 thousandths of a second for the whole leaf at the start values on an 824 × 889 canvas, 110 to 150 at the highest settings, and four to five times that with the processor slowed four times, as a stand-in for a slow phone. Grow a few leaves when the level loads and draw them to a texture. To show the growth itself, call `stepVeinGrowth` once per frame and draw the state.
