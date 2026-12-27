// River network: rain falls equally on every cell of a height map, runs to the steepest neighbour,
// and adds up. Where enough water passes, there is a river. No imports: copy this file as it is.

/** Land as a loose grid of points, and where the rain that falls on it goes. */
export interface DrainageMap {
  cols: number;
  rows: number;
  /** Position of every point in pixels. Points are shifted off the grid, so rivers have no fixed directions. */
  x: Float32Array;
  y: Float32Array;
  /** Height of every point after its valleys were cut; always higher than the point it drains to. */
  height: Float32Array;
  /** The point each point drains to; -1 at the rim, where water leaves the map. */
  receiver: Int32Array;
  /** Share of all rain that passes through each point (its own cell included), 0–1. */
  flow: Float32Array;
}

/** One stretch of river from its spring to where it joins a larger one, as a smooth line. */
export interface River {
  /** x0, y0, x1, y1, … in pixels, going downstream. */
  points: Float32Array;
  /** Width in pixels at every point of the line. */
  widths: Float32Array;
}

/** The land with its rivers: what `growRiverBasin` returns. */
export interface RiverBasin {
  width: number;
  height: number;
  rainfall: number;
  land: DrainageMap;
  rivers: River[];
}

/** What `growRiverBasin` needs: the picture size, the two sliders and a random source. */
export interface BasinOptions {
  width: number;
  height: number;
  /** Rain on every cell: 1 is the start value. More rain feeds more and wider streams. */
  rainfall: number;
  /** How strongly the land leans to one side, 0 (hills only) to 1 (one long slope). */
  lean: number;
  random: () => number;
}

/** Points along the shorter side of the picture. */
const POINTS_ACROSS = 150;
/** Part of the shorter side computed past every edge, so the map's rim stays out of the picture. */
const OVERSCAN = 0.14;
/** How far a point may lie from its grid position, in cells. */
const SHIFT = 0.42;
/** Times the water finds its way again after the valleys were cut. */
const ROUNDS = 4;
/** Share of the whole map's rain a point needs before its stream shows, at rainfall 1. */
const STREAM_START = 0.0005;
/** Width of a river that carries all the rain, as part of the shorter side, at rainfall 1. */
const FULL_WIDTH = 0.03;
/** Pieces the smooth line makes between two points. */
const PIECES = 4;

/** Steps to the eight neighbours of a grid cell. */
const AROUND: readonly (readonly [number, number])[] = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
];

/** Smooth random hills (gradient noise in `layers` sizes), about -1 to 1. */
export function createHills(
  random: () => number,
  layers: number
): (x: number, y: number) => number {
  const angles = Array.from({ length: 256 }, () => random() * Math.PI * 2);
  const slopeX = Float32Array.from(angles, Math.cos);
  const slopeY = Float32Array.from(angles, Math.sin);
  const order = Uint8Array.from({ length: 256 }, () => Math.floor(random() * 256));
  const corner = (ix: number, iy: number): number => order[(order[ix & 255] + iy) & 255];
  const climb = (at: number, dx: number, dy: number): number => slopeX[at] * dx + slopeY[at] * dy;
  const ease = (t: number): number => t * t * t * (t * (t * 6 - 15) + 10);
  const layer = (x: number, y: number): number => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const u = ease(fx);
    const top = climb(corner(ix, iy), fx, fy) * (1 - u) + climb(corner(ix + 1, iy), fx - 1, fy) * u;
    const low =
      climb(corner(ix, iy + 1), fx, fy - 1) * (1 - u) +
      climb(corner(ix + 1, iy + 1), fx - 1, fy - 1) * u;
    return (top + (low - top) * ease(fy)) * 1.5;
  };
  return (x, y) => {
    let sum = 0;
    let size = 0.5;
    for (let i = 0; i < layers; i++) {
      sum += layer(x, y) * size;
      size *= 0.5;
      // Turn every layer, so their grids never line up.
      [x, y] = [1.6 * x - 1.2 * y + 13.7, 1.2 * x + 1.6 * y + 5.3];
    }
    return sum;
  };
}

