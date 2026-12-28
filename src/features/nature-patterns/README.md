# nature-patterns

## Purpose

The playground on `/`: live procedural nature patterns, listed in `services/patternCatalog.ts`. Each has two sliders, optional presets, why it works, what it costs, what it is good for in a game, and its real code to copy.

## Structure

- `<pattern>/` — one nested feature per pattern, named for the method (`fractal-clouds`, `voronoi-cracks`); the full list is the catalog, not this file. Its public module is `api/<name>Pattern.ts`; its `README.md` says how to copy it into a game.
- `types/naturePattern.types.ts` — `GpuPattern` (GLSL `col`, optional simulation) and `CpuPattern` (`make` + `draw`, and `motion` for one that takes a step every frame). A pattern may have `modes`: whole patterns (own sliders, texts, copy) that share its thumbnail and are picked on a mode switch; `modeLabel` names each on the switch. The pattern itself is the first choice and the thumbnail (lap jungle-canopy D3).
- `services/glslNoise.ts` — the shared GLSL noise library (`hash`, `hash2`, `noise`, `fbm`).
- `services/patternShaderSource.ts` — builds every fragment shader, live and copied: version line, optional comment, declarations (live: uniforms `uRes`, `SPAN`, `T`, `A`, `B`, `uSim`), noise helpers, the pattern, `main`.
- `services/webgl2PatternRenderer.ts` — one hidden WebGL2 context draws every GPU pattern and copies the picture into each visible 2D canvas (browsers allow few contexts per page); runs simulations as two float textures taking turns.
- `services/patternCatalog.ts` — every pattern in grid order, `SELECTABLE_PATTERNS` (with modes), `findPattern` / `findPatternGroup` / `listPatternModes`, slider formatting, cost text. `pattern-export/` — nested feature for what "Copy the maths" gives at the current slider values (plain GLSL or a three.js `ShaderMaterial` for GPU patterns, plain TypeScript for CPU patterns); see its README.
- `cpu-player/api/cpuPatternPlayer.ts` — keeps the CPU pattern on the stage: makes it, steps a moving one, times both.
- `cell-buckets/api/cellBuckets.ts` — sorts items into grid cells for neighbour searches; an algorithm that imports it lists its source in `copy.helperSources`.
- `pattern-link/` — nested feature: the address of a picture (`?pattern=…&a=…&b=…`), written and read back safely; see its README.
- `services/patternSubjects.ts` — the filter buttons above the grid. A pattern's `subject` (sky, water, ground, plants, animals, ice) says what its start picture shows most clearly.
- `estimated-cost/api/estimatedCost.ts` — cost of a pattern timed only in a software renderer: scaled by a pattern measured on both, and the sentence that says it is an estimate.
- `services/patternPainting.ts`, `services/canvasSize.ts`, `services/seededRandom.ts` — painting helpers.
- `hooks/` — `usePatternPlayground` (selection, its thumbnail group and modes, values per pattern and mode, pause; starts paused with reduced motion), `usePatternAddress` (keeps selection and values in the page address), `usePatternSubjectFilter`, `usePatternStage` (what the stage shows and its cost line), `useVisibleFrames` (the animation loop, only while the canvas is on screen), `usePatternThumbnail`, `usePatternSliders`, `usePatternExport` (format choice and the copy text), `useWebgl2Support`.
- `thumbnail-painting/` — nested feature: thumbnails painted near view, one at a time; see its README.
- `components/NaturePatternsView.tsx` and its parts (thumbnail grid, controls, details, code panel).

## Dependencies

- `react-router-dom` for the address.
- `@/components/common/Button`, `@/components/common/ChoiceButtonGroup`, `@/components/common/CopyButton`, `@/components/common/RangeSlider`, `@/shared/hooks/usePrefersReducedMotion`, `@/shared/utils/cn`.
- No WebGL library: raw WebGL2. Without WebGL2 the GPU pictures stay empty and a notice says so; CPU patterns still work.

## Decisions

