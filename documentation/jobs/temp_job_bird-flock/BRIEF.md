# Brief — Pattern: flock of birds (boids), with patterns that keep moving on the processor

Task: same title · Lap: temp_job_bird-flock · Harness: v0.44.0

## Problem

Processor patterns are made once and drawn still, so methods that live by moving, such as boids, cannot be shown.

## Success check

A CPU pattern with `motion` is stepped every frame on the stage while playing and on screen, and not while paused; a murmuration uses it, and its copied code moves exactly like the app's.

## Owner test

app — watch the flock, pause it, move both sliders, read the cost line.

## In scope

- `motion` on `CpuPattern`, the stage hook, the cost line, the pause button, the copy text.
- `boids` pattern, catalog entry, toolbox row live.

## Out of scope

- Will NOT do: a web worker, a bird of prey, moving versions of other CPU patterns.
- Will NOT touch: `src/config/app-tasks.json`, `poisson-disc`, the WebGL renderer.

## Edges

| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| `nature-patterns` stage | `usePatternStage` makes CPU patterns on change; GPU loop | `motion` | new, optional |
| `nature-patterns/pattern-export` | copies the algorithm and an example | `helperSources`, `motion.entry` | ride |
| `nature-patterns/differential-growth` | own counting-sort grid | shared `cellBuckets` | ride (D6) |
| `toolbox-map` | "Boids" row, not live | flag | ride |

## Size

M by edges, run with a short plan here because of the time box. Cut into laps: none.

## Decisions

DECISIONS.md D1–D8. Claim check: inline; each edge was opened by the lap itself, no subagent.

## Plan

Acceptance test: `cpu-player/api/cpuPatternPlayer.test.ts` (motion) + `boids/api/boidsFlight.test.ts` (rules) + `pattern-export/api/patternExport.test.ts` (copy moves like the app).

1. Prototype the flight and its look. Done.
2. `motion`, player, stage hook, cost line, copy. Done.
3. Pattern, catalog, toolbox, READMEs. Done.
