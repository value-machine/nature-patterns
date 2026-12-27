# Sky at any hour (`sky-scattering`)

## Purpose

One GPU pattern of the nature-patterns playground, as a self-contained module you can copy into a three.js or plain WebGL game: the colour of the sky towards the sun, from noon through sunset to dusk, worked out from how air and haze scatter sunlight.

Shown under **Sky** in the grid filter (`subject: "sky"`).

## Structure

- `api/skyScatteringPattern.ts` — the pattern: GLSL `vec3 col(vec2 p)` (with helpers `airMass`, `lengthBelow`, `sunlight` and `sky`), slider specs, presets, texts, cost and the sentence that says the cost is an estimate.

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/estimated-cost/api/estimatedCost` — how the estimated cost is worked out and worded.
- `curl-flow` pattern — its measured cost, the yardstick of the estimate.
- `@/features/nature-patterns/services/glslNoise` — `fbm` shapes the hills, `hash` gives the grain against banding.

## The maths

One pass, no textures. For each pixel, 24 steps follow the line of sight through the air (short near the eye, longer far away). Each step adds: sunlight that gets there × light turned towards the eye × what is left on the way to the eye.

- **Air** (Rayleigh): scattering per km at sea level (0.0058, 0.01356, 0.0331) for red, green and blue, thinning out by _e_ every 8 km. **Haze** (Mie): 0.0004 to 0.025 per km, every 1.2 km, sent mostly forwards (g = 0.8, Cornette–Shanks). Numbers after Bruneton and Neyret (2008) and Hillaire (2020).
- **Ozone** only absorbs, in a layer round 25 km. It is what keeps the dusk sky blue. The red value is 0.0016 per km, higher than the 0.00065 of those papers: that one belongs to 680 nm, a deeper red than a screen shows, and with it dusk turned purple.
- **Sunlight** at a point has a closed form (Chapman function, approximation after Schüler, GPU Pro 3), so there is no second loop. It also gives the shadow of the Earth its soft edge after sunset.
- **Second bounce, a rough guess:** light that has bounced once before is approximated by the blue sky overhead. Without it the upper sky is too dark and too brown at dusk. It is not a full multiple-scattering solution.
- **Exposure** opens as the sun sinks, like a camera or an eye; without that, dusk would be black. The sun is drawn twice its real size.
- **Hills** at 36 km, 6 km and 100 m take their haze from the same air, so far ones fade into the sky.

Checked against the same shader with 300 steps, at six settings from 12° to −6°: the largest difference was 3 of 255 levels, at −6°.

## Copy it into a game

Quickest: open **Copy the maths for your own project** in the app, pick a format and press **Copy the maths**. Both formats are complete and carry the sliders as you set them.

For a real sky you want `sky(direction, sun, haze)` and not `col`: call it with the view direction of a sky dome or cube map (both directions normalised, y up), then apply your own exposure. `sunlight(0.2, sun.y, haze)` gives the colour of the sunlight on the ground for your light source. `haze` in these two is scattering per km at sea level, 0.0004 (clear) to 0.025 (thick), not the slider value: `col` works it out as `.0004 + .025 * B * B`. Keep the direction's `y` at 0 or above.

`col(p)` draws the picture in the app: `p` is a point on a picture 1 m in front of the eye, 1.4 m high.

Uniforms it reads:

- `A` = sun height in degrees, −6 to 55 (start 3)
- `B` = haze, 0–1 (start 0.35)

Below −6° single scattering is no longer a good picture of the sky, so the slider stops there.

### Bake once or run every frame?

Bake: the sky changes only when the sun moves. Draw it into a small cube map (64 pixels a side is enough without the sun) and refresh one face per frame. For a sky from every height in the air, use lookup tables (Hillaire 2020), which this pattern does not do.

The figure in the app (1.9 thousandths of a second on a laptop graphics chip) is an estimate, and the app says so (`costNote`): in a software renderer (SwiftShader, 824 × 889) the sky took 319 thousandths against 285 for `curl-flow`, whose cost was measured on the chip. **Not measured:** any real graphics chip, any phone.
