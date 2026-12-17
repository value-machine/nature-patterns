import type { CpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";

/** One straight piece: from (x1, y1) to (x2, y2), thickness, and how many forks deep it is. */
export type Segment = [
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
  depth: number,
];

/** A branch about to grow: where it starts, its direction (radians), length, thickness, depth. */
interface Branch {
  x: number;
  y: number;
  angle: number;
  length: number;
  thickness: number;
  depth: number;
}

export interface BranchingOptions {
  width: number;
  height: number;
  /** Angle between a child and its parent's direction, in degrees (before randomness). */
  forkDegrees: number;
  /** Length of a child divided by its parent's length (before randomness). */
  shrink: number;
  random: () => number;
}

/**
 * Recursive branching: grow a piece in three slightly bent steps, fork in two, repeat until the
 * pieces are tiny or 12 forks deep. Each child is the parent's thickness / √2, so the cross
 * sections of the children add up to the parent's (da Vinci's rule).
 */
export function growBranches({
  width,
  height,
  forkDegrees,
  shrink,
  random,
}: BranchingOptions): Segment[] {
  const segments: Segment[] = [];
  const fork = (forkDegrees * Math.PI) / 180;
  const grow = ({ x, y, angle, length, thickness, depth }: Branch): void => {
    if (depth > 11 || length < 2.5) return;
    let px = x;
    let py = y;
    let q = angle;
    for (let i = 0; i < 3; i++) {
      q += (random() - 0.5) * 0.22;
      const nx = px + (Math.cos(q) * length) / 3;
      const ny = py + (Math.sin(q) * length) / 3;
      segments.push([px, py, nx, ny, thickness, depth]);
      px = nx;
      py = ny;
    }
    for (const side of [-1, 1]) {
      const childAngle = q + side * fork * (0.6 + 0.8 * random());
      const childLength = length * shrink * (0.82 + 0.3 * random());
      grow({
        x: px,
        y: py,
        angle: childAngle,
        length: childLength,
        thickness: thickness * Math.SQRT1_2,
        depth: depth + 1,
      });
    }
  };
  grow({
    x: width / 2,
    y: height * 1.02,
    angle: -Math.PI / 2,
    length: height * 0.235,
    thickness: height * 0.034,
    depth: 0,
  });
  return segments;
}

/** Branches, roots, river arms. */
export const recursiveBranchingPattern: CpuPattern<Segment[]> = {
  kind: "cpu",
  id: "recursive-branching",
  name: "Branches, roots, river arms",
  a: { label: "Fork angle (°)", min: 8, max: 50, initial: 25, step: 1 },
  b: { label: "Shrink per fork", min: 0.6, max: 0.86, initial: 0.78 },
  text: {
    how: "Grow a piece, split in two, and repeat with shorter pieces. A little randomness stops it looking like a diagram.",
    formula: "thickness of each child = parent / √2",
    why: "Leonardo da Vinci noticed it: all branches together are as thick as the trunk. Sap, rivers and lightning share this plumbing.",
    goodFor: "Trees, roots, fan coral, river deltas, lightning and cracks.",
  },
  make(width, height, { a, b }) {
    return growBranches({
      width,
      height,
      forkDegrees: a,
      shrink: b,
      random: createSeededRandom(21),
    });
  },
  draw(ctx, segments) {
    const { width, height } = ctx.canvas;
    ctx.fillStyle = "#24424a";
    ctx.fillRect(0, 0, width, height);
    ctx.lineCap = "round";
    for (const shadow of [true, false]) {
      const offset = shadow ? 3 : 0;
      for (const [x1, y1, x2, y2, thickness, depth] of segments) {
        ctx.strokeStyle = shadow
          ? "rgba(8,20,24,.4)"
          : `hsl(${14 + depth * 2.4} 62% ${44 + depth * 2.6}%)`;
        ctx.lineWidth = Math.max(0.8, thickness);
        ctx.beginPath();
        ctx.moveTo(x1 + offset, y1 + offset);
        ctx.lineTo(x2 + offset, y2 + offset);
        ctx.stroke();
      }
    }
  },
};
