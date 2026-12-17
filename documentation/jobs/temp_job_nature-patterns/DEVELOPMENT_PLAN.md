# Development plan — nature-patterns

Brief: `BRIEF.md` · Size M · Acceptance test: `src/pages/HomePage.test.tsx` (12 pattern buttons; chosen pattern shows sliders, presets and code; reset restores start values).

## Pattern & precedent

Shader playgrounds (Shadertoy, The Book of Shaders) show one fragment shader per pattern with uniforms for time and parameters; this app follows that shape with two named uniforms `A`, `B`, time `T` and a position in metres. One shared WebGL context copied into 2D canvases is the common answer to the browser's per-page context limit (also used by three.js `WebGLRenderer` multi-view examples). Reaction-diffusion as two float textures taking turns is the standard GPU ping-pong. No divergence from precedent.

## Conflict & compliance

- Reuse check: no package (three.js, regl, twgl) — the owner asked for raw WebGL2 and no heavy dependencies; the renderer is ~200 lines.
- Placement: nested features with `api/` as public seam (D2); renderer and noise in the feature (D3); `RangeSlider` in the kit (generic control); `usePrefersReducedMotion` in `shared/hooks`.
- Removal: harness overview sample (feature, page, test, route, image, README image, DOC_INDEX row).

## Phases

| # | Phase | Gate | Status |
|---|-------|------|--------|
| 1 | Types, noise library, shader source, renderer, seeded random | `pnpm type-check` | Done |
| 2 | 12 pattern modules (9 GPU, 3 CPU) + catalog + source-code view | type-check, unit tests for the CPU maths and catalog | Done |
| 3 | Hooks and components; home page; `/toolbox` with toolbox-map feature | acceptance test, lint without new warnings | Done |
| 4 | Remove harness overview; renames (package, Worker, title, top bar, favicon); vision ACTIVE; READMEs | `validate:structure`, `arch:check`, `validate:feature-docs:strict`, `validate:feature-size` | Done |
| 5 | Browser check at 400 px and 700 px, light and dark | live in the preview pane, no console errors | Done |

## Notes

- `dtcgTokens.test.ts` fails locally on Windows on `main` too (Terrazzo CLI loads `vite.config.ts`); not touched by this lap.
- Main bundle size warning (622 kB) predates this lap; the playground is its own 44 kB lazy chunk.
