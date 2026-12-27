// Veins that grow to fill a shape (space colonisation, open venation). No imports: copy this file as it is.
// After Runions, Fuhrer, Lane, Federl, Rolland-Lagan and Prusinkiewicz, "Modeling and
// visualization of leaf venation patterns" (2005).

/** Veins while they grow. Positions are stored as x, y, x, y, … */
export interface VeinGrowth {
  /** Vein nodes; node 0 is where the stalk joins. */
  nodes: number[];
  /** For each node, the node it grew from (−1 for node 0). */
  parents: number[];
  /** For each node, the direction it last grew in, as x, y (0, 0 = it has not grown yet). */
  aims: number[];
  /** Growth points no vein has reached yet. */
  points: number[];
  /** For each growth point, the node nearest to it. */
  nearest: number[];
}

/** The finished veins: a tree of nodes with a width for the piece of vein that ends at each node. */
export interface VeinNet {
  nodes: number[];
  parents: number[];
  /** Tips are 1; a vein is as wide as the cube root of the sum of its branches' widths cubed. */
  widths: number[];
}

/** The start: one node at the stalk, and every growth point (x, y, x, y, …) waiting. */
export function startVeinGrowth(rootX: number, rootY: number, points: number[]): VeinGrowth {
  return {
    nodes: [rootX, rootY],
    parents: [-1],
    aims: [0, 0],
    points: [...points],
    nearest: Array.from({ length: points.length / 2 }, () => 0),
  };
}

/**
 * For every node: the sum of the unit directions to the growth points it is nearest to (x, y),
 * and which of those points is closest (−1 = the node pulls nothing).
 */
function sumPulls(growth: VeinGrowth): { pulls: Float64Array; closest: Int32Array } {
  const { nodes, points, nearest } = growth;
  const pulls = new Float64Array(nodes.length);
  const closest = new Int32Array(nodes.length / 2).fill(-1);
  const closestDistance = new Float64Array(nodes.length / 2).fill(Infinity);
  for (let i = 0; i < nearest.length; i++) {
    const k = nearest[i];
    const dx = points[2 * i] - nodes[2 * k];
    const dy = points[2 * i + 1] - nodes[2 * k + 1];
    const distance = Math.hypot(dx, dy) || 1;
    pulls[2 * k] += dx / distance;
    pulls[2 * k + 1] += dy / distance;
    if (distance < closestDistance[k]) {
      closestDistance[k] = distance;
      closest[k] = i;
    }
  }
  return { pulls, closest };
}

/**
 * The direction node `k` grows in: the average direction of its points (`pullX`, `pullY` summed).
 * When they pull against each other, or the node already grew that way (its child did not get
 * nearer to them), it heads for point `closest` instead, so the growth cannot stall.
 * Null = it already grew there.
 */
function growthDirection(
  growth: VeinGrowth,
  k: number,
  pull: { x: number; y: number; closest: number }
): [x: number, y: number] | null {
  const lastX = growth.aims[2 * k];
  const lastY = growth.aims[2 * k + 1];
  const length = Math.hypot(pull.x, pull.y);
  if (length > 1e-3 && (pull.x * lastX + pull.y * lastY) / length < 0.99) {
    return [pull.x / length, pull.y / length];
  }
  const dx = growth.points[2 * pull.closest] - growth.nodes[2 * k];
  const dy = growth.points[2 * pull.closest + 1] - growth.nodes[2 * k + 1];
  const distance = Math.hypot(dx, dy) || 1;
  if ((dx * lastX + dy * lastY) / distance > 0.9999) return null;
  return [dx / distance, dy / distance];
}

/** The nodes after one step: every pulled node has grown a new node, `step` away. */
function growNodes(
  growth: VeinGrowth,
  step: number
): Pick<VeinGrowth, "nodes" | "parents" | "aims"> {
  const nodes = [...growth.nodes];
  const parents = [...growth.parents];
  const aims = [...growth.aims];
  const { pulls, closest } = sumPulls(growth);
  for (let k = 0; k < growth.parents.length; k++) {
    if (closest[k] < 0) continue;
    const aim = growthDirection(growth, k, {
      x: pulls[2 * k],
      y: pulls[2 * k + 1],
      closest: closest[k],
    });
    if (!aim) continue;
    aims[2 * k] = aim[0];
    aims[2 * k + 1] = aim[1];
    nodes.push(nodes[2 * k] + step * aim[0], nodes[2 * k + 1] + step * aim[1]);
    parents.push(k);
    aims.push(0, 0);
  }
  return { nodes, parents, aims };
}

/**
 * The growth points still waiting once `nodes` holds the new nodes (those from index `firstNew`
 * on), each with its nearest node. A point remembers its nearest node, so only the new nodes
 * need a look.
 */
function keepWaitingPoints(
  growth: VeinGrowth,
  nodes: number[],
  { firstNew, kill }: { firstNew: number; kill: number }
): Pick<VeinGrowth, "points" | "nearest"> {
  const points: number[] = [];
  const nearest: number[] = [];
  for (let i = 0; i < growth.nearest.length; i++) {
    const x = growth.points[2 * i];
    const y = growth.points[2 * i + 1];
    let best = growth.nearest[i];
    let bestSquared = (x - nodes[2 * best]) ** 2 + (y - nodes[2 * best + 1]) ** 2;
    for (let k = firstNew; 2 * k < nodes.length; k++) {
      const squared = (x - nodes[2 * k]) ** 2 + (y - nodes[2 * k + 1]) ** 2;
      if (squared < bestSquared) [best, bestSquared] = [k, squared];
    }
    if (bestSquared >= kill * kill) {
      points.push(x, y);
      nearest.push(best);
    }
  }
  return { points, nearest };
}

