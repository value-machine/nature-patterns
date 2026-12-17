# nature-patterns

## Purpose

The playground on `/`: thirteen live procedural nature patterns (clouds, ridges, stirred stone, cracks, sand, light nets, open-sea waves, rain, currents, spots, tree spacing, leaf spirals, branching). Each has two sliders, optional presets, why it works, what it costs, what it is good for in a game, and its real code to copy.

## Structure

- `<pattern>/` — one nested feature per pattern, named for the method (`fractal-clouds`, `ridged-mountains`, `domain-warp`, `voronoi-cracks`, `sand-ripples`, `caustics`, `wind-waves`, `rain-rings`, `curl-flow`, `reaction-diffusion`, `poisson-disc`, `phyllotaxis`, `recursive-branching`). Its public module is `api/<name>Pattern.ts`; its `README.md` says how to copy it into a game.
- `types/naturePattern.types.ts` — `GpuPattern` (GLSL `col`, optional simulation) and `CpuPattern` (`make` + `draw`).
- `services/glslNoise.ts` — the shared GLSL noise library (`hash`, `hash2`, `noise`, `fbm`).
- `services/patternShaderSource.ts` — builds every fragment shader, live and copied: version line, optional comment, declarations (live: uniforms `uRes`, `SPAN`, `T`, `A`, `B`, `uSim`), noise helpers, the pattern, `main`.
- `services/webgl2PatternRenderer.ts` — one hidden WebGL2 context draws every GPU pattern and copies the picture into each visible 2D canvas (browsers allow few contexts per page); runs simulations as two float textures taking turns.
- `services/patternCatalog.ts` — the thirteen in grid order, slider formatting, cost text. `pattern-export/` — nested feature for what "Copy the maths" gives at the current slider values (plain GLSL or a three.js `ShaderMaterial` for GPU patterns, plain TypeScript for CPU patterns); see its README.
- `services/patternPainting.ts`, `services/canvasSize.ts`, `services/seededRandom.ts` — painting helpers.
- `hooks/` — `usePatternPlayground` (selection, values per pattern, pause; starts paused with reduced motion), `usePatternStage` (animation loop only while visible and playing), `usePatternThumbnail`, `usePatternSliders`, `usePatternExport` (format choice and the copy text), `useWebgl2Support`.
- `components/NaturePatternsView.tsx` and its parts (thumbnail grid, controls, details, code panel).

## Dependencies

- `@/components/common/Button`, `@/components/common/RangeSlider`, `@/shared/hooks/usePrefersReducedMotion`, `@/shared/utils/cn`.
- No WebGL library: raw WebGL2. Without WebGL2 the GPU pictures stay empty and a notice says so; CPU patterns still work.

## Decisions

- Pattern modules live in nested features with an `api/` folder: the public seam the architecture checks allow across nested features (lap nature-patterns D2).
- Renderer and noise library stay in this feature's `services/`: only this feature draws, and a game copies the file (D3).
- "Copy the maths" gives self-contained code at the current slider values, built from the same GLSL and algorithm files the app runs: GLSL or three.js for GPU patterns, TypeScript for CPU patterns (lap pattern-copy-export D1–D3). Sliders become constants named after their label (`COVER`), with `A`/`B` defined to them.
- GPU costs are measured on a Radeon RX 6600M at 824 × 889 px; CPU costs are measured live on the visitor's device.
- Text and colours inside the canvases are part of each pattern (data), not theme tokens.
