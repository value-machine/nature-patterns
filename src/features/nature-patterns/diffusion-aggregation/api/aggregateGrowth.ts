// Diffusion-limited aggregation (Witten & Sander 1981), off the grid. No imports: copy this file as it is.
/** A stuck particle: x, y in pixels and the index of the particle it stuck to (-1 = the seed or the edge). */
export type StuckParticle = [x: number, y: number, parent: number];

/** A grown cluster. Particles are listed in the order they arrived. */
export interface Aggregate {
  /** Radius of every particle, in pixels: two stuck particles are exactly `2 * radius` apart. */
  radius: number;
  particles: StuckParticle[];
}

/** What to grow: the area, where growth starts, how much, and how readily walkers stick. */
export interface AggregationOptions {
  width: number;
  height: number;
  /** `edge`: grows up from the bottom edge (frost). `centre`: grows out from one seed in the middle (lichen). */
  from: "edge" | "centre";
  /** Particles to stick. Growth also stops when the cluster reaches the top (edge) or the nearest side (centre). */
  count: number;
  /** Radius of one particle, in pixels. */
  radius: number;
  /** Chance from 0 to 1 that a walker sticks when it touches. Low = it slips deeper in (dense); 1 = thin branches. */
  stickiness: number;
  random: () => number;
  /** Most walker steps in total, so a slow device never hangs. Default 1,500,000. */
  maxSteps?: number;
}

/**
 * Releases one random walker at a time just outside the cluster. It wanders until it touches a
 * stuck particle (or the bottom edge), then sticks there with chance `stickiness`; otherwise it
 * walks on. A walker that strays far is dropped and a new one is released. Tips catch walkers
 * before the gaps between them do, which is what makes the branches.
 */
export function growAggregate(options: AggregationOptions): Aggregate {
  const cluster = createCluster(options);
  const budget = { steps: options.maxSteps ?? 1_500_000 };
  while (
    cluster.particles.length < options.count &&
    cluster.reach < cluster.limit &&
    budget.steps > 0
  ) {
    walkUntilStuck(cluster, options, budget);
  }
  return { radius: options.radius, particles: cluster.particles };
}

const FULL_TURN = 6.283185307;
/** Parent of a particle that rests on the bottom edge or is the seed. */
const EDGE = -1;
const NOTHING = -2;

type Cluster = ReturnType<typeof createCluster>;

/** The stuck particles, how far they reach, and the shape of the growth (up from an edge or out from a seed). */
function createCluster({ width, height, from, count, radius }: AggregationOptions) {
  const touch = 2 * radius;
  const edge = from === "edge";
  const cx = width / 2;
  const cy = height / 2;
  const grid = createTouchGrid({ width, height, touch, capacity: Math.max(1, count) });
  /** How far (x, y) is from where the growth started: above the bottom edge, or out from the seed. */
  const depth = (x: number, y: number): number =>
    edge ? height - y : Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
  const cluster = {
    particles: [] as StuckParticle[],
    grid,
    touch,
    depth,
    /** How far the cluster reaches so far. */
    reach: 0,
    /** Growth stops when the cluster reaches this far: near the top, or near the closest side. */
    limit: edge ? height * 0.94 : Math.min(width, height) * 0.47,
    /** Lowest place a particle can rest: on the bottom edge when growing from it. */
    floor: edge ? height - radius : Infinity,
    /** How far a walker at (x, y) may move at once: at least `least`, more in empty space, never through the floor. */
    freeStep(x: number, y: number, least: number): number {
      const room = Math.max(least, grid.freeRoom(x, y));
      return Math.min(room, Math.max(least, cluster.floor - y));
    },
    /** What a walker arriving at (x, y) touches: a particle's index, the bottom `EDGE`, or `NOTHING`. */
    touched(x: number, y: number, jumped: boolean): number {
      if (y >= cluster.floor) return EDGE;
      return jumped ? NOTHING : grid.nearestWithin(x, y);
    },
    /** A starting place `distance` out: on a line above the cluster, or on a circle around it. */
    release(distance: number, random: () => number): [x: number, y: number] {
      const angle = random() * FULL_TURN;
      return edge
        ? [random() * width, height - distance]
        : [cx + Math.cos(angle) * distance, cy + Math.sin(angle) * distance];
    },
    /** When growing from the edge the sides are mirrors: a walker bounces back in. */
    mirror: (x: number): number => (!edge ? x : x < 0 ? -x : x > width ? 2 * width - x : x),
    /** Sticks a particle at (x, y), unless that pushes into a neighbour other than `parent`. */
    stick(x: number, y: number, parent: number): boolean {
      if (edge && (x < 0 || x > width)) return false;
      if (y > cluster.floor || grid.overlaps(x, y, parent)) return false;
      cluster.particles.push([x, y, parent]);
      grid.add(x, y, cluster.particles.length - 1);
      cluster.reach = Math.max(cluster.reach, depth(x, y));
      return true;
    },
  };
  if (!edge) cluster.stick(cx, cy, -1);
  return cluster;
}

