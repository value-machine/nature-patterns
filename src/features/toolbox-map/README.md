# toolbox-map

## Purpose

The second view (`/toolbox`): a map of the methods games use to make nature from maths cheaply, grouped in 8 families, each with what it makes, where it runs, and how heavy it is. Filters: everything, live in this app, light enough for every frame, made once.

## Structure

- `types/toolboxMethod.types.ts` — method, family, filter.
- `services/toolboxMethods.ts` — the data, labels and `filterToolboxFamilies` (+ test).
- `hooks/useToolboxMap.ts` — filter state.
- `components/ToolboxMapView.tsx`, `components/ToolboxMethodRow.tsx`.

## Dependencies

- `@/shared/utils/cn`. Weight colours use the `success` / `warning` / `destructive` theme tokens.

## Decisions

- A live row whose pattern works another way than games usually do keeps the usual way in its text: "Wind sway" says mesh and vertex shader, the `wind-sway` pattern draws per pixel (lap wind-meadow).
- Methods marked `live` match a pattern in `nature-patterns`; when a pattern is added, set the row it demonstrates to live (or add one). The pattern's own README names its row; no list or count of methods is kept by hand.
- Game-specific marks from the source explainer ("in Merantau") were dropped; the app is game-neutral.
