import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";

/** Width and height of the simulation grid, in cells. */
export const REACTION_DIFFUSION_SIZE = 256;

/**
 * Start state: substance u = 1 everywhere, with 26 square drops of v. Red channel = u,
 * green = v. Uploaded as RGBA16F (no premultiplied alpha, or it starts empty).
 */
export function createReactionDiffusionSeed(size: number = REACTION_DIFFUSION_SIZE): Float32Array {
  const rnd = createSeededRandom(77);
  const d = new Float32Array(size * size * 4);
  for (let i = 0; i < size * size; i++) d[i * 4] = 1;
  for (let k = 0; k < 26; k++) {
    const x = Math.floor(rnd() * size);
    const y = Math.floor(rnd() * size);
    for (let j = -7; j < 8; j++) {
      for (let i = -7; i < 8; i++) {
        const q = (((y + j + size) % size) * size + ((x + i + size) % size)) * 4;
        d[q] = 0.5;
        d[q + 1] = 0.45 + rnd() * 0.1;
      }
    }
  }
  return d;
}
