import type { CpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";
import {
  placeSpacedPoints,
  type SpacedPoint,
} from "@/features/nature-patterns/poisson-disc/api/poissonDiscPlacement";
import algorithmSource from "@/features/nature-patterns/poisson-disc/api/poissonDiscPlacement.ts?raw";

/** A round crown seen from above: a shadow and three rings of green. */
function drawCrown(ctx: CanvasRenderingContext2D, [x, y, r]: SpacedPoint, variant: number): void {
  const rings: [number, string[]][] = [
    [1, ["#3f5526", "#49602a", "#35491f"]],
    [0.74, ["#5d7631", "#6b8439", "#54692d"]],
    [0.4, ["#8b9d4a", "#9fb257", "#7f9440"]],
  ];
  ctx.fillStyle = "rgba(20,30,12,.35)";
  ctx.beginPath();
  ctx.arc(x + r * 0.16, y + r * 0.2, r, 0, 7);
  ctx.fill();
  for (const [k, colours] of rings) {
    ctx.fillStyle = colours[variant % 3];
    ctx.beginPath();
    for (let i = 0; i <= 22; i++) {
      const angle = (i / 22) * 6.283;
      const q = r * k * (0.9 + 0.1 * Math.sin(angle * 7 + variant));
      ctx.lineTo(
        x - r * (1 - k) * 0.22 + Math.cos(angle) * q,
        y - r * (1 - k) * 0.26 + Math.sin(angle) * q
      );
    }
    ctx.fill();
  }
}

/** Left half: random places. Right half: the same kind of trees, spaced. */
interface SpacedTrees {
  spaced: SpacedPoint[];
  random: SpacedPoint[];
}

/** Trees that keep their distance: random placement (left) against Poisson-disc spacing (right). */
export const poissonDiscPattern: CpuPattern<SpacedTrees> = {
  kind: "cpu",
  id: "poisson-disc",
  name: "Trees that keep their distance",
  subject: "plants",
  a: { label: "Room per tree", min: 0.03, max: 0.12, initial: 0.06 },
  b: { label: "Open places", min: 0, max: 1, initial: 0 },
  text: {
    how: "Left: every tree picks a random place. Right: the same kind of trees, but a tree is refused if another stands too close.",
    formula: "accept only if distance ≥ room",
    why: "Crowns and roots compete for light and water, so a young tree in the shadow of another dies.",
    goodFor:
      "Forests, rocks, bushes, camps or villages that keep their distance: close together in good ground, far apart on poor ground.",
  },
  copy: {
    algorithmSource,
    usesRandom: true,
    entry: "placeTrees",
    example: ({
      a,
      b,
    }) => `/** Places trees over an area of \`width\` × \`height\` pixels; each is [x, y, radius]. */
export function placeTrees(width: number, height: number): SpacedPoint[] {
  return placeSpacedPoints({
    width,
    height,
    gap: ${a} * height * 1.2,
    vary: ${b},
    random: createSeededRandom(5),
  });
}`,
  },
  make(width, height, { a, b }) {
    const gap = a * height * 1.2;
    const spaced = placeSpacedPoints({
      width: width / 2,
      height,
      gap,
      vary: b,
      random: createSeededRandom(5),
    });
    const rnd = createSeededRandom(9);
    const random = spaced.map((): SpacedPoint => [rnd() * (width / 2), rnd() * height, gap * 0.42]);
    return { spaced, random };
  },
  draw(ctx, { spaced, random }) {
    const { width, height } = ctx.canvas;
    ctx.fillStyle = "#b59a63";
    ctx.fillRect(0, 0, width, height);
    random.forEach((p, i) => drawCrown(ctx, p, i));
    ctx.save();
    ctx.beginPath();
    ctx.rect(width / 2, 0, width / 2, height);
    ctx.clip();
    ctx.fillStyle = "#b59a63";
    ctx.fillRect(width / 2, 0, width / 2, height);
    spaced.forEach((p, i) => drawCrown(ctx, [p[0] + width / 2, p[1], p[2]], i));
    ctx.restore();
    ctx.fillStyle = "#f4f6e6";
    ctx.fillRect(width / 2 - 1, 0, 3, height);
  },
};
