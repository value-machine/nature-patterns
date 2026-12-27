# Processor pattern player (`cpu-player`)

## Purpose

Keeps the processor pattern shown on the stage: makes it, moves it on every frame when it has `motion`, and times both for the cost line.

## Structure

- `api/cpuPatternPlayer.ts` — `createCpuPatternPlayer()`: `show` after a choice, a slider or a size change; `advance` once per frame while playing.
- `api/cpuPatternPlayer.test.ts` — when a pattern is made again and when it goes on, and the step time.

## Dependencies

- `@/features/nature-patterns/types/naturePattern.types` (types only).
- `@/features/nature-patterns/services/patternPainting` — makes and paints a pattern.
- Used by `@/features/nature-patterns/hooks/usePatternStage`.
