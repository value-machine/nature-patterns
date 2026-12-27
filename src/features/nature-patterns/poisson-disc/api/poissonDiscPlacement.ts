// Poisson-disc spacing (dart throwing). No imports: copy this file as it is.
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

/**
 * Buckets points into square cells of size `cell`, so a distance test only looks nearby.
 * A second cell grid of this kind is `createTouchGrid` in diffusion-aggregation/api/aggregateGrowth.ts;
 * both files copy without imports, so each keeps its own. A third one means: share it.
 */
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
