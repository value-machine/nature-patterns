# Rain rings (`rain-rings`)

## Purpose

One GPU pattern of the nature-patterns playground, as a self-contained module you can copy into a three.js or plain WebGL game.

Shown under **Water** in the grid filter (`subject: "water"`).

## Structure

- `api/rainRingsPattern.ts` — the pattern: GLSL `vec3 col(vec2 p)`, slider specs, texts and estimated cost.

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/services/glslNoise` — the shared `hash`, `hash2`, `noise`, `fbm` GLSL library, put in front of the pattern by the renderer.
- `@/features/nature-patterns/estimated-cost/api/estimatedCost` — the cost estimate.

## Copy it into a game

Quickest: open **Copy the maths for your own project** in the app, pick a format and press **Copy the maths**. Both formats are complete (noise helpers inlined) and carry the sliders as you set them, under the slider's name (`A` and `B` are `#define`d to those names):

- **GLSL** — a plain GLSL ES 3.00 fragment shader; sliders and `SPAN` are constants, `uRes` (and `T` when the pattern moves) are uniforms. It runs as it is on a full-screen triangle in WebGL 2.
- **three.js** — a TypeScript snippet that builds a `THREE.ShaderMaterial` (`glslVersion: THREE.GLSL3`) with the sliders, `SPAN` and `T` as uniforms with those defaults; `p` follows the plane's UV, so it sticks to the mesh.

By hand: paste `GLSL_NOISE` and then the pattern's `glsl` above your own `main`, and call `col(p)` with `p` = position in **metres** (the app shows 9 m across the height).

Uniforms it reads:

- `A` = how much rain, 0–1 (start 0.5)
- `B` = ring size, 0.3–1 (start 0.8)
- `T` — seconds; this pattern moves with `T` (drops fall over time)

In a 3D game, compute `p` from the world position (for example `position.xz`) or the UV times the size in metres, so the pattern sticks to the ground instead of the screen.

### Bake once or run every frame?

Every frame. The vector `sl` is the slope of the water: subtract it from the sideways part of your water normal instead of using the colour. The calm water between the drops is layered noise: a sum of sine waves showed as diagonal streaks.

The figure in the app (`costNote`) is an estimate (`estimateReworkedCost`): the first version was measured at 0.28 thousandths of a second on the reference chip, and this one takes about 1.4 times as long in a software renderer (SwiftShader, 824 × 889, both timed in one run). **Not measured:** any real graphics chip, any phone.
