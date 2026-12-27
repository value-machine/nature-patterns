# toolbox-map

## Purpose

The second view (`/toolbox`): a map of the methods games use to make nature from maths cheaply, grouped in 8 families, each with what it makes, where it runs, and how heavy it is. Filters: everything, live in this app, light enough for every frame, made once.

## Structure

- `types/toolboxMethod.types.ts` — method, family, filter.
- `services/toolboxMethods.ts` — the data, labels and `filterToolboxFamilies` (+ test).
- `hooks/useToolboxMap.ts` — filter state.
- `components/ToolboxMapView.tsx`, `components/ToolboxMethodRow.tsx`.

## Dependencies

- `@/components/common/ChoiceButtonGroup` (the filter), `@/shared/utils/cn`. Weight colours use the `success` / `warning` / `destructive` theme tokens.

## Decisions

- Methods marked `live` match a pattern in `nature-patterns`; when a pattern is added, set the row it demonstrates to live (or add one). A mode does not get a row of its own unless its method differs (frost and lichen share "Diffusion-limited aggregation"). When a row goes live, its `makes` text names what the pattern shows (pebbles for signed distance fields). The pattern's own README names its row; no list or count of methods is kept by hand.
- Game-specific marks from the source explainer ("in Merantau") were dropped; the app is game-neutral.
- One effect made in two ways gets a row per way, and only the way the app really runs is live: sky scattering along the view ray is, the lookup-table form is not (lap sky-scattering D1).