/**
 * One step of the growth; returns the next state and leaves `growth` as it was.
 *  1. Every growth point pulls on the vein node nearest to it.
 *  2. Every pulled node grows a new node, `step` away, in the average direction of its points.
 *  3. A growth point with a node within `kill` of it has been reached and is removed.
 * Keep `kill` at least as large as `step`, or a vein can step over its point.
 */
export function stepVeinGrowth(growth: VeinGrowth, step: number, kill: number): VeinGrowth {
  const grown = growNodes(growth, step);
  const waiting = keepWaitingPoints(growth, grown.nodes, {
    firstNew: growth.parents.length,
    kill,
  });
  return { ...grown, ...waiting };
}

/**
 * Vein widths by Murray's law, as blood vessels and real veins follow: a tip is 1 wide, and a
 * vein is the cube root of the sum of its branches' widths cubed. `parents` must list every node
 * after the node it grew from.
 */
export function veinWidths(parents: number[]): number[] {
  const cubes = parents.map(() => 0);
  for (let k = parents.length - 1; k >= 0; k--) {
    if (cubes[k] === 0) cubes[k] = 1;
    if (parents[k] >= 0) cubes[parents[k]] += cubes[k];
  }
  return cubes.map((cube) => Math.cbrt(cube));
}

/** Side twigs of up to this many steps are trimmed. */
const STUB_STEPS = 2;

/** How many nodes grew from each node. */
function countBranches(parents: number[]): number[] {
  const branches = parents.map(() => 0);
  for (let k = 1; k < parents.length; k++) branches[parents[k]]++;
  return branches;
}

/** The node of a twig that hangs on a fork (or on the stalk), and the twig's length in steps. */
function twigFoot(
  tip: number,
  parents: number[],
  branches: number[]
): [foot: number, steps: number] {
  let foot = tip;
  let steps = 1;
  while (branches[parents[foot]] === 1 && parents[parents[foot]] >= 0) {
    foot = parents[foot];
    steps++;
  }
  return [foot, steps];
}

/**
 * Removes side twigs of one or two steps, in one pass: the stub a vein leaves when it passes a
 * growth point just outside the kill distance. They read as hairs on the vein, not as veins.
 * A fork always keeps one branch, so a vein that ends in two short arms keeps an end.
 */
export function trimVeinStubs(
  nodes: number[],
  parents: number[]
): Pick<VeinNet, "nodes" | "parents"> {
  const branches = countBranches(parents);
  const trimmed = parents.map(() => false);
  for (let tip = 1; tip < parents.length; tip++) {
    if (branches[tip] > 0) continue;
    const [foot, steps] = twigFoot(tip, parents, branches);
    if (steps > STUB_STEPS || branches[parents[foot]] < 2) continue;
    for (let k = tip; k !== parents[foot]; k = parents[k]) trimmed[k] = true;
    branches[parents[foot]]--;
  }
  const moved: number[] = [];
  const kept = { nodes: [] as number[], parents: [] as number[] };
  parents.forEach((parent, k) => {
    if (trimmed[k]) return;
    moved[k] = kept.parents.length;
    kept.parents.push(parent < 0 ? -1 : moved[parent]);
    kept.nodes.push(nodes[2 * k], nodes[2 * k + 1]);
  });
  return kept;
}

/** Most steps a growth may take: far more than a vein needs to cross the shape. */
const MAX_STEPS = 1000;

/**
 * Grows veins from the stalk at `rootX`, `rootY` until every growth point (`points`: x, y, x, y, …)
 * has been reached, trims the shortest stubs, then gives every piece its width. After the trim a
 * point can lie up to two steps beyond the kill distance from the nearest vein.
 */
export function growVeins({
  rootX,
  rootY,
  points,
  step,
  kill,
}: {
  rootX: number;
  rootY: number;
  points: number[];
  /** Distance a vein grows per step. */
  step: number;
  /** A growth point is reached, and removed, when a vein node is within this distance. */
  kill: number;
}): VeinNet {
  let growth = startVeinGrowth(rootX, rootY, points);
  for (let i = 0; i < MAX_STEPS && growth.nearest.length > 0; i++) {
    const next = stepVeinGrowth(growth, step, kill);
    if (next.parents.length === growth.parents.length) break;
    growth = next;
  }
  const { nodes, parents } = trimVeinStubs(growth.nodes, growth.parents);
  return { nodes, parents, widths: veinWidths(parents) };
}

/**
 * Whether x, y lies inside a closed outline given as x, y, x, y, … (even-odd rule).
 * Second copy of this test: `isInside` in `fourier-leaf/api/leafOutline.test.ts`; a third use shares one.
 */
export function isInsideOutline(outline: number[], x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = outline.length - 2; i < outline.length; j = i, i += 2) {
    const [xi, yi, xj, yj] = [outline[i], outline[i + 1], outline[j], outline[j + 1]];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
