# Painting the thumbnails (`thumbnail-painting`)

## Purpose

Fills the thumbnail grid without holding up the page: a thumbnail is painted once it comes near view, one at a time, in turns with room between. A filtered-out (hidden) thumbnail is not near view, so it is painted when it is shown.

## Structure

- `api/thumbnailPainting.ts` — public: `paintThumbnailWhenNear(canvas, pattern)`, used by `usePatternThumbnail`; tested in `api/thumbnailPainting.test.ts`.
- `services/nearView.ts` — one IntersectionObserver for all thumbnails, so they come in page order.
- `services/turnQueue.ts` (and its test) — runs jobs turn by turn: quick ones first, slow ones last; a blocked job (graphics context lost) lets the others go first.
- `services/thumbnailJob.ts` — one thumbnail as a job; a simulation warms up over many turns, sized to the speed of the device.

## Dependencies

- `@/features/nature-patterns/services/webgl2PatternRenderer`, `services/patternPainting`, `types/naturePattern.types`.

## Decisions

- A thumbnail grows its own `still` copy of a simulation at the start values. When painted, the copy becomes the stage's simulation, unless the stage has one or a link has claimed it (lap fast-first-load D2).
