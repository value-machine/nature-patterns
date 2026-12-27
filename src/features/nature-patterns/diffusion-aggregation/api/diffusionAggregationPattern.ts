import type { CpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";
import {
  growAggregate,
  type Aggregate,
} from "@/features/nature-patterns/diffusion-aggregation/api/aggregateGrowth";
import { paintAggregate } from "@/features/nature-patterns/diffusion-aggregation/api/aggregatePainting";
import { lichenAggregationPattern } from "@/features/nature-patterns/diffusion-aggregation/api/lichenAggregationPattern";
import algorithmSource from "@/features/nature-patterns/diffusion-aggregation/api/aggregateGrowth.ts?raw";

/** Particle radius = √area / this: smaller particles, finer ferns, more work. */
const FINENESS = 310;
const SEED = 7;

/** Frost on a window: ice ferns growing up from the bottom edge. */
export const diffusionAggregationPattern: CpuPattern<Aggregate> = {
  kind: "cpu",
  id: "diffusion-aggregation",
  subject: "ice",
  name: "Frost on a window",
  a: { label: "Stickiness", min: 0.1, max: 1, initial: 0.3 },
  b: { label: "Crystals", min: 500, max: 4000, initial: 3400, step: 50 },
  modeLabel: "Frost",
  modes: [lichenAggregationPattern],
  presets: [
    { label: "Thin ferns", a: 1, b: 2500 },
    { label: "Dense rime", a: 0.1, b: 4000 },
  ],
  text: {
    how: "Water molecules wander at random, one at a time. The first to touch the cold edge freezes there; every later one freezes where it first touches ice. Nothing steers them, yet ferns appear.",
    formula: "walk at random → on touch, stick with chance p",
    why: "A wanderer almost always meets a tip before it finds its way into a gap, so tips grow and gaps starve. Window frost, mineral ferns in rock, soot and lightning grow in much the same way.",
    goodFor:
      "Frost on glass, ice creeping over a pond, lightning, magical cracks, coral fans, roots and river deltas: grow it once, then reveal it in arrival order to animate the growth for free.",
  },
  copy: {
    algorithmSource,
    usesRandom: true,
    entry: "growFrost",
    example: ({
      a,
      b,
    }) => `/** Frost growing up from the bottom edge of \`width\` × \`height\` pixels, in arrival order. */
export function growFrost(width: number, height: number): Aggregate {
  return growAggregate({
    width,
    height,
    from: "edge",
    count: ${b},
    radius: Math.sqrt(width * height) / ${FINENESS},
    stickiness: ${a},
    random: createSeededRandom(${SEED}),
  });
}`,
  },
  make(width, height, { a, b }) {
    return growAggregate({
      width,
      height,
      from: "edge",
      count: b,
      radius: Math.sqrt(width * height) / FINENESS,
      stickiness: a,
      random: createSeededRandom(SEED),
    });
  },
  draw(ctx, frost) {
    const { width, height } = ctx.canvas;
    const r = frost.radius;
    const glass = ctx.createLinearGradient(0, 0, 0, height);
    glass.addColorStop(0, "#0d1f3a");
    glass.addColorStop(0.6, "#1a3a5c");
    glass.addColorStop(1, "#3d6a8a");
    ctx.fillStyle = glass;
    ctx.fillRect(0, 0, width, height);
    // Thick where much ice hangs on a piece, hair-thin at the tips.
    const body = (n: number): number => r * Math.min(2.6, 0.55 + 0.34 * Math.log2(n));
    paintAggregate(ctx, frost, [
      // Six wide, faint coats first, each narrower than the last: the misted glass around the ice.
      ...[4.8, 3.9, 3.1, 2.4, 1.8, 1.3].map((k) => ({
        width: (n: number) => body(n) * k + r * k,
        colour: () => "rgba(178,216,246,.026)",
      })),
      // The ice: old ice is thick and white, fresh tips are thin and glassy blue.
      {
        width: body,
        colour: (_n, age) =>
          `hsl(${200 + age * 8} ${55 + age * 30}% ${97 - age * 14}% / ${1 - age * 0.35})`,
      },
    ]);
  },
};
