import type { CpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";
import {
  growFoldedLoop,
  type FoldedLoop,
} from "@/features/nature-patterns/differential-growth/api/differentialGrowth";
import cellBucketsSource from "@/features/nature-patterns/cell-buckets/api/cellBuckets.ts?raw";
import algorithmSource from "@/features/nature-patterns/differential-growth/api/differentialGrowth.ts?raw";

/** A smooth closed curve through the middles of the loop's edges (no corners at the points). */
function traceLoop(ctx: CanvasRenderingContext2D, points: Float32Array): void {
  const n = points.length / 2;
  const mid = (i: number): [number, number] => {
    const a = (i % n) * 2;
    const b = ((i + 1) % n) * 2;
    return [(points[a] + points[b]) / 2, (points[a + 1] + points[b + 1]) / 2];
  };
  ctx.beginPath();
  ctx.moveTo(...mid(0));
  for (let i = 1; i <= n; i++) {
    const a = (i % n) * 2;
    ctx.quadraticCurveTo(points[a], points[a + 1], ...mid(i));
  }
  ctx.closePath();
}

/** Soft bands painted inward from the rim; many thin layers, so no band edge shows. */
const RIM_LAYERS = 14;

/** Lighter toward the rim, and lightest where the rim faces the light (up and left). */
function shadeTowardRim(ctx: CanvasRenderingContext2D, points: Float32Array, radius: number): void {
  for (let i = 0; i < RIM_LAYERS; i++) {
    const t = i / (RIM_LAYERS - 1);
    ctx.strokeStyle = `rgba(255,${Math.round(150 + 70 * t)},${Math.round(112 + 88 * t)},.11)`;
    ctx.lineWidth = radius * (1.15 - 1.0 * t);
    ctx.stroke();
  }
  ctx.translate(radius * 0.05, radius * 0.07);
  traceLoop(ctx, points);
  ctx.strokeStyle = "rgba(255,238,224,.75)";
  ctx.lineWidth = radius * 0.2;
  ctx.stroke();
}

/** Dark sea-floor ground, a little lighter in the middle. */
function paintGround(ctx: CanvasRenderingContext2D): void {
  const { width, height } = ctx.canvas;
  const ground = ctx.createRadialGradient(
    width / 2,
    height / 2,
    0,
    width / 2,
    height / 2,
    Math.hypot(width, height) / 2
  );
  ground.addColorStop(0, "#17303a");
  ground.addColorStop(1, "#0a151b");
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, width, height);
}

/** Folds that grow: one closed line that gets longer in the same room. */
export const differentialGrowthPattern: CpuPattern<FoldedLoop> = {
  kind: "cpu",
  id: "differential-growth",
  name: "Coral folds, lettuce edges",
  subject: "animals",
  a: { label: "Fold width", min: 0.035, max: 0.08, initial: 0.05 },
  b: { label: "Growth", min: 0, max: 1, initial: 0.85 },
  text: {
    how: "A small ring of points. Each step every point moves toward the middle of its two neighbours and away from any point that comes too close, and stretched pieces get a new point. The line keeps growing but the room does not, so it folds. Drag Growth to watch it.",
    formula: "move = 0.45 · (middle of neighbours − p) + Σ push · (1 − d / width), for d < width",
    why: "An edge that grows faster than the middle it is attached to has to buckle. Lettuce, kale, coral rims, sea slugs and the folds of a brain all get their ruffles this way.",
    goodFor:
      "Coral and sponge shapes, lettuce and kale edges, lichen, ruffled fungus, cave and island outlines, maze-like paths that never cross.",
  },
  copy: {
    algorithmSource,
    helperSources: [cellBucketsSource],
    usesRandom: true,
    entry: "growCoral",
    example: ({
      a,
      b,
    }) => `/** One folded loop in the middle of \`width\` × \`height\` pixels: { points: [x0, y0, x1, …], radius }. */
export function growCoral(width: number, height: number): FoldedLoop {
  return growFoldedLoop({
    width,
    height,
    radius: ${a} * Math.min(width, height),
    growth: ${b},
    random: createSeededRandom(7),
  });
}`,
  },
  make(width, height, { a, b }) {
    return growFoldedLoop({
      width,
      height,
      radius: a * Math.min(width, height),
      growth: b,
      random: createSeededRandom(7),
    });
  },
  draw(ctx, { points, radius }) {
    paintGround(ctx);
    ctx.lineJoin = "round";
    traceLoop(ctx, points);
    // The body, with a soft shadow on the ground under it.
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.55)";
    ctx.shadowBlur = radius * 0.7;
    ctx.shadowOffsetX = radius * 0.12;
    ctx.shadowOffsetY = radius * 0.3;
    ctx.fillStyle = "#b8452f";
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.clip();
    shadeTowardRim(ctx, points, radius);
    ctx.restore();
  },
};
