# Wind over a meadow (`wind-sway`)

## Purpose

One GPU pattern of the nature-patterns playground, as a self-contained module you can copy into a three.js or plain WebGL game: a meadow in perspective whose separate blades bend in gusts that travel over the field. Live example of the toolbox row "Wind sway".

Shown under **Plants** in the grid filter (`subject: "plants"`).

## Structure

- `api/windSwayPattern.ts` — the pattern: GLSL `vec3 col(vec2 p)` with helpers `gust`, `sky` and `beyond`, slider specs, presets, texts and the estimated cost.

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/services/glslNoise` — `hash`, `noise`, `fbm`, put in front of the pattern by the renderer.
- `@/features/nature-patterns/estimated-cost/api/estimatedCost` and the `curl-flow` pattern's measured cost — the cost estimate.

## The maths

- **View.** The eye is 1.2 m above the ground. `p` is measured on a plane 1.25 m away, so a pixel's line of sight drops `slope = (HOR − p.y) / 1.25` metres per metre.
- **Rows.** Blades stand in rows at distance `0.62 · 1.055^i`. A pixel starts at the first row whose tips it can meet, walks away from the eye, and stops when it is covered or reaches the ground, so it visits at most 26 rows.
- **Gust.** `gust(place)` is two layers of noise that slide downwind, 0 to 1. Speed is counted in gusts per second, so moving the gust-size slider scales the field instead of scrambling it.
- **Blade.** A row's blades follow `x = curve · y²`, with `curve` set by the bend angle `0.1 + A·(0.2 + 0.85·gust)` plus up to 0.08 either way per row. The gust is read at the pixel, not at the blade's foot. That is an approximation: it holds while gusts are much wider than a blade is long, so keep `B` at 3 or more. Reading it at the foot took 22 % longer and kinked blades in small gusts. Each blade adds its own lean and a flutter. Its tip height is set so the distance from foot to tip stays the same, so a blade goes down as it bends instead of stretching.
- **Three blades per row.** Own lean and flutter stay within about 0.7 of the space between two blades, so testing the nearest three finds every blade.
- **No shimmer.** A blade is never narrower than about two pixels at its foot (far blades stand for a tuft, and the space between them grows along), every edge fades over one pixel from `fwidth`, and small flowers fade with distance.
- **Light.** Dark at the foot, light at the tip. A gust turns the pale side up, which gives the running streaks.

## Copy it into a game

Quickest: open **Copy the maths for your own project** in the app, pick a format and press **Copy the maths**. Both formats are complete (helpers inlined) and carry the sliders as you set them.

By hand: paste `GLSL_NOISE` and then the pattern's `glsl` above your own `main`, and call `col(p)` with `p` in metres on the picture plane (the app shows 1.6 m across the height). It uses `fwidth`, so call it from the fragment shader only.

Uniforms it reads:

- `A` = wind strength, 0–1 (start 0.55)
- `B` = gust size in metres, 3–12 (start 5)
- `T` — seconds; this pattern moves with `T`

This is a picture with its own camera: use it as a backdrop. For grass you walk through, keep `gust` and the `x = curve · y²` bend, and run them in the vertex shader of real blade meshes with `g = position.xz`.

### Bake once or run every frame?

Every frame, and it is one of the heavier patterns: on a phone, draw it at a lower resolution.

The figure in the app (2.9 thousandths of a second on a laptop graphics chip) is an estimate: SwiftShader, 824 × 889, 2026-12-27, took 420 thousandths against 249 for `curl-flow`, which is 1.74 on the chip. Lighter yardsticks give 1.7 (`ridged-mountains`) to 4.1 (`caustics`). **Not measured:** any real graphics chip, any phone.

Pixels that jump by more than 40/255 in brightness and straight back between frames 1/60 s apart, mean of 20 moments at 412 × 444: 0.03 % at the start values, 0.17 % at full wind (thin tips crossing a pixel).