- Pattern modules live in nested features with an `api/` folder: the public seam the architecture checks allow across nested features (lap nature-patterns D2).
- Renderer and noise library stay in this feature's `services/`: only this feature draws, and a game copies the file (D3).
- "Copy the maths" gives self-contained code at the current slider values, built from the same GLSL and algorithm files the app runs: GLSL or three.js for GPU patterns, TypeScript for CPU patterns (lap pattern-copy-export D1–D3). Sliders become constants named after their label (`COVER`), with `A`/`B` defined to them.
- GPU costs are measured on a Radeon RX 6600M at 824 × 889 px; CPU costs are measured live on the visitor's device (for a moving pattern the average step, without the drawing). A GPU cost that could not be measured on that chip says so in the app: the pattern sets `costNote` with the estimate and how it was made (lap jungle-canopy D6). The shared scaling and wording live in `estimated-cost/api/estimatedCost.ts`. A pattern whose code changed after it was measured scales its old figure (`estimateReworkedCost` in the same file, lap improve-weak-patterns D5). A GPU pattern without `costNote` is measured.
- Variants that need more than two numbers are modes of a pattern, not presets; modes keep the grid at one thumbnail per pattern (lap lsystem-branching D1).
- Grid order keeps look-alikes apart: the canopy sits between the two water pictures, with no green neighbour (lap jungle-canopy D8). Frost sits just before the ridges, far from the other dark picture with branches (lap frost-lichen-pattern D7). The leaf veins sit between sand ripples and rain rings, away from the leaf shapes (lap leaf-veins-pattern D10).
- A simulation says in words what its state channels hold and how it starts (`PatternSimulation.channels`, `startState`); the copy text reads them, so the exporter names no pattern (lap snowflake-pattern).
- A simulation that has to start again (when it is finished, or when a slider moves) does so inside its step shader, with its bookkeeping in a spare texel: the stage, the playground and the copy need nothing extra (lap snowflake-pattern D3, D4).
- A pattern may build on another pattern's algorithm file through its `api/` folder, one way only: `space-colonisation` grows its veins inside the outline from `fourier-leaf` and takes its growth points from `poisson-disc`. Its copy joins those files, so it still pastes without imports (lap leaf-veins-pattern D1).
- The no-WebGL notice names no count of processor patterns: a count went stale as patterns were added (lap leaf-veins-pattern D11).
- A processor pattern whose cost should not grow with the screen makes a fixed-size map and enlarges it when drawing (`droplet-erosion`: 192 × 192 cells, cubic B-spline). Its live cost line times `make` only, not the drawing (lap eroded-terrain D4).
- A processor pattern that is a picture rather than a list of pieces paints it in `make`, into an RGBA array its data carries, so the cost shown is the whole cost and the copied code gives the same picture; `draw` only puts it on the canvas (`shell-growth`, lap sea-shell-pattern D2).
- A processor pattern whose result is pieces a game can use (lines, widths, heights) returns those from `make` and paints in `draw`; its README then says what the painting costs, because the cost line leaves it out (`flow-accumulation`, lap river-network D3).
- A processor pattern may keep moving: `motion.step(data, values, seconds)` runs every frame while playing and on screen. Its sliders steer the running picture; it is made again only when a slider moves while paused. A change of canvas size only redraws it, because the cost line beside the canvas can change the canvas height (lap bird-flock D1, D2).
- A GPU pattern whose picture only changes with its sliders is `animated: false`: the stage draws it once per change and shows no pause button (`sky-scattering`, lap sky-scattering D3).
- Text and colours inside the canvases are part of each pattern (data), not theme tokens.
- The page address is where the choice and the slider values live: choosing a pattern or mode adds a history entry, sliders and presets rewrite the entry once they rest (lap app-links-grouping D3).
- Arriving by link, Back or Forward starts a simulation from scratch at the linked values. A link carries where the sliders are, not the path they took, so a simulation someone steered while it grew can look different (D4).
- Every pattern has one `subject`; the filter changes the grid only, never the picture on the stage, and hides thumbnails instead of removing them so they are not computed again (D6, D8, D9).
