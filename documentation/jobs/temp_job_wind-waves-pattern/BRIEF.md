# Brief — wind-waves-pattern

## Problem

The toolbox map lists "Sums of sines and Gerstner waves" (rolling swell, sharp crests) without a live example, and the playground has no open-water surface. Backlog task "Add a wind-driven waves pattern" (owner-approved, orchestrated lap).

## Success check

A thirteenth pattern, `wind-waves`, runs live on the GPU: ~20 sharpened sine waves `2A·((sin(D·x·w + t·φ)+1)/2)^k` summed with closed-form normals, directions spread around one wind direction, amplitude ×0.9 and sharpness `round(16·(n−i)/n)` per wave; shaded with a Fresnel (Schlick) mix from deep water to sky white and a fake subsurface glow from the height above the trough. Two sliders: crest sharpness (start 24) and wind spread (start 0.73), D7. "Copy the maths" gives working GLSL and three.js for it; the toolbox row is marked live. Lint, type-check, arch:check, structure, tests and build pass.

## Owner test

`app`: pick the new thumbnail in the preview, move both sliders, copy the maths.

## In scope

- New nested feature `src/features/nature-patterns/wind-waves/` (`api/windWavesPattern.ts`, `README.md`), modelled on `caustics/`.
- Catalog entry (placed after caustics), toolbox row `live: true`, the "twelve" in copy dropped (count-free, D6); test counts → 13.

## Out of scope

- Will NOT change the renderer, the uniform set (`A`, `B`, `T`, `SPAN`, `uRes`) or the export pipeline: the pattern fits them as is.
- Will NOT add Gerstner (horizontal) displacement or a 3D mesh: the playground is a top-down 2D view, so only height and normals are used.
- Will NOT copy code from the jysandy/Gradient repo (no licence): GLSL written here from the published formulas (post + GPU Gems ch. 1).
- Will NOT touch `recursive-branching/` (parallel L-system lap).

## Edges

| Area | Kind | Note |
|---|---|---|
| `nature-patterns/<pattern>/` modules | new | same shape as `caustics` (GpuPattern, `col(vec2 p)`) |
| `nature-patterns/services/patternCatalog.ts` | ride | one import + one list entry |
| `toolbox-map/services/toolboxMethods.ts` | ride | `live` flag only |
| `pattern-export/` | ride | no change; its tests run over every catalog pattern |

## Size

S (one new module plus registry lines and copy counts).
