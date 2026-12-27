# Pebble beach (`distance-field-pebbles`)

## Purpose

One GPU pattern of the nature-patterns playground, as a self-contained module you can copy into a three.js or plain WebGL game: a beach of stones of every size, seen from straight above, computed per pixel in one pass with no textures. Every stone is a signed distance function. Toolbox row: "Signed distance fields".

Shown under **Ground** in the grid filter.

## Structure

- `api/pebbleGlsl.ts` — the GLSL (`PEBBLE_GLSL`): one stone (`smax`, `stone`), its rock (`rock`), its light (`lit`, `shadow`), one layer of stones (`lay`).
- `api/distanceFieldPebblesPattern.ts` — the pattern: `col`, which lists the layers; sliders, presets, texts, cost.

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/services/glslNoise` — `hash2`, `noise`, `fbm`.
- `@/features/nature-patterns/estimated-cost/api/estimatedCost` — turns software-renderer times into the estimated cost.
- `@/features/nature-patterns/curl-flow/api/curlFlowPattern` — its measured cost, the yardstick of the estimate.

## Decisions

- Not to bring back: outlines that show the shape they were made from, a visible grid, blocky or flat noise, sprites (owner taste, lap pebble-beach D1, D4).
- The sliders are roundness and wetness; stone size is the scale of `p` (lap pebble-beach D2).
- It stands still: no `T`, no pause button (lap pebble-beach D3).
- Sizes are bounded so the 3 × 3 lookup is exact. A stone's middle sits 0.08 to 0.92 into its cell, so the ones left out are at least 1.08 cells away; a stone's nominal half length `R` (0.4 to 0.68; sharp corners reach up to 1.34 `R`) plus its shadow must stay under that. The shadow fades out between `R + 0.22` and `R + 0.36`, where the lookup stops.

## The maths

- **Outline.** Four circles of radius 2.1 to 2.4 around a stone of half length about 1, at uneven angles. The stone is where all four overlap: the maximum of `distance to centre − radius`. The smooth maximum fills the corners over a width of 0.3 (sharp) to 1.1 (round). The slope of the distance is carried along exactly, so the light needs no second lookup. The plane is squeezed first, by 1 to 1.6; with the uneven sides a stone is up to about twice as long as wide.
- **Layers.** Six turned grids with cells of 1.1 to 11 cm, at most one stone per cell. Big layers lie over small ones, and a sparse layer of small stones lies on top. Inside a layer a random number decides who is on top. The picture is built from the top down, and stops at the first layer that covers the pixel.
- **Contact.** Each stone leaves less sky light just outside its outline (`exp(−7·distance)`) and none of the sun where a step towards the sun would land inside it.
- **Rock.** Grey, sandstone, jasper, basalt or quartz, clouded by warped noise in the stone's own coordinates; some are layered, some speckled, some carry a white vein. Speckles are three turned noise grids and fade out before they get smaller than a pixel.
- **Wet.** Water darkens and deepens the colour and adds a shine. Tops dry first, in patches.

## Measured

Chromium's software renderer (SwiftShader, no graphics chip), 824 × 889 px, best of three runs of six frames, 2026-12-27: 494 thousandths of a second against 254 for `curl-flow` in the same runs. Times `curl-flow`'s measured 1.74 that gives 3.4 on a laptop graphics chip, which the app shows as an estimate. Runs differ by up to 15 %. **Not measured:** any real graphics chip, any phone.

A 5 × 5 lookup gives the same picture as the 3 × 3 one, pixel for pixel, in the view the app shows at three slider settings.

## Copy it into a game

Quickest: open **Copy the maths for your own project** in the app, pick a format and press **Copy the maths**. Both formats are complete (helpers inlined) and carry the sliders as you set them.

By hand: paste `GLSL_NOISE` and then the pattern's `glsl` above your own `main`, and call `col(p)` with `p` in **metres** (the app shows 0.5 m across the height; divide `p` by 4 for boulders four times as big). It uses `fwidth`, so call `col` from the fragment shader only.

Uniforms it reads:

- `A` = worn round, 0–1 (start 0.7)
- `B` = wetness, 0–1 (start 0.45)

### Bake once or run every frame?

Bake it: nothing moves, and it is heavy for a phone at full size. Render it once into a texture that covers the ground you need and sample that (about 0.04 thousandths of a second). It does not tile, so bake the whole area.
