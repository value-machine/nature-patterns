# estimated-cost

## Purpose

Scales and words the cost of a GPU pattern that could not be timed on the reference graphics chip, so every estimate in the app is made and phrased the same way.

## Structure

- `api/estimatedCost.ts` (+ test) — the only public module.

## Dependencies

- None.

## Decisions

- A nested feature, not a file in the parent's `services/`: several patterns use it, nothing else in the parent does, and the parent is at its size budget.
- A pattern that was measured and then changed is scaled by its own old figure (`estimateReworkedCost`), not by another pattern: it is the same kind of code, so the ratio carries over best (lap improve-weak-patterns D5).
