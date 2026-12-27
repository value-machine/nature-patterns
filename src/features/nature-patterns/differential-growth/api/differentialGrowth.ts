// Differential growth of a closed loop. No imports: copy this file as it is.
/** A closed loop as [x0, y0, x1, y1, …], in order; the last point joins the first. */
export type LoopPoints = Float32Array;

export interface LoopStepOptions {
  /** Fold width: points closer than this push each other away. */
  radius: number;
  /** Most points the loop may have; no edge is split beyond it. */
  maxPoints: number;
  /** Points stay inside 0…width and 0…height. */
  width: number;
  height: number;
  random: () => number;
}

/** How far a point moves toward the middle of its two neighbours, per step. */
const SMOOTHING = 0.45;
/** Push between two points that touch, as a part of the radius, per step. */
const PUSH = 0.09;
/** An edge longer than this part of the radius gets a new point in its middle. */
const SPLIT_LENGTH = 0.55;
/** Chance per edge and step of a split anyway: the seeds of new folds. */
const RANDOM_SPLIT = 0.015;

/**
 * One growth step, returning a new loop (the input is not changed). Every point moves toward
 * the middle of its two neighbours (keeps the line smooth) and away from every point closer
 * than `radius` (keeps folds apart, and stretches the line). Stretched edges then get a new
 * point, so the line grows longer while the room stays the same: it has to fold.
 * A grid of cells of size `radius` keeps each distance test local.
 */
export function growLoopOnce(points: LoopPoints, options: LoopStepOptions): LoopPoints {
  const n = points.length / 2;
  const moved = new Float32Array(n * 2);
  const crowd: Crowd = {
    points,
    radius: options.radius,
    grid: createPointGrid(points, options.radius),
  };
  const push = new Float32Array(2);
  for (let i = 0; i < n; i++) {
    const x = points[i * 2];
    const y = points[i * 2 + 1];
    const before = ((i + n - 1) % n) * 2;
    const after = ((i + 1) % n) * 2;
    sumPushes(crowd, i, push);
    const pullX = ((points[before] + points[after]) / 2 - x) * SMOOTHING;
    const pullY = ((points[before + 1] + points[after + 1]) / 2 - y) * SMOOTHING;
    moved[i * 2] = clamp(x + pullX + push[0], options.width);
    moved[i * 2 + 1] = clamp(y + pullY + push[1], options.height);
  }
  return splitLongEdges(moved, options);
}

/** Keeps a coordinate inside 0…max. */
function clamp(value: number, max: number): number {
  return Math.min(max, Math.max(0, value));
}

/** The points of a loop with the grid that finds the ones near a place. */
interface Crowd {
  points: LoopPoints;
  radius: number;
  grid: PointGrid;
}

/** Writes into `push` how far point `i` is pushed by every point closer than the radius. */
function sumPushes({ points, radius, grid }: Crowd, i: number, push: Float32Array): void {
  const x = points[i * 2];
  const y = points[i * 2 + 1];
  push.fill(0);
  const column = grid.column(x);
  const row = grid.row(y);
  // The point's own cell and the eight around it.
  for (let c = 0; c < 9; c++) {
    const cell = grid.cellAt(column + (c % 3) - 1, row + ((c / 3) | 0) - 1);
    for (let k = grid.start[cell]; k < grid.start[cell + 1]; k++) {
      const ox = x - points[grid.items[k] * 2];
      const oy = y - points[grid.items[k] * 2 + 1];
      const d2 = ox * ox + oy * oy;
      if (d2 >= radius * radius || d2 === 0) continue;
      const strength = PUSH * (radius / Math.sqrt(d2) - 1);
      push[0] += ox * strength;
      push[1] += oy * strength;
    }
  }
}

/** Copies the loop, adding a slightly shifted midpoint on every edge that is too long. */
function splitLongEdges(points: LoopPoints, options: LoopStepOptions): LoopPoints {
  const { radius, maxPoints, random } = options;
  const n = points.length / 2;
  const out = new Float32Array(Math.min(Math.max(maxPoints, n), n * 2) * 2);
  let at = 0;
  for (let i = 0; i < n; i++) {
    const x = (out[at++] = points[i * 2]);
    const y = (out[at++] = points[i * 2 + 1]);
    const after = ((i + 1) % n) * 2;
    const ex = points[after] - x;
    const ey = points[after + 1] - y;
    const long = ex * ex + ey * ey > (SPLIT_LENGTH * radius) ** 2;
    // Split only while there is room left beyond the points still to copy.
    if (maxPoints - at / 2 <= n - 1 - i || (!long && random() >= RANDOM_SPLIT)) continue;
    out[at++] = x + ex / 2 + jitter(random, radius);
    out[at++] = y + ey / 2 + jitter(random, radius);
  }
  return out.slice(0, at);
}

