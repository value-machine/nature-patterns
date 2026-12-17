import type { CpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";

/** A placed thing: x, y and drawing radius, in pixels. */
export type SpacedPoint = [x: number, y: number, radius: number];

/** Smooth value noise on the processor (one unit between hills), for "room" that varies by place. */
export function latticeNoise(x: number, y: number): number {
  const h = (i: number, j: number): number => {
    const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const i = Math.floor(x);
  const j = Math.floor(y);
  const a = x - i;
  const b = y - j;
  const u = a * a * (3 - 2 * a);
  const v = b * b * (3 - 2 * b);
  return (
    (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) +
    (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v
  );
}

export interface SpacingOptions {
  width: number;
  height: number;
  /** Smallest distance between two points. */
  gap: number;
  /** 0 = same room everywhere; 1 = some places get up to 3.6 × the room (open places). */
  vary: number;
  random: () => number;
}

/**
 * Dart throwing (Poisson disc): try random spots and refuse any closer than the room to an
 * accepted one. Stops after 2,500 misses in a row. A grid of cells keeps each test local.
 */
export function placeSpacedPoints({
  width,
  height,
  gap,
  vary,
  random,
}: SpacingOptions): SpacedPoint[] {
  const points: SpacedPoint[] = [];
  const grid = createNeighbourGrid(width, height, gap);
  let misses = 0;
  while (misses < 2500 && points.length < 4000) {
    const x = random() * width;
    const y = random() * height;
    const room =
      gap * (1 + vary * 2.6 * Math.max(0, latticeNoise(x / gap / 6, y / gap / 6) - 0.35));
    if (grid.hasNeighbourWithin(x, y, room)) {
      misses++;
      continue;
    }
    misses = 0;
    const point: SpacedPoint = [x, y, gap * 0.42];
    points.push(point);
    grid.add(point);
  }
  return points;
}

/** Buckets points into square cells of size `cell`, so a distance test only looks nearby. */
function createNeighbourGrid(width: number, height: number, cell: number) {
  const nx = Math.ceil(width / cell) + 1;
  const ny = Math.ceil(height / cell) + 1;
  const cells: SpacedPoint[][] = Array.from({ length: nx * ny }, () => []);
  const near = (x: number, y: number, room: number): SpacedPoint[] => {
    const ci = Math.floor(x / cell);
    const cj = Math.floor(y / cell);
    const k = Math.ceil(room / cell);
    const found: SpacedPoint[] = [];
    for (let j = Math.max(0, cj - k); j <= Math.min(ny - 1, cj + k); j++) {
      for (let i = Math.max(0, ci - k); i <= Math.min(nx - 1, ci + k); i++)
        found.push(...cells[j * nx + i]);
    }
    return found;
  };
  return {
    add: (p: SpacedPoint): void => {
      cells[Math.floor(p[1] / cell) * nx + Math.floor(p[0] / cell)].push(p);
    },
    hasNeighbourWithin: (x: number, y: number, room: number): boolean =>
      near(x, y, room).some((q) => (q[0] - x) ** 2 + (q[1] - y) ** 2 < room * room),
  };
}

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
  a: { label: "Room per tree", min: 0.03, max: 0.12, initial: 0.06 },
  b: { label: "Open places", min: 0, max: 1, initial: 0 },
  text: {
    how: "Left: every tree picks a random place. Right: the same kind of trees, but a tree is refused if another stands too close.",
    formula: "accept only if distance ≥ room",
    why: "Crowns and roots compete for light and water, so a young tree in the shadow of another dies.",
    goodFor:
      "Forests, rocks, bushes, camps or villages that keep their distance: close together in good ground, far apart on poor ground.",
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