/** A queue that always gives the lowest point first (binary heap). */
class LowestFirst {
  private readonly items: number[] = [];
  private readonly level: Float32Array;
  constructor(level: Float32Array) {
    this.level = level;
  }

  get size(): number {
    return this.items.length;
  }

  add(item: number): void {
    const { items, level } = this;
    let at = items.length;
    while (at > 0) {
      const parent = (at - 1) >> 1;
      if (level[items[parent]] <= level[item]) break;
      items[at] = items[parent];
      at = parent;
    }
    items[at] = item;
  }

  take(): number {
    const { items, level } = this;
    const lowest = items[0];
    const last = items.pop() as number;
    const n = items.length;
    if (n === 0) return lowest;
    let at = 0;
    for (let child = 1; child < n; child = 2 * at + 1) {
      if (child + 1 < n && level[items[child + 1]] < level[items[child]]) child++;
      if (level[items[child]] >= level[last]) break;
      items[at] = items[child];
      at = child;
    }
    items[at] = last;
    return lowest;
  }
}

type Shape = Pick<DrainageMap, "cols" | "rows" | "x" | "y">;

/** Calls `visit` with every neighbour of point `i` that lies on the map. */
function forNeighbours({ cols, rows }: Shape, i: number, visit: (n: number) => void): void {
  const c = i % cols;
  const r = (i - c) / cols;
  for (const [dc, dr] of AROUND) {
    const nc = c + dc;
    const nr = r + dr;
    if (nc >= 0 && nr >= 0 && nc < cols && nr < rows) visit(nr * cols + nc);
  }
}

/** The points on the outer edge of the map, where water leaves it. */
function listRim({ cols, rows }: Shape): number[] {
  const rim: number[] = [];
  for (let i = 0; i < cols * rows; i++) {
    const c = i % cols;
    if (c === 0 || c === cols - 1 || i < cols || i >= cols * (rows - 1)) rim.push(i);
  }
  return rim;
}

const DRY = 0;
const WAITING = 1;
const FLOODED = 2;

/**
 * Where the water of every point goes. The land is flooded from the rim inward, lowest point first
 * (priority flood, after Barnes et al. 2014): a pit fills up to its lowest way out, so all water
 * reaches the rim. `order` lists the points from the rim up: each comes after the one it drains to.
 */
export function findDrainage(
  shape: Shape,
  height: Float32Array
): { receiver: Int32Array; order: Int32Array } {
  const { x, y } = shape;
  const level = Float32Array.from(height);
  const receiver = new Int32Array(height.length).fill(-1);
  const order = new Int32Array(height.length);
  const state = new Uint8Array(height.length);
  const queue = new LowestFirst(level);
  const wait = (i: number): void => {
    state[i] = WAITING;
    queue.add(i);
  };
  listRim(shape).forEach(wait);
  for (let done = 0; queue.size > 0; done++) {
    const i = queue.take();
    order[done] = i;
    state[i] = FLOODED;
    let steepest = 0;
    forNeighbours(shape, i, (k) => {
      if (state[k] === DRY) {
        receiver[k] = i;
        level[k] = Math.max(level[k], level[i]);
        wait(k);
      } else if (state[k] === FLOODED && receiver[i] >= 0) {
        const slope = (level[i] - level[k]) / Math.sqrt((x[i] - x[k]) ** 2 + (y[i] - y[k]) ** 2);
        if (slope > steepest) {
          steepest = slope;
          receiver[i] = k;
        }
      }
    });
  }
  return { receiver, order };
}

