/**
 * Seeded random numbers (Park–Miller), so a pattern looks the same on every visit and device.
 * Returns a function giving numbers in [0, 1).
 */
export function createSeededRandom(seed: number): () => number {
  let state = seed;
  return (): number => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}