/** One walker: released, wandering, and done when it sticks, strays or the step budget runs out. */
function walkUntilStuck(
  cluster: Cluster,
  { random, stickiness }: AggregationOptions,
  budget: { steps: number }
): void {
  const chance = Math.min(1, Math.max(0.01, stickiness));
  const launch = cluster.reach + 3 * cluster.touch;
  let [x, y] = cluster.release(launch, random);
  while (budget.steps-- > 0) {
    // Far from everything the walker may jump the whole free distance at once; close by, one
    // particle width, which is too short to slip between two touching particles.
    const far = cluster.depth(x, y) - cluster.reach - cluster.touch;
    if (far > 30 * cluster.touch) return; // strayed: drop it
    const step = cluster.freeStep(x, y, Math.max(cluster.touch, far));
    const direction = random() * FULL_TURN;
    const nx = cluster.mirror(x + Math.cos(direction) * step);
    const ny = y + Math.sin(direction) * step;
    // A jump through known-empty space cannot end against a particle, so only a short step looks.
    const hit = cluster.touched(nx, ny, step > cluster.touch);
    if (hit === NOTHING) {
      x = nx;
      y = ny;
    } else if ((hit === EDGE || random() < chance) && stickAgainst(cluster, hit, [nx, ny])) return;
    // Otherwise it slipped: it stays where it was and tries another way.
  }
}

/**
 * Rests a walker that arrived at `[x, y]`: on the bottom edge (the first crystals always stick
 * there), or exactly against particle `hit`, one touch distance from its middle.
 */
function stickAgainst(cluster: Cluster, hit: number, [x, y]: [number, number]): boolean {
  if (hit === EDGE) return cluster.stick(x, cluster.floor, EDGE);
  const [px, py] = cluster.particles[hit];
  const d = Math.sqrt((x - px) ** 2 + (y - py) ** 2) || 1;
  const scale = cluster.touch / d;
  return cluster.stick(px + (x - px) * scale, py + (y - py) * scale, hit);
}

/**
 * How many particles hang on each one (itself included): 1 at a tip, large near the root.
 * Draw thickness or brightness from it and the branches taper like real ones.
 */
export function countDescendants(particles: StuckParticle[]): number[] {
  const counts = particles.map(() => 1);
  // A parent always arrived before its children, so one pass from the newest back is enough.
  for (let i = particles.length - 1; i >= 0; i--) {
    const parent = particles[i][2];
    if (parent >= 0) counts[parent] += counts[i];
  }
  return counts;
}

interface TouchGridOptions {
  width: number;
  height: number;
  /** Distance between the middles of two touching particles; also the cell size. */
  touch: number;
  /** Most particles the grid will hold. */
  capacity: number;
}

/** How many cells around a new particle learn that it is near. Beyond that, cells count as this far. */
const KNOWN_CELLS = 12;

/** Distance in cells from a cell to each cell around it, row by row: the stamp a new particle leaves. */
function createDistanceStamp(): Float32Array {
  const side = 2 * KNOWN_CELLS + 1;
  const stamp = new Float32Array(side * side);
  for (let j = 0; j < side; j++) {
    for (let i = 0; i < side; i++) {
      stamp[j * side + i] = Math.sqrt((i - KNOWN_CELLS) ** 2 + (j - KNOWN_CELLS) ** 2);
    }
  }
  return stamp;
}

