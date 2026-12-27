# toolbox-map

## Purpose

The second view (`/toolbox`): a map of 56 methods games use to make nature from maths cheaply, grouped in 8 families, each with what it makes, where it runs, and how heavy it is. Filters: everything, live in this app, light enough for every frame, made once.

## Structure

- `types/toolboxMethod.types.ts` — method, family, filter.
- `services/toolboxMethods.ts` — the data, labels and `filterToolboxFamilies` (+ test).
- `hooks/useToolboxMap.ts` — filter state.
- `components/ToolboxMapView.tsx`, `components/ToolboxMethodRow.tsx`.

## Dependencies

- `@/shared/utils/cn`. Weight colours use the `success` / `warning` / `destructive` theme tokens.

## Decisions

- Methods marked `live` match a pattern in `nature-patterns`; keep them in step when a pattern is added ("Sums of sines and Gerstner waves" → `wind-waves`, "Dead leaves and texture bombing" → `crown-canopy`, "Cellular automata" → `snowflake-growth`, "Differential growth" → `differential-growth`, "Growth-line records (shell pigment)" → `shell-growth`, "Diffusion-limited aggregation" → `diffusion-aggregation`).
- Game-specific marks from the source explainer ("in Merantau") were dropped; the app is game-neutral.
