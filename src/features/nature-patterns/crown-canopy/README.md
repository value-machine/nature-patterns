# Forest canopy from above (`crown-canopy`)

## Purpose

One GPU pattern of the nature-patterns playground with three modes on a switch: a forest canopy seen from straight above, computed per pixel in one pass with no textures. **Leaves** (the pattern itself): every crown is a heap of oval leaves, also along its outline. **Clumps**: every crown is a bunch of round caps on a sunflower spiral. **Sub-clumps**: the same, with smaller caps on the highest clump.

Shown under **Plants** in the grid filter (`subject: "plants"`).

## Structure

- `api/canopyGlsl.ts` — GLSL the three modes share (`CANOPY_GLSL`): the crown lookup (`findCrowns`), layering with soft edges (`lay`), tree colour, round-crown shadows, the light (`sunlit`); the first line of every `col` (`CANOPY_VIEW_GLSL`); `estimateCanopyCost` (copied once, as `estimateSnowflakeCost` in `snowflake-growth`; a third use extracts it).
- `api/crownCanopyPattern.ts` — the Leaves mode (`layCrownInside`, `layLeaves`, `col`), sliders, presets, texts; lists the other two as its `modes`.
- `api/clumpCanopyPatterns.ts` — the Clumps and Sub-clumps modes (`clumps`, `laySubClumps`).

## Dependencies