/**
 * Buckets particles into square cells one touch distance wide, so a touch test only looks nearby.
 * A second cell grid of this kind is `createNeighbourGrid` in poisson-disc/api/poissonDiscPlacement.ts;
 * both files copy without imports, so each keeps its own. A third one means: share it.
 */
function createTouchGrid({ width, height, touch, capacity }: TouchGridOptions) {
  const nx = Math.ceil(width / touch) + 1;
  const ny = Math.ceil(height / touch) + 1;
  const xs = new Float64Array(capacity);
  const ys = new Float64Array(capacity);
  // Each cell is a chain: `first` holds its newest particle, `next` the one before it (-1 ends it).
  const first = new Int32Array(nx * ny).fill(-1);
  const next = new Int32Array(capacity);
  // For every cell, how many cells away the nearest particle is (at most): room for a big step.
  const nearby = new Float32Array(nx * ny).fill(KNOWN_CELLS);
  const stamp = createDistanceStamp();
  /** Lowers `nearby` around cell (ci, cj), which just got a particle. */
  const markNearby = (ci: number, cj: number): void => {
    const j1 = Math.min(ny - 1, cj + KNOWN_CELLS);
    const i0 = Math.max(0, ci - KNOWN_CELLS);
    const i1 = Math.min(nx - 1, ci + KNOWN_CELLS);
    for (let j = Math.max(0, cj - KNOWN_CELLS); j <= j1; j++) {
      const row = (j - cj + KNOWN_CELLS) * (2 * KNOWN_CELLS + 1) + KNOWN_CELLS - ci;
      for (let i = i0; i <= i1; i++) {
        if (stamp[row + i] < nearby[j * nx + i]) nearby[j * nx + i] = stamp[row + i];
      }
    }
  };
  const clamp = (v: number, max: number): number => (v < 0 ? 0 : v > max ? max : v);
  /** Squared distance to the particle `nearest` last returned. */
  let nearestSquared = 0;
  /** Index of the nearest particle closer than one touch to (x, y), skipping `skip`; `NOTHING` when none. */
  const nearest = (x: number, y: number, skip: number): number => {
    const ci = Math.floor(x / touch);
    const cj = Math.floor(y / touch);
    const i0 = clamp(ci - 1, nx - 1);
    const i1 = clamp(ci + 1, nx - 1);
    const j1 = clamp(cj + 1, ny - 1);
    let best = NOTHING;
    nearestSquared = touch * touch;
    for (let j = clamp(cj - 1, ny - 1); j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        for (let k = first[j * nx + i]; k >= 0; k = next[k]) {
          const d = (xs[k] - x) * (xs[k] - x) + (ys[k] - y) * (ys[k] - y);
          if (d < nearestSquared && k !== skip) {
            nearestSquared = d;
            best = k;
          }
        }
      }
    }
    return best;
  };
  return {
    add: (x: number, y: number, index: number): void => {
      xs[index] = x;
      ys[index] = y;
      const ci = clamp(Math.floor(x / touch), nx - 1);
      const cj = clamp(Math.floor(y / touch), ny - 1);
      next[index] = first[cj * nx + ci];
      first[cj * nx + ci] = index;
      markNearby(ci, cj);
    },
    nearestWithin: (x: number, y: number): number => nearest(x, y, NOTHING),
    /** Whether a particle at (x, y) would push into one already there, other than `skip` (rounding allowed for). */
    overlaps: (x: number, y: number, skip: number): boolean =>
      nearest(x, y, skip) >= 0 && nearestSquared < touch * touch * 0.999998,
    /** A distance the walker at (x, y) can move in any direction without passing a particle; 0 when unsure. */
    freeRoom: (x: number, y: number): number => {
      const cells =
        nearby[clamp(Math.floor(y / touch), ny - 1) * nx + clamp(Math.floor(x / touch), nx - 1)];
      // Both sit somewhere in their cell (up to √2 cells closer than the cells are), and touching takes one more.
      return Math.max(0, (cells - 2.4143) * touch);
    },
  };
}
