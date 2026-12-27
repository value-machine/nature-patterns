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
 * accepted one. Stops after 2,500 misses in a row. Nearly every dart is a miss, so a fine map of
 * the ground that is already taken refuses most of them with one lookup.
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
  const taken = createTakenMap(width, height, gap);
  let misses = 0;
  while (misses < 2500 && points.length < 4000) {
    const x = random() * width;
    const y = random() * height;
    // The room is never smaller than the gap, so taken ground is a miss whatever the room is.
    if (taken.has(x, y)) {
      misses++;
      continue;
    }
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
    taken.add(x, y);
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
  const cellHasNeighbour = (index: number, x: number, y: number, room: number): boolean => {
    for (const q of cells[index]) {
      if ((q[0] - x) ** 2 + (q[1] - y) ** 2 < room * room) return true;
    }
    return false;
  };
  return {
    add: (p: SpacedPoint): void => {
      cells[Math.floor(p[1] / cell) * nx + Math.floor(p[0] / cell)].push(p);
    },
    hasNeighbourWithin: (x: number, y: number, room: number): boolean => {
      const ci = Math.floor(x / cell);
      const cj = Math.floor(y / cell);
      const k = Math.ceil(room / cell);
      for (let j = Math.max(0, cj - k); j <= Math.min(ny - 1, cj + k); j++) {
        for (let i = Math.max(0, ci - k); i <= Math.min(nx - 1, ci + k); i++) {
          if (cellHasNeighbour(j * nx + i, x, y, room)) return true;
        }
      }
      return false;
    },
  };
}

/** A map of small squares, each marked once it lies wholly within `reach` of one added point. */
function createTakenMap(width: number, height: number, reach: number) {
  // At most about a million squares: over a huge area they get coarser, which only refuses less.
  const size = Math.max(reach / 12, Math.sqrt(width * height) / 1000);
  const nx = Math.ceil(width / size) + 1;
  const ny = Math.ceil(height / size) + 1;
  const squares = new Uint8Array(nx * ny);
  return {
    has: (x: number, y: number): boolean =>
      squares[Math.floor(y / size) * nx + Math.floor(x / size)] === 1,
    add: (x: number, y: number): void => {
      const jEnd = Math.min(ny - 1, Math.floor((y + reach) / size));
      const iEnd = Math.min(nx - 1, Math.floor((x + reach) / size));
      for (let j = Math.max(0, Math.floor((y - reach) / size)); j <= jEnd; j++) {
        const dy = Math.max(Math.abs(j * size - y), Math.abs((j + 1) * size - y));
        for (let i = Math.max(0, Math.floor((x - reach) / size)); i <= iEnd; i++) {
          const dx = Math.max(Math.abs(i * size - x), Math.abs((i + 1) * size - x));
          if (dx * dx + dy * dy < reach * reach) squares[j * nx + i] = 1;
        }
      }
    },
  };
}
