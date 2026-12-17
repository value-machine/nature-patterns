# Currents and smoke (`curl-flow`)

## Purpose

One GPU pattern of the nature-patterns playground, as a self-contained module you can copy into a three.js or plain WebGL game.

## Structure

- `api/curlFlowPattern.ts` — the pattern: GLSL `vec3 col(vec2 p)`, slider specs, texts and measured cost.

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/services/glslNoise` — the shared `hash`, `hash2`, `noise`, `fbm` GLSL library, put in front of the pattern by the renderer.

## Copy it into a game

Quickest: press **Show the real code → Copy code** in the app. That gives the complete fragment shader (uniforms, noise library, this pattern, `main`). It runs as it is on a full-screen triangle in WebGL2, or as a three.js `RawShaderMaterial` fragment shader with `glslVersion: THREE.GLSL3` (then delete the first `#version` line: three.js adds it).

By hand: paste `GLSL_NOISE` and then the pattern's `glsl` above your own `main`, and call `col(p)` with `p` = position in **metres** (the app shows 9 m across the height).

Uniforms it reads:

- `A` = eddy size, 0.5–3 (start 1.5)
- `B` = streak length in steps, 1–16 (start 12; read as `int(B)`)
- `T` — seconds; this pattern moves with `T`

In a 3D game, compute `p` from the world position (for example `position.xz`) or the UV times the size in metres, so the pattern sticks to the ground instead of the screen.

### Bake once or run every frame?

Do **not** run `col` per pixel in a game: it is the dearest pattern here (1.74 ms). Ask `vel(p)` once per drifting thing (leaf, smoke particle, boat) per frame, on the GPU or ported to the processor; it never piles things up or leaves holes.
