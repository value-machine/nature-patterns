# Brief — Pattern: leaf veins by space colonisation

Task: Pattern: leaf veins by space colonisation · Lap: temp_job_leaf-veins-pattern · Harness: v0.44.0

## Problem

The playground has no grown venation: the toolbox row "Space colonisation" is not live, and the leaf-shapes pattern draws only a midrib and straight side veins, so a game maker who wants veins that fill a leaf has nothing to look at or copy.

## Success check

Grown from one stalk node, the veins reach every growth point (none is left; after the stub trim of D9 each lies within the kill distance plus two steps of a vein), each node hangs on exactly one earlier node at one step's distance, widths follow tips 1 and parent = cube root of the sum of child widths cubed; and the copied TypeScript of the new pattern grows exactly what the app grows (the existing `patternExport` test, which runs for every CPU pattern in the catalog).

## Owner test

app — open the new thumbnail in the preview: one large green leaf on a dark ground, pale veins from the stalk that fill the blade, thicker near the stalk, reading as a real leaf's veins; move both sliders; check 400 px wide and light / dark; press Copy the maths; the toolbox map row "Space colonisation" is marked live.

## In scope

- New nested feature `src/features/nature-patterns/space-colonisation/`: `api/veinGrowth.ts` (pure, no imports), `api/veinGrowth.test.ts`, `api/leafVenation.ts` and its test (one leaf outline from `fourier-leaf/api/leafOutline`, growth points from `poisson-disc/api/poissonDiscPlacement`, the growth), `api/spaceColonisationPattern.ts` (a `CpuPattern`), `README.md`.
- The no-WebGL notice in `components/NaturePatternsView.tsx` loses its stale count (D11).
- One line in `services/patternCatalog.ts`; the feature README's pattern list; the toolbox row "Space colonisation" set to `live: true`; the count tests (`patternCatalog.test.ts`, `HomePage.test.tsx`) and the pattern lists in `README.md`, `index.html`.

## Out of scope

- Will NOT do: an animation of the growth (CPU patterns are made once and drawn still) — excluded.
- Will NOT do: closed loops between veins (Runions' closed venation), a leaf that grows while its veins form, tree crowns or roots by the same method — deferred.
- Will NOT do: a third slider, modes, or a choice of leaf outline; the outline is one fixed `LeafShape`.
- Will NOT touch: `fourier-leaf` and `poisson-disc` code (imported as they are), the renderer, the export code, `src/config/app-tasks.json`.

## Edges

| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| `nature-patterns/services/patternCatalog.ts` | `NATURE_PATTERNS` lists 15 patterns in grid order; `SELECTABLE_PATTERNS` adds modes | one import + one array entry | ride |
| `nature-patterns/types` (`CpuPattern`), `services/patternPainting.ts` | `paintCpuPattern` calls `make(width, height, values)` then `draw(ctx, data)` and times `make`; `describePatternCost` shows that time as measured on the device | implement `CpuPattern` | ride |
| `nature-patterns/pattern-export/` | `buildTypeScriptExport` strips imports from `copy.algorithmSource`, adds the seeded random helper when `usesRandom`, then `copy.example`; its test runs every CPU pattern in `SELECTABLE_PATTERNS` at `a.max`, `b.min` and compares with `make` | fill `copy` (several algorithm files joined into `algorithmSource`) | ride |
| `nature-patterns/fourier-leaf/api/leafOutline.ts` | exports `LeafShape` and `leafOutline(shape, points)` (edge as x, y pairs, longest reach 1, first point at the stalk end) | import, no change | ride |
| `nature-patterns/poisson-disc/api/poissonDiscPlacement.ts` | exports `placeSpacedPoints({ width, height, gap, vary, random })` over a rectangle, at most 4000 points | import, no change | ride |
| `nature-patterns/space-colonisation/` | Not found | new folder with `api/` | new — the vision's "one folder + one catalog line" |
| `toolbox-map/services/toolboxMethods.ts` | row "Space colonisation" exists with `live: false` | set `live: true` | ride |
| `src/pages/HomePage.test.tsx` | counts the thumbnail buttons on the page (15) | the count only | ride |
| `nature-patterns/components/NaturePatternsView.tsx` | the no-WebGL notice says "three patterns made on the processor" (stale) | drop the count (added after the claim check) | ride |

Overrun rule (skill-loop D51): a diff that touches a feature area **not** in this table stops the lap.

## Foundation signals

- none met. Absorbed: none.

## Size

S — one new nested feature (four files and a README), one catalog line, one toolbox flag; no shared code changed. The backlog said M; the edges are those of the `fourier-leaf` lap, which was S, and the one unproven part (the look) was tried in a throwaway sketch before this brief.
Cut into laps: none.

## Decisions

DECISIONS.md rows D1–D12.
Claim check: 11 confirmed · 0 refuted · 0 unverifiable (read-only subagent). It added: the no-WebGL notice in `components/NaturePatternsView.tsx` says "three patterns made on the processor" while four thumbnails are processor patterns (fixed in this lap, D11).

## Plan

Acceptance test: `src/features/nature-patterns/space-colonisation/api/veinGrowth.test.ts` (written first, failing until the module existed) plus the existing `pattern-export/api/patternExport.test.ts` row for `space-colonisation`. The look is checked in headless Chromium against the dev server: 1280 px light, 400 px dark, both presets.

Conflict & compliance: `file-placement` (nested feature with `api/` and a README, allowed by the generic nested-feature rule; no whitelist change), `code-style` § Naming (`veinGrowth`, `growVeins`, `isInsideOutline` named for what they do; the growth file knows nothing about leaves), `testing` (TDD for the pure step; names `should … when …`), `architecture` § Don't reinvent (bespoke maths, about 200 lines, no package; outline and point placement reused through their `api/` files, imports one way), § Performance (points × nodes comparisons once each, measured). No new package, no protected file.

| Phase | Goal | Gate | Status |
|---|---|---|---|
| 0 | Throwaway sketch outside the repo: does open space colonisation in a fixed leaf read as a leaf? | pictures | Done — yes; it also showed the stall (D7) |
| 1 | `veinGrowth.ts` and its test | Vitest | Done |
| 2 | `leafVenation.ts`, pattern, catalog line, toolbox flag, count tests | Vitest, `type-check`, browser pictures | Done |
| 3 | READMEs, lists in docs, decision log | tooling gate list | Done |

### Notes during development

- The export test compares copy and app at 2000 points, kill 0.6 %.
- Debt signal F3-like, outside the lap: `poisson-disc/api/poissonDiscPlacement.ts` takes about half of this pattern's `make` (31 of 59 and 72 of 149 thousandths of a second in a software browser): it stops only after 2,500 misses in a row and builds a new array per neighbour test. Reported to the orchestrator as a `Foundation:` task (threads leave `app-tasks.json` alone).
- Check round 1 (two read-only reviewers): 0 blockers; fixed 9 warnings — `length` is now the real stalk-to-tip length, the gradient ends at the tip, the app text says veins branch from their sides and that stubs are trimmed, a fork keeps one branch when trimming, the stall guard and the trim have tests that fail without them, markers on two second copies, 7 lint warnings cleared.
- Cost, headless Chromium (software), median of 9 runs of `make` after the check fixes: start values 54 ms at 824 × 889; highest settings 108 ms (up to 149 in other runs); lowest 12 ms; at 336 × 340 (phone stage) 49 and 123 ms. With the processor slowed four times: 280, 542, 58, 263, 622 ms.