/** Equal rain on every point, added up on its way down: the share of all rain that passes each point. */
export function addUpFlow(receiver: Int32Array, order: Int32Array): Float32Array {
  const flow = new Float32Array(receiver.length).fill(1 / receiver.length);
  for (let k = order.length - 1; k >= 0; k--) {
    const to = receiver[order[k]];
    if (to >= 0) flow[to] += flow[order[k]];
  }
  return flow;
}

/** Land before any water: its points, their heights, and how steep the rock lets a stream be. */
interface RawLand extends Shape {
  height: Float32Array;
  rise: Float32Array;
}

/** Shifted points, hills, and a lean toward the lower right corner. */
function layOutLand({ width, height, lean, random }: BasinOptions): RawLand {
  // First, so the land is the same whatever the shape of the picture.
  const hills = createHills(random, 5);
  const rock = createHills(random, 3);
  const side = Math.min(width, height);
  const cell = side / POINTS_ACROSS;
  const cols = Math.ceil(width / cell + 2 * OVERSCAN * POINTS_ACROSS);
  const rows = Math.ceil(height / cell + 2 * OVERSCAN * POINTS_ACROSS);
  const shifted = (at: number): number =>
    (at + 0.5 + (random() * 2 - 1) * SHIFT) * cell - side * OVERSCAN;
  const x = Float32Array.from({ length: cols * rows }, (_, i) => shifted(i % cols));
  const y = Float32Array.from({ length: cols * rows }, (_, i) => shifted(Math.floor(i / cols)));
  /** One value per point, from its place in units of the shorter side (0, 0 in the middle). */
  const perPoint = (value: (u: number, v: number) => number): Float32Array =>
    x.map((at, i) => value((at - width / 2) / side, (y[i] - height / 2) / side));
  return {
    cols,
    rows,
    x,
    y,
    height: perPoint((u, v) => {
      // Along the lean, and across it: the land also dips toward a middle line, where water gathers.
      const down = u * 0.45 + v * 0.9;
      const across = u * 0.9 - v * 0.45;
      return hills(u * 2.1 + 40, v * 2.1 + 40) + lean * (Math.abs(across) * 1.1 - down * 1.6);
    }),
    rise: perPoint((u, v) => Math.exp(rock(u * 3 + 9, v * 3 + 9) * 1.2)),
  };
}

/** Where the water goes and how much of it, for the heights the land has now. */
function rainOn(land: RawLand): {
  receiver: Int32Array;
  order: Int32Array;
  flow: Float32Array;
} {
  const { receiver, order } = findDrainage(land, land.height);
  return { receiver, order, flow: addUpFlow(receiver, order) };
}

/**
 * Lets the water cut its valleys and find its way again, a few times. A stream that carries more
 * needs less slope (slope = rise · flow^-0.45, the long profile of real rivers), so big rivers lie
 * low and draw the land around them in.
 */
export function drainLand(options: BasinOptions): DrainageMap {
  const land = layOutLand(options);
  const { cols, rows, x, y, height, rise } = land;
  const side = Math.min(options.width, options.height);
  let water = rainOn(land);
  for (let round = 1; ; round++) {
    const { receiver, order, flow } = water;
    for (const i of order) {
      const to = receiver[i];
      const run = to < 0 ? 0 : Math.hypot(x[i] - x[to], y[i] - y[to]) / side;
      const slope = rise[i] * Math.pow(flow[i] * flow.length, -0.45);
      height[i] = to < 0 ? 0 : height[to] + run * slope;
    }
    if (round === ROUNDS) return { cols, rows, x, y, height, receiver, flow };
    water = rainOn(land);
  }
}

/** The largest stream flowing into every point, or -1: the way to follow a river back up. */
function findMainStreams(receiver: Int32Array, flow: Float32Array): Int32Array {
  const main = new Int32Array(receiver.length).fill(-1);
  receiver.forEach((to, i) => {
    if (to >= 0 && (main[to] < 0 || flow[i] > flow[main[to]])) main[to] = i;
  });
  return main;
}

/**
 * Point positions pulled toward the middle of the stream above and below, which rounds the bends:
 * a brook a little, a big river many times over, so its bends grow with its width.
 */
