# Links to a picture (`pattern-link`)

## Purpose

Turns a pattern or mode and its two slider values into the query part of an address, and back: `/?pattern=lsystem-tree&a=30&b=4`. A mode is named by its own id.

## Structure

- `api/patternLink.ts` — public: `buildPatternLink`, `readPatternLink` (never fails: every address gives a picture).
- `api/patternLink.test.ts` — start values and presets of every pattern survive a round trip; bad addresses fall back.

## Dependencies

- `@/features/nature-patterns/services/patternCatalog` for ids, slider ranges and start values.
- Used by `hooks/usePatternAddress` and `hooks/usePatternPlayground`.

## Decisions

- Ids and the names `pattern`, `a` and `b` are public: changing one breaks links people have shared. Slider labels may change freely (lap app-links-grouping D1).
- An unknown pattern gives the first pattern at its start values; a missing or non-number value gives that slider's start value; an out-of-range value gives the nearest end; a slider with a set step lands on a whole step (D2).
