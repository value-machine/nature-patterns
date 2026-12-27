# Brief — Pattern: sea shell (logarithmic coil with Meinhardt pigment)

Task: Pattern: sea shell (logarithmic coil with Meinhardt pigment) · Lap: temp_job_sea-shell-pattern · Harness: v0.44.0

## Problem

The owner picked a sea shell from a live sketch (cream nautilus-like shell on a dark ground, shaded round across the whorl, brown radial stripes); the playground has no pattern that records growth over time.

## Success check

A fifteenth pattern, `shell-growth`, is made on the processor: a logarithmic coil whose rim is `W` times narrower one turn back, striped by a seeded Meinhardt activator–inhibitor row of cells that fires about "stripes per turn" pulses per turn; the copied TypeScript returns exactly the shell the app makes.

## Owner test

app — pick the "Coiled sea shell" thumbnail in the preview, move both sliders, try the presets, copy the maths.

## In scope

- New nested feature `src/features/nature-patterns/shell-growth/` (algorithm file with no imports, its test, pattern file, README).
- Catalog entry, a toolbox map row marked live, counts in tests and copy (15 patterns, 55 methods), README lines.

## Out of scope

- Will NOT do: an animated growing shell, other pigment regimes (blotches, tents) as modes, a 3D shell — deferred.
- Will NOT touch: the renderer, the `CpuPattern` type, the export pipeline, `src/config/app-tasks.json` (orchestrator owns it), other patterns.

## Edges

| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| `nature-patterns/<pattern>/` | `phyllotaxis` is a `CpuPattern`: `make` → data, `draw` paints, `copy` gives its algorithm file | new folder `shell-growth/` | new — same shape as `phyllotaxis` |
| `nature-patterns/services/patternCatalog.ts` | `NATURE_PATTERNS` lists 14 patterns in grid order | one import, one entry | ride |
| `nature-patterns/pattern-export/` | its test runs every CPU pattern's copied code and compares with `make` | none | ride — no change |
| `toolbox-map/services/toolboxMethods.ts` | 54 methods; `live` marks those with a pattern | one new row in "Growth" | ride |

Overrun rule (skill-loop D51): a diff that touches a feature area **not** in this table stops the lap.

## Foundation signals

- none met. Absorbed: none.

## Size

S — one new nested feature plus registry lines and counts.
Cut into laps: none.

## Decisions

DECISIONS.md D1–D8.
Claim check: 4 confirmed · 0 refuted · 0 unverifiable · inline (thread: the four Edges claims were read in the files and are exercised by the passing catalog, export and toolbox tests)

## Plan

Acceptance test: `src/features/nature-patterns/shell-growth/api/shellGrowth.test.ts` (coil ratio, pulse rhythm, stripe count, painted picture) plus the existing `pattern-export/api/patternExport.test.ts` case for `shell-growth`.

1. Algorithm file and its test (TDD applies: pure functions) — gate: `pnpm vitest run src/features`. Done.
2. Pattern file, catalog entry, toolbox row, counts, READMEs — gate: type-check, lint, arch:check, validate:structure, feature-size, feature-docs, tests, build. Done.
3. Look at it in a real browser at 1280 and 400 px, light and dark; time it — Done.
