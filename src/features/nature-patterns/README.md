# nature-patterns

## Purpose

The playground on `/`: twelve live procedural nature patterns (clouds, ridges, stirred stone, cracks, sand, light nets, rain, currents, spots, tree spacing, leaf spirals, branching). Each has two sliders, optional presets, why it works, what it costs, what it is good for in a game, and its real code to copy.

## Structure

- `<pattern>/` — one nested feature per pattern, named for the method (`fractal-clouds`, `ridged-mountains`, `domain-warp`, `voronoi-cracks`, `sand-ripples`, `caustics`, `rain-rings`, `curl-flow`, `reaction-diffusion`, `poisson-disc`, `phyllotaxis`, `recursive-branching`). Its public module is `api/<name>Pattern.ts`; its `README.md` says how to copy it into a game.
- `types/naturePattern.types.ts` — `GpuPattern` (GLSL `col`, optional simulation) and `CpuPattern` (`make` + `draw`).
- `services/glslNoise.ts` — the shared GLSL noise library (`hash`, `hash2`, `noise`, `fbm`).
- `services/patternShaderSource.ts` — shader header (uniforms `uRes`, `uSpan`, `T`, `A`, `B`, `uSim`), `main`, and the assembled fragment shader.
- `services/webgl2PatternRenderer.ts` — one hidden WebGL2 context draws every GPU pattern and copies the picture into each visible 2D canvas (browsers allow few contexts per page); runs simulations as two float textures taking turns.
- `services/patternCatalog.ts` — the twelve in grid order, slider formatting, cost text. `services/patternSourceCode.ts` — what "Copy code" gives (GPU: complete shader; CPU: the module via `?raw`).
- `services/patternPainting.ts`, `services/canvasSize.ts`, `services/seededRandom.ts` — painting helpers.
- `hooks/` — `usePatternPlayground` (selection, values per pattern, pause; starts paused with reduced motion), `usePatternStage` (animation loop only while visible and playing), `usePatternThumbnail`, `usePatternSliders`, `usePatternSourceCode`, `useWebgl2Support`.
- `components/NaturePatternsView.tsx` and its parts (thumbnail grid, controls, details, code panel).

## Dependencies

- `@/components/common/Button`, `@/components/common/RangeSlider`, `@/shared/hooks/usePrefersReducedMotion`, `@/shared/utils/cn`.
- No WebGL library: raw WebGL2. Without WebGL2 the GPU pictures stay empty and a notice says so; CPU patterns still work.

## Decisions

- Pattern modules live in nested features with an `api/` folder: the public seam the architecture checks allow across nested features (lap nature-patterns D2).
- Renderer and noise library stay in this feature's `services/`: only this feature draws, and a game copies the file (D3).
- "Copy code" gives a complete runnable shader for GPU patterns and the module source for CPU patterns (D4).
- GPU costs are measured on a Radeon RX 6600M at 824 × 889 px; CPU costs are measured live on the visitor's device.
- Text and colours inside the canvases are part of each pattern (data), not theme tokens.
