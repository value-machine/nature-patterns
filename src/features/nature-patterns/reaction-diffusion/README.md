# Spots, stripes, brain coral (`reaction-diffusion`)

## Purpose

One GPU pattern of the nature-patterns playground, as a self-contained module you can copy into a three.js or plain WebGL game.

Shown under **Animals** in the grid filter (`subject: "animals"`).

## Structure

- `api/reactionDiffusionPattern.ts` — the pattern: GLSL `vec3 col(vec2 p)`, slider specs, presets, texts and measured cost, plus the simulation step shader and, in words, what the state channels hold and how it starts (`channels`, `startState`, used in the copied code's comments).
- `api/reactionDiffusionSeed.ts` — `createReactionDiffusionSeed()`, the start state (its source also goes into the three.js copy).

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/services/glslNoise` — the shared `hash`, `hash2`, `noise`, `fbm` GLSL library, put in front of the pattern by the renderer.
- `@/features/nature-patterns/services/seededRandom` — repeatable random numbers for the seed.

## Copy it into a game

Quickest: open **Copy the maths for your own project** in the app, pick a format and press **Copy the maths**. Both formats are complete (noise helpers inlined) and carry the sliders as you set them, under the slider's name (`A` and `B` are `#define`d to those names):

- **GLSL** — a plain GLSL ES 3.00 fragment shader; sliders and `SPAN` are constants, `uRes` (and `T` when the pattern moves) are uniforms. It runs as it is on a full-screen triangle in WebGL 2.
- **three.js** — a TypeScript snippet that builds a `THREE.ShaderMaterial` (`glslVersion: THREE.GLSL3`) with the sliders, `SPAN` and `T` as uniforms with those defaults; `p` follows the plane's UV, so it sticks to the mesh.

By hand: paste `GLSL_NOISE` and then the pattern's `glsl` above your own `main`, and call `col(p)` with `p` = position in **metres** (the app shows 1 m across the height).

Uniforms it reads:

- `A` = food (feed rate), 0.02–0.065 (start 0.0545)
- `B` = decay (kill rate), 0.055–0.067 (start 0.062)
- `T` — seconds; this pattern changes by simulation steps, not by `T`
- `uSim` — the simulation state texture (see below)

In a 3D game, compute `p` from the world position (for example `position.xz`) or the UV times the size in metres, so the pattern sticks to the ground instead of the screen.

### Bake once or run every frame?

Grow it once (about 3,000 steps of the step shader, well under a second), then keep the texture and stop stepping. Only keep stepping if the pattern should creep visibly.

### The simulation

It needs two `RGBA16F` (or `RGBA32F`) textures of 256 × 256 with `REPEAT` wrapping, and `EXT_color_buffer_float` (WebGL2) to render into them.

1. Fill both with `createReactionDiffusionSeed()` (red = 1, green = drops). Upload with `UNPACK_PREMULTIPLY_ALPHA_WEBGL` **false**, or the state starts empty.
2. Each step: draw a full-screen pass with `simulation.stepGlsl` into texture B, reading texture A as `uSim` (NEAREST filtering); then swap.
3. To show it: bind the latest texture as `uSim` (LINEAR filtering) for `col`.

In three.js: two `WebGLRenderTarget`s with `type: HalfFloatType` and a `ShaderMaterial` on a full-screen quad do the same.
