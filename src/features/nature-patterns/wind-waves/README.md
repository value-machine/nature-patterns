# Waves on open water (`wind-waves`)

## Purpose

One GPU pattern of the nature-patterns playground, as a self-contained module you can copy into a three.js or plain WebGL game: a wind-driven sea made of twenty sharpened sine waves with exact (closed-form) slopes.

Shown under **Water** in the grid filter (`subject: "water"`).

## Structure

- `api/windWavesPattern.ts` — the pattern: GLSL `vec3 col(vec2 p)` (with helpers `waveDir` and `sea`), slider specs, presets, texts, cost and the sentence that says the cost is an estimate.

## Dependencies

- `@/features/nature-patterns/estimated-cost/api/estimatedCost` — how the estimated cost is worded.
- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `caustics`, `ridged-mountains` and `domain-warp` patterns — their measured costs, the yardsticks of the estimate (for the ridges: the first version, `FIRST_RIDGES_GPU_MS`; `api/windWavesPattern.test.ts` guards that).
- `@/features/nature-patterns/services/glslNoise` — `hash` and `hash2` give each wave its fixed random direction and phase.

## The maths

Sum of sines after Finch, "Effective Water Simulation from Physical Models" (GPU Gems, ch. 1), with the wave set and shading of J. Sandy's post "Gradient water rendering" (jysandy.github.io). The GLSL here is written from the published formulas; no code is taken from the Gradient repository (it has no licence).

- Wave `i` of 20: height `2a·s^k`, `s = (sin θ + 1)/2`, `θ = w·(D·x + v·t) + phase`.
- Running factor `f = 0.7·0.9^i`: amplitude `a = 0.1·f`, wavelength `5·f` (so `w = 2 / (5f)`), speed `v = 5·(1 − f)`.
- Sharpness `k = max(1, round(A·(20 − i)/20))` — the post uses `A = 16`.
- Direction `D`: the wind `(−1, 0.8)` plus Gaussian noise of size `B` on each component (Box–Muller from a hash of `i`), normalised. The post uses `B = 0.2`.
- Slope: `∂h/∂x = a·k·s^(k−1)·cos θ·w·D`, summed; normal `(−∂h/∂x, −∂h/∂y, 1)`.
- Shading: `r = (1 − (N·V)^2.5)^5` mixes deep water to sky white; a blue-green glow grows with the height above the trough (thin water lets light through); a small sun highlight.

## Copy it into a game

Quickest: open **Copy the maths for your own project** in the app, pick a format and press **Copy the maths**. Both formats are complete (helpers inlined) and carry the sliders as you set them.

By hand: paste `GLSL_NOISE` and then the pattern's `glsl` above your own `main`, and call `col(p)` with `p` = position in **metres** (the app shows 16 m across the height).

Uniforms it reads:

- `A` = crest sharpness, 1–32 (start 24)
- `B` = wind spread, 0–1 (start 0.73)
- `T` — seconds; this pattern moves with `T`

For real swell on a mesh, call `sea(position.xz)` in the vertex shader too and lift each vertex by its `x` (height); the slope in `yz` gives the normal. The eye and sun directions in `col` are fixed for a top-down view: in 3D, use the real view and light vectors.

### Bake once or run every frame?

Every frame: twenty waves cost about as much as a few noise layers. For far water, fewer waves (cut the loop to 8–10) look nearly the same.

The figure in the app (0.7 thousandths of a second on a laptop graphics chip) is an estimate, and the app says so (`costNote`). The pattern was timed in a software renderer only (SwiftShader, 824 × 889), where it took 4.8 times as long as `caustics`, 1.9 times as long as the first version of `ridged-mountains` and 2.7 times as long as `domain-warp`; scaled from their measured costs that gives 1.5, 0.6 and 0.8, and 0.7 is a pick from that range. **Not measured:** any real graphics chip, any phone.
