import type { CpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";
import {
  growAggregate,
  type Aggregate,
} from "@/features/nature-patterns/diffusion-aggregation/api/aggregateGrowth";
import { paintAggregate } from "@/features/nature-patterns/diffusion-aggregation/api/aggregatePainting";
import algorithmSource from "@/features/nature-patterns/diffusion-aggregation/api/aggregateGrowth.ts?raw";

/** Particle radius = shortest side / this. */
const FINENESS = 230;
const SEED = 11;

/** Lichen on a stone: the same growth, out from one seed in the middle. */
export const lichenAggregationPattern: CpuPattern<Aggregate> = {
  kind: "cpu",
  id: "lichen-aggregation",
  subject: "ice",
  name: "Lichen on a stone",
  a: { label: "Stickiness", min: 0.08, max: 0.6, initial: 0.12 },
  b: { label: "Size", min: 300, max: 1800, initial: 1500, step: 50 },
  modeLabel: "Lichen",
  text: {
    how: "One spore lands in the middle. Water and nutrients drift in at random from all sides, and the lichen grows where they first touch it, so the outer lobes are fed and the inside waits.",
    formula: "walk at random → on touch, stick with chance p",
    why: "Whatever arrives from outside reaches the rim first. The rim grows, the hollows are starved, and a round patch with a lobed, branching edge is left.",
    goodFor:
      "Lichen and moss patches on rock and bark, mould, rust blooms, coral seen from above, stains that spread. Low stickiness gives a crust, high stickiness a fern.",
  },
  copy: {
    algorithmSource,
    usesRandom: true,
    entry: "growLichen",
    example: ({
      a,
      b,
    }) => `/** One lichen growing out from the middle of \`width\` × \`height\` pixels, in arrival order. */
export function growLichen(width: number, height: number): Aggregate {
  return growAggregate({
    width,
    height,
    from: "centre",
    count: ${b},
    radius: Math.min(width, height) / ${FINENESS},
    stickiness: ${a},
    random: createSeededRandom(${SEED}),
  });
}`,
  },
  make(width, height, { a, b }) {
    return growAggregate({
      width,
      height,
      from: "centre",
      count: b,
      radius: Math.min(width, height) / FINENESS,
      stickiness: a,
      random: createSeededRandom(SEED),
    });
  },
  draw(ctx, lichen) {
    const { width, height } = ctx.canvas;
    const r = lichen.radius;
    const stone = ctx.createRadialGradient(
      width * 0.4,
      height * 0.35,
      0,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.75
    );
    stone.addColorStop(0, "#8d8a84");
    stone.addColorStop(1, "#5f5d5a");
    ctx.fillStyle = stone;
    ctx.fillRect(0, 0, width, height);
    // Fat pieces that run into each other make a crust; lobes are widest at their tips, as on real lichen.
    const body = (n: number): number => r * Math.max(2.5, 4.3 - 0.45 * Math.log2(n));
    paintAggregate(ctx, lichen, [
      {
        width: (n) => body(n) + r * 1.4,
        colour: () => "rgba(30,28,24,.3)",
        offset: [r * 0.5, r * 0.8],
      },
      // The rim: paler than the body.
      { width: (n) => body(n) + r * 0.7, colour: () => "#d8d2a8" },
      // The old middle goes grey-green, the young edge stays yellow-orange.
      {
        width: body,
        colour: (_n, age) => `hsl(${70 - age * age * 26} ${18 + age * age * 50}% ${52 + age * 3}%)`,
      },
      // A soft, slightly lighter core gives each lobe a rounded back.
      {
        width: (n) => body(n) * 0.5,
        colour: (_n, age) =>
          `hsl(${70 - age * age * 26} ${22 + age * age * 50}% ${60 + age * 3}% / .35)`,
        offset: [-r * 0.3, -r * 0.4],
      },
    ]);
  },
};