function roundBends(land: DrainageMap, main: Int32Array): { x: Float32Array; y: Float32Array } {
  const { receiver, flow } = land;
  const x = Float32Array.from(land.x);
  const y = Float32Array.from(land.y);
  let moving = Array.from(flow.keys()).filter((i) => main[i] >= 0 && receiver[i] >= 0);
  for (let pass = 0; moving.length > 0; pass++) {
    for (const along of [x, y]) {
      const from = Float32Array.from(along);
      for (const i of moving) {
        along[i] = from[i] * 0.5 + (from[main[i]] + from[receiver[i]]) * 0.25;
      }
    }
    moving = moving.filter((i) => pass + 1 < 4 + 60 * Math.sqrt(flow[i]));
  }
  return { x, y };
}

/** A smooth curve (Catmull–Rom) through `nodes`; the last one only sets the direction at the end. */
function drawThrough(nodes: number[][]): Float32Array[] {
  const joins = nodes.length - 2;
  const lines = nodes[0].map(() => new Float32Array(joins * PIECES + 1));
  lines.forEach((line, d) => {
    for (let k = 0; k < line.length; k++) {
      const j = Math.min(Math.floor(k / PIECES), joins - 1);
      const t = k / PIECES - j;
      const p1 = nodes[j][d];
      const p2 = nodes[j + 1][d];
      const p0 = nodes[Math.max(0, j - 1)][d];
      const p3 = nodes[j + 2][d];
      line[k] =
        p1 +
        0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
    }
  });
  return lines;
}

/** The points from a spring down to where its stream joins a larger one, or leaves the map. */
function followDown(
  spring: number,
  receiver: Int32Array,
  main: Int32Array
): { path: number[]; joined: boolean } {
  const path = [spring];
  let at = spring;
  let joined = false;
  while (!joined && receiver[at] >= 0) {
    const next = receiver[at];
    joined = main[next] !== at;
    path.push(next);
    at = next;
  }
  // One point more, for the direction at the end.
  path.push(receiver[at] >= 0 ? receiver[at] : at);
  return { path, joined };
}

/** Follows every stream that carries enough water, from its spring down to the river it joins. */
export function traceRivers(land: DrainageMap, side: number, rainfall: number): River[] {
  const { receiver, flow } = land;
  const main = findMainStreams(receiver, flow);
  const bent = roundBends(land, main);
  const wet = (i: number): boolean => i >= 0 && flow[i] * rainfall >= STREAM_START;
  const isSpring = (i: number): boolean => wet(i) && !wet(main[i]);
  const springs = Array.from(flow.keys()).filter(isSpring);
  return springs.flatMap((spring) => {
    const { path, joined } = followDown(spring, receiver, main);
    if (path.length < 6) return [];
    // Real rivers widen with the square root of the water they carry. The join keeps the width
    // of the smaller stream, and a spring starts at next to nothing.
    const last = joined ? path.length - 3 : path.length - 1;
    const nodes = path.map((i, k) => {
      const carried = flow[path[Math.min(k, last)]] * rainfall;
      const width = FULL_WIDTH * side * Math.sqrt(carried) * Math.min(1, (k + 0.5) / 5);
      return [bent.x[i], bent.y[i], width];
    });
    const [xs, ys, widths] = drawThrough(nodes);
    const points = new Float32Array(xs.length * 2);
    xs.forEach((x, k) => points.set([x, ys[k]], k * 2));
    return [{ points, widths }];
  });
}

/** The whole thing: land, drainage and rivers for a picture of `width` × `height` pixels. */
export function growRiverBasin(options: BasinOptions): RiverBasin {
  const { width, height, rainfall } = options;
  const land = drainLand(options);
  return {
    width,
    height,
    rainfall,
    land,
    rivers: traceRivers(land, Math.min(width, height), rainfall),
  };
}
