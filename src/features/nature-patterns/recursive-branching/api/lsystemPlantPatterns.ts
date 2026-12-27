import type { CpuPattern, PatternText } from "@/features/nature-patterns/types/naturePattern.types";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";
import {
  BUSH_GRAMMAR,
  TREE_GRAMMAR,
  growPlant,
  type Plant,
  type PlantGrammar,
  type Vec3,
} from "@/features/nature-patterns/recursive-branching/api/lsystemGrowth";
import algorithmSource from "@/features/nature-patterns/recursive-branching/api/lsystemGrowth.ts?raw";

/** Share of the canvas height the plant may use; the rest is a margin. */
const FIT = 0.94;
const SEED = 7;

interface PlantModeSpec {
  id: string;
  modeLabel: string;
  name: string;
  grammar: PlantGrammar;
  grammarName: string;
  entry: string;
  generations: { max: number; initial: number };
  turnInitial: number;
  text: PatternText;
}

/** Paints a plant as seen from the side: far pieces first and darker, leaves as small ovals. */
function drawPlant(ctx: CanvasRenderingContext2D, { stems, leaves }: Plant): void {
  const { width, height } = ctx.canvas;
  ctx.fillStyle = "#24424a";
  ctx.fillRect(0, 0, width, height);
  const groundY = height * (1 - (1 - FIT) / 2);
  const x = (p: Vec3): number => width / 2 + p[0];
  const y = (p: Vec3): number => groundY - p[1];
  const depthRange = Math.max(1, ...stems.map((s) => Math.abs(s.to[2])));
  const light = (z: number): number => 0.75 + (0.25 * z) / depthRange;
  type Item = { z: number; paint: () => void };
  const items: Item[] = [
    ...stems.map((s) => ({
      z: (s.from[2] + s.to[2]) / 2,
      paint: (): void => {
        const l = light((s.from[2] + s.to[2]) / 2);
        ctx.strokeStyle = `hsl(${18 + s.depth * 3} 45% ${Math.round((30 + s.depth * 4) * l)}%)`;
        ctx.lineWidth = Math.max(0.8, s.radiusFrom + s.radiusTo);
        ctx.beginPath();
        ctx.moveTo(x(s.from), y(s.from));
        ctx.lineTo(x(s.to), y(s.to));
        ctx.stroke();
      },
    })),
    ...leaves.map((leaf) => ({
      z: leaf.position[2],
      paint: (): void => {
        const [hx, hy] = leaf.heading;
        const angle = Math.atan2(-hy, hx);
        const half = leaf.size / 2;
        ctx.fillStyle = `hsl(${96 + (leaf.position[2] > 0 ? 8 : 0)} 48% ${Math.round(40 * light(leaf.position[2]))}%)`;
        ctx.beginPath();
        ctx.ellipse(
          x(leaf.position) + Math.cos(angle) * half,
          y(leaf.position) + Math.sin(angle) * half,
          half,
          half * 0.45,
          angle,
          0,
          Math.PI * 2
        );
        ctx.fill();
      },
    })),
  ];
  items.sort((a, b) => a.z - b.z);
  ctx.lineCap = "round";
  for (const item of items) item.paint();
}

function plantMode(spec: PlantModeSpec): CpuPattern<Plant> {
  return {
    kind: "cpu",
    id: spec.id,
    modeLabel: spec.modeLabel,
    name: spec.name,
    subject: "plants",
    a: { label: "Turn angle (°)", min: 8, max: 45, initial: spec.turnInitial, step: 1 },
    b: { label: "Generations", min: 1, ...spec.generations, step: 1 },
    text: spec.text,
    copy: {
      algorithmSource,
      usesRandom: true,
      entry: spec.entry,
      example: ({ a, b }) => `/**
 * One plant, scaled to fit \`width\` × \`height\`: y is up and the trunk starts at (0, 0, 0).
 * stems: tapered cylinders. leaves: one mount per leaf (position, heading, up, size) to instance.
 * Edit ${spec.grammarName} above (or write your own grammar) to grow other plants.
 */
export function ${spec.entry}(width: number, height: number): Plant {
  return growPlant({
    grammar: ${spec.grammarName},
    width,
    height: height * ${FIT},
    turnDegrees: ${a},
    generations: ${b},
    random: createSeededRandom(${SEED}),
  });
}`,
    },
    make(width, height, { a, b }) {
      return growPlant({
        grammar: spec.grammar,
        width,
        height: height * FIT,
        turnDegrees: a,
        generations: b,
        random: createSeededRandom(SEED),
      });
    },
    draw: drawPlant,
  };
}

const LSYSTEM_FORMULA = "rewrite the text n times, then walk a turtle through it";

/** Bush mode of the branching pattern: an L-system with many stems from the ground. */
export const lsystemBushPattern = plantMode({
  id: "lsystem-bush",
  modeLabel: "Bush",
  name: "Bushes from a grammar (L-system)",
  grammar: BUSH_GRAMMAR,
  grammarName: "BUSH_GRAMMAR",
  entry: "growLSystemBush",
  generations: { max: 6, initial: 5 },
  turnInitial: 26,
  text: {
    how: "Start with a short text and replace each letter by a rule, a few times over. Then read the text as steps: F walks forward, + − & ^ turn, / rolls, [ ] grows a side branch, L hangs a leaf.",
    formula: LSYSTEM_FORMULA,
    why: "Plants grow from repeating buds: each bud makes a bit of stem and new buds. A grammar is that rule written down, and a little randomness picks between rules so no two branches match.",
    goodFor:
      "Shrubs, hedges, undergrowth and coral. The leaf list is ready for instanced leaf meshes.",
  },
});

/** Tree mode of the branching pattern: a trunk with whorls of side branches. */
export const lsystemTreePattern = plantMode({
  id: "lsystem-tree",
  modeLabel: "Tree",
  name: "Trees from a grammar (L-system)",
  grammar: TREE_GRAMMAR,
  grammarName: "TREE_GRAMMAR",
  entry: "growLSystemTree",
  generations: { max: 8, initial: 6 },
  turnInitial: 24,
  text: {
    how: "The trunk's rule adds a ring of three branches every generation and keeps growing. Each branch's rule forks it sideways. Branches start thinner and shorter than where they grow, and sag a little.",
    formula: LSYSTEM_FORMULA,
    why: "A tree's crown is old wood near the trunk and young twigs outside: the generations of the grammar are its years. Branches spaced by the golden angle shade each other least.",
    goodFor:
      "Forest trees, saplings and dead snags. Change the grammar for pines or palms; the leaf list gives where to place leaf cards.",
  },
});
