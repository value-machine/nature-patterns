import type { CpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";
import { growShell, type SeaShell } from "@/features/nature-patterns/shell-growth/api/shellGrowth";
import algorithmSource from "@/features/nature-patterns/shell-growth/api/shellGrowth.ts?raw";

/** Seed of the small differences between pigment cells: the same shell on every visit. */
const SHELL_SEED = 11;

/** A coiled sea shell: a logarithmic spiral, striped by pigment cells along its growing lip. */
export const shellGrowthPattern: CpuPattern<SeaShell> = {
  kind: "cpu",
  id: "shell-growth",
  name: "Coiled sea shell",
  subject: "animals",
  a: { label: "Widening per turn", min: 1.6, max: 4.5, initial: 3 },
  b: { label: "Stripes per turn", min: 6, max: 40, initial: 16, step: 1 },
  presets: [
    { label: "Nautilus", a: 3, b: 16 },
    { label: "Tight coil, fine stripes", a: 1.8, b: 34 },
    { label: "Wide and bold", a: 4.2, b: 8 },
  ],
  text: {
    how: "The shell only grows at its lip. Each turn the lip gets the same number of times wider, which gives the coil. A row of cells along the lip switch pigment on and off, and every growth line keeps what they did.",
    formula: "radius = r₀ · W^(turns);  a += a²/b − a,  b += a² − b (b slower)",
    why: "Growing by a fixed ratio keeps the shape the same at every size. The pigment makes more of itself and, more slowly, of what stops it, so it comes in pulses; the shell is the record of those pulses over time.",
    goodFor:
      "Shells, snails, ammonite fossils, horns and tusks. Grow it once and keep the picture as a texture; the pigment record alone also wraps round a 3D shell.",
  },
  copy: {
    algorithmSource,
    usesRandom: true,
    entry: "growSeaShell",
    example: ({
      a,
      b,
    }) => `/** The shell for a picture of \`width\` × \`height\` pixels; \`pixels\` is the RGBA picture. */
export function growSeaShell(width: number, height: number): SeaShell {
  return growShell({
    width,
    height,
    expansion: ${a},
    stripesPerTurn: ${b},
    random: createSeededRandom(${SHELL_SEED}),
  });
}`,
  },
  make(width, height, { a, b }) {
    return growShell({
      width,
      height,
      expansion: a,
      stripesPerTurn: b,
      random: createSeededRandom(SHELL_SEED),
    });
  },
  draw(ctx, shell) {
    const image = ctx.createImageData(shell.width, shell.height);
    image.data.set(shell.pixels);
    ctx.putImageData(image, 0, 0);
  },
};
