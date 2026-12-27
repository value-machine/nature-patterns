# Leaf shapes from a sum of waves (`fourier-leaf`)

## Purpose

One processor pattern of the nature-patterns playground: the outline of a leaf as a few waves added together round its middle, shown as a scatter of 30 varied leaves.

Shown under **Plants** in the grid filter (`subject: "plants"`).

## Structure

- `api/leafOutline.ts` — the algorithm, with no imports so it copies as it is: `leafRadius(shape, angle)` (the formula), `leafOutline(shape, points)` (the edge as x, y pairs, longest reach 1), `leafVeins`, `randomLeafShape(lobes, lobeDepth, random)` and `scatterLeaves({ width, height, lobes, lobeDepth, random })`.
- `api/leafOutline.test.ts` — checks the maths: closed curve, radius above zero, lobe count = number of local maxima.
- `api/fourierLeafPattern.ts` — the drawing used in the app, slider specs, texts and what the copy button adds (`copy`).

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only), `@/features/nature-patterns/services/seededRandom`.

## Decisions

- Polar form, not the elliptic-Fourier (x(t), y(t)) form: the wave heights add up to less than 1, so the radius stays above zero and the edge cannot cross itself, at any slider value. The blade is then made narrower and bent, which also cannot make it cross. What it cannot draw: lobes that widen towards their end (lap fourier-leaf-pattern D1).
- The lobe slider takes odd values only (1, 3, 5, 7, 9): with the lobe wave's peak at the tip, an odd count puts a notch where the stalk joins, as on a real leaf; an even count would put a lobe there (D2).
- Lobes are pointed by adding the 3rd and 5th overtone of the lobe wave, drawn at random per leaf; teeth are a wave of 20 to 40 round the whole leaf (10 to 20 teeth per side) with its first overtone, so they lean towards the tip (D3).
- Side veins are straight lines to the lobe tips. A vein leaves the midrib behind the point it aims for, not before the stalk end, and moves its start towards the middle of the blade until the line stays inside the edge: wide leaves get a fan, long ones pairs, and no vein crosses a notch. Not grown veins (D4).
- The width follows the lobe depth: a deeply lobed blade is up to three quarters of the way to round, with a shorter tip and less bend, because five lobes on a narrow blade read as a thin star (D6).
- Leaves turn from green to red on a dark ground, so the thumbnail differs from the green rosette and canopy; it sits last in the grid (D5).

## Copy it into a game

Open **Copy the maths for your own project** in the app and press **Copy the maths**: you get plain TypeScript with no imports — the algorithm file (`api/leafOutline.ts`), the seeded random helper, the sliders as named constants as you set them, and a `scatterLeafShapes(width, height)` function that returns the same leaves the app draws (a test checks this). For one leaf, call `leafOutline(randomLeafShape(lobes, lobeDepth, random), 360)` and turn the points into a sprite or a flat mesh. It has no browser or WebGL dependency, so it also runs in a worker or on a server.

### Bake once or run every frame?

Bake. An outline with its veins is 2 × 360 points × 7 waves, well under a thousandth of a second, but a leaf does not change: make a handful of shapes when the level loads, draw them to a texture atlas or build meshes, and reuse them for every leaf in the scene.
