import type { CpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";
import {
  growBranches,
  type Segment,
} from "@/features/nature-patterns/recursive-branching/api/branchGrowth";
import {
  lsystemBushPattern,
  lsystemTreePattern,
} from "@/features/nature-patterns/recursive-branching/api/lsystemPlantPatterns";
import algorithmSource from "@/features/nature-patterns/recursive-branching/api/branchGrowth.ts?raw";

/** Branches, roots, river arms. */
export const recursiveBranchingPattern: CpuPattern<Segment[]> = {
  kind: "cpu",
  id: "recursive-branching",
  name: "Branches, roots, river arms",
  subject: "plants",
  a: { label: "Fork angle (°)", min: 8, max: 50, initial: 25, step: 1 },
  b: { label: "Shrink per fork", min: 0.6, max: 0.86, initial: 0.78 },
  modeLabel: "Fork",
  modes: [lsystemBushPattern, lsystemTreePattern],
  text: {
    how: "Grow a piece, split in two, and repeat with shorter pieces. A little randomness stops it looking like a diagram.",
    formula: "thickness of each child = parent / √2",
    why: "Leonardo da Vinci noticed it: all branches together are as thick as the trunk. Sap, rivers and lightning share this plumbing.",
    goodFor: "Trees, roots, fan coral, river deltas, lightning and cracks.",
  },
  copy: {
    algorithmSource,
    usesRandom: true,
    entry: "growTree",
    example: ({
      a,
      b,
    }) => `/** One tree growing up from the bottom middle of \`width\` × \`height\` pixels. */
export function growTree(width: number, height: number): Segment[] {
  return growBranches({
    width,
    height,
    forkDegrees: ${a},
    shrink: ${b},
    random: createSeededRandom(21),
  });
}`,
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
