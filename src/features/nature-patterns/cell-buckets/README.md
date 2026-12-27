# Neighbour cells (`cell-buckets`)

## Purpose

Sorts items into grid cells, so a processor pattern finds an item's neighbours without comparing every pair.

## Structure

- `api/cellBuckets.ts` — `sortIntoCells(cellOf, cellCount)`: a counting sort without lists; the caller decides what a cell is, so it works in two or three dimensions.
- `api/cellBuckets.test.ts` — its test.

## Dependencies

- None. Used by `differential-growth` and `boids`; an algorithm that imports it lists its source in `copy.helperSources`, so the copied code stands on its own.
