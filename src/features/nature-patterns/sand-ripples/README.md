# Sand ripples (`sand-ripples`)

## Purpose

One GPU pattern of the nature-patterns playground, as a self-contained module you can copy into a three.js or plain WebGL game.

## Structure

- `api/sandRipplesPattern.ts` — the pattern: GLSL `vec3 col(vec2 p)`, slider specs, texts and measured cost.

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/services/glslNoise` — the shared `hash`, `hash2`, `noise`, `fbm` GLSL library, put in front of the pattern by the renderer.

## Copy it into a game

Quickest: press **Show the real code → Copy code** in the app. That gives the complete fragment shader (uniforms, noise library, this pattern, `main`). It runs as it is on a full-screen triangle in WebGL2, or as a three.js `RawShaderMaterial` fragment shader with `glslVersion: THREE.GLSL3` (then delete the first `#version` line: three.js adds it).

By hand: paste `GLSL_NOISE` and then the pattern's `glsl` above your own `main`, and call `col(p)` with `p` = position in **metres** (the app shows 7 m across the height).

Uniforms it reads:

- `A` = wobble, 0–1 (start 0.45)
- `B` = ripples per metre, 1–5 (start 2.4)
- `T` — seconds; this pattern does not use `T`

In a 3D game, compute `p` from the world position (for example `position.xz`) or the UV times the size in metres, so the pattern sticks to the ground instead of the screen.

### Bake once or run every frame?

Stands still: bake it once as a texture, or as a normal map (use `s`, the slope, for lighting).