- `@/features/nature-patterns/estimated-cost/api/estimatedCost` — how the estimated cost is worked out and worded.
- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/services/glslNoise` — `hash`, `hash2`, `noise`, `fbm`.
- `@/features/nature-patterns/curl-flow/api/curlFlowPattern` — its measured cost, the yardstick of the estimate.

## Decisions

- Three modes, Leaves the default; not to bring back: perfect dome crowns (ball-shaped seams), tree sprites (not maths), a painted noise texture (flat, repeats), FFT, and the sketch's fourth mode, clumps with leafy rims (owner, v0.44.0).
- In Leaves a crown is made of leaves only: no smooth crown surface may show, inside a crown or along its rim. What shows between leaves is the crown's inside, which stays smaller than the crown, close to the leaves in brightness and lit like them (owner, v0.44.0, lap canopy-leaf-coverage D1–D3).
- The pixel size comes from `fwidth`, never from `uRes`: the three.js copy has no `uRes`, and `fwidth` stays right on a tilted plane in a 3D game (lap jungle-canopy D7).
- Sizes are bounded so the 3 × 3 crown lookup is exact; a change to a radius, the jitter, the leaf size range, how far a leaf may sit outside its crown (22 % is the most that fits: 0.85·√1.5 + the largest leaf's half length 0.157 = 1.198) or the shadow length must keep every reach under 1.2 cells (see The maths).

## The maths

Lengths are in crown cells: one cell is 10 m and holds one tree (`q = p / 10`, drifting with `T`).

- **Crowns.** Cell `i` gets a crown at `i + 0.2 + 0.6·hash2(i)`, radius `0.5 + 0.35·h.x`, height `0.5 + 0.9·h.y²`. The nine crowns around a pixel are looked up once (`findCrowns`) and reused by the surface, every leaf and the shadow. The sizes are chosen so no crown, leaf or shadow can reach from outside those nine cells.
- **Layering.** `lay(z, cover, normal, colour)` puts a piece over the surface found so far where it is higher. `cover` fades the edge over one pixel (pixel size from `fwidth`), and the height test is a narrow `smoothstep`, so no pixel switches between two frames.
- **Leaves mode.** A crown is the dome `h·(1 − r²)^⅓`, and only its leaves are drawn. Leaves sit on two grids turned against each other (10 and 13 cells per crown cell, divided by the leaf-size slider): one oval per cell, 5:2.2, random turn and size. A leaf takes one height for all its pixels: the dome of the highest crown whose circle, widened by 5 to 22 % (a random amount per leaf), holds the leaf's middle. No crown there, no leaf. So the outline of a crown is ragged and made of leaves. Its normal leans outward from the tree and along the leaf. The two grids cover about five sixths of a crown; the rest shows the crown's inside (`layCrownInside`): the same dome at 88 % of the radius and 90 % of the height, 0.74 times the tree's green, with a normal that leans outward, flat in the middle and as much as the leaves at the rim. Its rim lies under the leaves everywhere.
- **Clump modes.** Cap `j` of `n` sits at `R·0.78·√(j/(n−1))` from the tree's middle, at angle `j·137.5°` (a 2 × 2 rotation applied `j` times, no trigonometry in the loop), radius `R·(0.42 − 0.17·t)` nudged by noise, base height `h·(1 − 0.45·t)`, top `+ 0.8·√(r² − d²)`. Sub-clumps: nine caps of radius `0.42·r` on the highest clump, same spiral.
- **Light.** Sun from the upper right. The forest floor is always in shadow. Diffuse light, a shadow where the canopy towards the sun is 0.06–0.16 higher than this point, and less light in low places. The shadow reads plain round domes in the Leaves mode and the clump surface in the clump modes.

## What changed from the first sketch

The sketch the owner chose from is in `documentation/jobs/temp_job_jungle-canopy/SKETCH.md` (until the lap folder is removed). The looks are the same; the code is not.

- **Black pixels popping in and out while it moves.** Every edge in the sketch was a hard yes or no, normals came from height differences taken across those jumps, and the shadow read the same jumpy height. With the view drifting by parts of a pixel, single pixels flipped between a lit leaf, a dark crease and the ground. Now every edge fades over one pixel, normals are closed-form, and shadows read smooth crowns.
- **Cost.** The sketch looked the whole height field up two to four times per pixel and ran four noise layers inside its loops. Now the surface is looked up once, noise is taken outside the loops (once or twice per lookup), the per-leaf crown search compares cubes (no `pow`), and the golden-angle turns need no `cos`/`sin`.

## Measured

Chromium's software renderer (SwiftShader, no graphics chip), 824 × 889 px, best of three runs of six frames, 2026-12-17. Thousandths of a second per frame:

|            | this code | first sketch | times cheaper |
| ---------- | --------- | ------------ | ------------- |
| Leaves     | 290       | 809          | 2.8           |
| Clumps     | 204       | 1123         | 5.5           |
| Sub-clumps | 231       | 1258         | 5.4           |

Leaves was 318 with the smooth lobed crown under the leaves (v0.44.0). The 290 is from a second machine on 2026-12-17, where the v0.44.0 code took 280, the code of lap canopy-leaf-coverage 255 and currents 246–251 (best of three runs each; runs differ by about 5 %): 318 × 255 / 280. The clump modes did not change.

Same run as the table: sand ripples 18, light nets 26, clouds 30, waves 132, currents (`curl-flow`) 278.

The figures in the app (1.8, 1.3 and 1.4 thousandths of a second on a laptop graphics chip) are estimates: the software time divided by that of `curl-flow`, times `curl-flow`'s measured 1.74. A software renderer runs both sides of every `if`, so code with early exits like this one probably does better on a real chip than the estimate says. **Not measured:** any real graphics chip, any phone.

Pixels that jump by more than 40/255 in brightness and straight back, per frame, over 40 frames 1/60 s apart: Leaves 0 (sketch 9.1; 0.1 with the leaf size at its smallest, 0.6), Clumps 0 (sketch 0.1), Sub-clumps 0.2 (sketch 0.5).

## Copy it into a game

Quickest: open **Copy the maths for your own project** in the app, pick a mode and a format and press **Copy the maths**. Both formats are complete (helpers inlined) and carry the sliders as you set them.

By hand: paste `GLSL_NOISE`, then the mode's `glsl`, above your own `main`, and call `col(p)` with `p` in **metres** (the app shows 36 m across the height).

Uniforms it reads:

- Leaves: `A` = leaf size, 0.6–1.6 (start 1) · `B` = shadow length in metres, 0–3 (start 1.8)
- Clumps: `A` = clumps per crown, 3–14 (start 14) · `B` = shadow length in metres, 0–3 (start 1.8)
- Sub-clumps: `A` = clumps per crown, 3–14 (start 14) · `B` = sub-clumps per clump, 0–9 (start 9)
- `T` — seconds; the view drifts with `T`. For a camera of your own, drop the `T` term and pass your world position as `p`.

It uses `fwidth`, so call `col` from the fragment shader only.

### Bake once or run every frame?

The forest itself does not change: only the view moves. For a phone, or under a busy scene, render it once into a texture that covers the play area (or a tile a camera can scroll over) and sample that: about 0.04 thousandths of a second. Run it every frame only when the camera zooms freely, or when you later animate the leaves.