/** A small random shift, so a new point does not sit exactly on the line. */
function jitter(random: () => number, radius: number): number {
  return (random() - 0.5) * 0.1 * radius;
}

/** Point numbers sorted by cell: cell `c` holds `items[start[c]]` up to `items[start[c + 1]]`. */
interface PointGrid {
  column: (x: number) => number;
  row: (y: number) => number;
  /** Number of the cell at a column and row; outside the grid, an extra cell that stays empty. */
  cellAt: (column: number, row: number) => number;
  start: Int32Array;
  items: Int32Array;
}

/**
 * Buckets point numbers into square cells of size `cell` (a counting sort, no lists).
 * Second neighbour grid of the playground: the other is `createNeighbourGrid` in
 * `poisson-disc/api/poissonDiscPlacement.ts`. Both files copy without imports, so each keeps its own.
 */
function createPointGrid(points: LoopPoints, cell: number): PointGrid {
  const [minX, minY, maxX, maxY] = loopBounds(points);
  const columns = Math.floor((maxX - minX) / cell) + 1;
  const rows = Math.floor((maxY - minY) / cell) + 1;
  const column = (x: number): number => Math.floor((x - minX) / cell);
  const row = (y: number): number => Math.floor((y - minY) / cell);
  const cellAt = (c: number, r: number): number =>
    c < 0 || r < 0 || c >= columns || r >= rows ? columns * rows : r * columns + c;
  const cellOf = (i: number): number => cellAt(column(points[i * 2]), row(points[i * 2 + 1]));
  const start = new Int32Array(columns * rows + 2);
  const items = new Int32Array(points.length / 2);
  for (let i = 0; i < items.length; i++) start[cellOf(i) + 1]++;
  for (let c = 0; c <= columns * rows; c++) start[c + 1] += start[c];
  const filled = start.slice(0, columns * rows);
  for (let i = 0; i < items.length; i++) items[filled[cellOf(i)]++] = i;
  return { column, row, cellAt, start, items };
}

/** The box around a loop: [left, top, right, bottom]. */
function loopBounds(points: LoopPoints): [number, number, number, number] {
  const box: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < points.length; i += 2) {
    box[0] = Math.min(box[0], points[i]);
    box[1] = Math.min(box[1], points[i + 1]);
    box[2] = Math.max(box[2], points[i]);
    box[3] = Math.max(box[3], points[i + 1]);
  }
  return box;
}

export interface FoldedLoopOptions {
  width: number;
  height: number;
  /** Fold width, in the same unit as width and height. */
  radius: number;
  /** 0…1: how far the growth has come; 0 is the start ring, 1 fills about half the area (or reaches the point cap). */
  growth: number;
  random: () => number;
}

/** A grown loop and the fold width it was grown with (useful for line widths and shading). */
export interface FoldedLoop {
  points: LoopPoints;
  radius: number;
}

/** Most points a loop gets: the cost of a step grows with the number of points. */
export const MAX_LOOP_POINTS = 1500;
/** Points per (area / radius²) at which the folds cover about half the area. */
const POINTS_PER_ROOM = 2.6;
/** Points of the ring the growth starts from. */
const START_POINTS = 24;
/** Steps a loop may take: a loop that cannot grow further (boxed in) still ends. */
const MAX_STEPS = 1500;

/**
 * Grows a small ring in the middle of `width` × `height` into a folded loop. With the same
 * seed a lower `growth` gives an earlier moment of the same growth, so raising it step by step
 * shows the loop growing.
 */
export function growFoldedLoop(options: FoldedLoopOptions): FoldedLoop {
  const { width, height, radius, growth, random } = options;
  const full = Math.min(MAX_LOOP_POINTS, (POINTS_PER_ROOM * width * height) / (radius * radius));
  const target = Math.round(START_POINTS + Math.max(0, full - START_POINTS) * growth);
  let points: LoopPoints = new Float32Array(START_POINTS * 2);
  for (let i = 0; i < START_POINTS; i++) {
    const angle = (i / START_POINTS) * Math.PI * 2;
    const r = radius * 1.5 * (1 + (random() - 0.5) * 0.2);
    points[i * 2] = width / 2 + Math.cos(angle) * r;
    points[i * 2 + 1] = height / 2 + Math.sin(angle) * r;
  }
  const step = { radius, maxPoints: target, width, height, random };
  for (let i = 0; i < MAX_STEPS && points.length / 2 < target; i++) {
    points = growLoopOnce(points, step);
  }
  return { points, radius };
}
