import type {
  CpuPattern,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";
import cellBucketsSource from "@/features/nature-patterns/cell-buckets/api/cellBuckets.ts?raw";
import {
  birdsForArea,
  createFlock,
  flockSize,
  flyFlock,
  type FlightRules,
  type Flock,
} from "@/features/nature-patterns/boids/api/boidsFlight";
import algorithmSource from "@/features/nature-patterns/boids/api/boidsFlight.ts?raw";

const toRules = ({ a, b }: PatternValues): FlightRules => ({ spacing: a, unrest: b });

/** A sky just after sunset, brightest low down. */
function paintSky(ctx: CanvasRenderingContext2D): void {
  const { width, height } = ctx.canvas;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#5b6f9c");
  sky.addColorStop(0.35, "#a393ad");
  sky.addColorStop(0.62, "#e3a48c");
  sky.addColorStop(0.85, "#f8c083");
  sky.addColorStop(1, "#fbd59a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
}

/** Two rows of far hills along the bottom, the nearer one darker. */
function paintHills(ctx: CanvasRenderingContext2D): void {
  const { width, height } = ctx.canvas;
  for (const [colour, top, shift] of [
    ["#a8757c", 0.075, 0],
    ["#4a3547", 0.04, 2.4],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width + 4; x += 4) {
      const u = (x / height) * 3 + shift;
      const hill = Math.sin(u * 1.3) + 0.5 * Math.sin(u * 2.9 + 1) + 0.12 * Math.sin(u * 11);
      ctx.lineTo(x, height * (1 - top - 0.014 * hill));
    }
    ctx.lineTo(width + 4, height);
    ctx.fillStyle = colour;
    ctx.fill();
  }
}

/** Birds are painted in this many layers, far and pale to near and dark. */
const LAYERS = 8;
/** Half a wingspan and the body length ahead of the wings, in metres. */
const HALF_SPAN = 0.155;
const BODY = 0.086;

/** Paints the birds, seen from one side; far ones are a little smaller and paler. */
function paintBirds(ctx: CanvasRenderingContext2D, flock: Flock): void {
  const { width, height } = ctx.canvas;
  // The view fits the flock at a spacing of 1 m, so a tighter flock looks smaller and denser.
  const size = flockSize(flock.count);
  const distance = size * 12;
  const scale = Math.min(width * 0.9, height * 1.15) / (size * 2.3);
  const layers = Array.from({ length: LAYERS }, () => new Path2D());
  for (let i = 0; i < flock.position.length; i += 3) {
    const near = distance / Math.max(distance / 2, distance + flock.position[i + 2]);
    const layer = Math.floor(((near - 0.9) / 0.21) * LAYERS);
    const s = scale * near;
    traceBird(layers[Math.min(LAYERS - 1, Math.max(0, layer))], outlineBird(flock, i, s), {
      x: width / 2 + flock.position[i] * s,
      y: height * 0.45 - flock.position[i + 1] * s,
    });
  }
  layers.forEach((path, i) => {
    ctx.fillStyle = `rgba(38,26,44,${0.5 + (0.45 * i) / (LAYERS - 1)})`;
    ctx.fill(path);
  });
}

/** How far a bird reaches on screen, in pixels: ahead to its beak, and sideways to a wing tip. */
interface BirdOutline {
  aheadX: number;
  aheadY: number;
  sideX: number;
  sideY: number;
  thickness: number;
}

function outlineBird({ velocity: v, lean }: Flock, i: number, scale: number): BirdOutline {
  const speed = Math.sqrt(v[i] ** 2 + v[i + 1] ** 2 + v[i + 2] ** 2) || 1;
  const [wingX, wingY] = wingDirection(v, lean, i);
  return {
    aheadX: (v[i] / speed) * BODY * scale,
    aheadY: (-v[i + 1] / speed) * BODY * scale,
    sideX: wingX * HALF_SPAN * scale,
    sideY: -wingY * HALF_SPAN * scale,
    // So a bird seen edge-on thins out instead of flickering away.
    thickness: 0.05 * scale,
  };
}

/**
 * Every bird is a tiny swept wing at its true tilt: seen edge-on it almost vanishes, banked in a
 * turn it shows its whole wing. That, and looking through more birds, makes the dark bands.
 */
function traceBird(path: Path2D, bird: BirdOutline, { x, y }: { x: number; y: number }): void {
  const { aheadX, aheadY, sideX, sideY } = bird;
  path.moveTo(x + sideX - aheadX * 0.6, y + sideY - aheadY * 0.6);
  path.lineTo(x + aheadX, y + aheadY);
  path.lineTo(x - sideX - aheadX * 0.6, y - sideY - aheadY * 0.6);
  path.lineTo(x - aheadX * 0.7, y - aheadY * 0.7 + bird.thickness);
  path.closePath();
}

/** Across and up part of the direction a bird's right wing points: level, or leaning into its turn. */
function wingDirection(v: Float32Array, lean: Float32Array, i: number): [number, number] {
  // The lift that carries the bird points up, plus into the turn; the wings are square to it.
  const liftX = lean[i];
  const liftY = lean[i + 1] + 9.8;
  const liftZ = lean[i + 2];
  const x = v[i + 1] * liftZ - v[i + 2] * liftY;
  const y = v[i + 2] * liftX - v[i] * liftZ;
  const z = v[i] * liftY - v[i + 1] * liftX;
  const length = Math.sqrt(x * x + y * y + z * z) || 1;
  return [x / length, y / length];
}

/** A murmuration at dusk: thousands of birds, each minding only the few around it. */
export const boidsPattern: CpuPattern<Flock> = {
  kind: "cpu",
  id: "boids",
  subject: "animals",
  name: "Flock of birds, school of fish",
  a: { label: "Room per bird (m)", min: 0.6, max: 1.4, initial: 1 },
  b: { label: "Unrest", min: 0, max: 1, initial: 0.8 },
  text: {
    how: "Thousands of birds and no leader. Each one looks only at the birds closest to it, and does three things: keep a little room, fly the way they fly, stay with them. The whole flock is also drawn to one place, through air that slowly turns, and that stretches and folds it.",
    formula: "turn = apart from near ones + (their heading − mine) + toward their middle",
    why: "A real starling watches only a handful of neighbours, so a turn passes from bird to bird like a wave. The dark bands are places where you look through more birds, or where they all bank and show their wings.",
    goodFor:
      "Starlings over a town, gulls behind a boat, fish that part around a diver, bats, bees, a swarm of small drones.",
  },
  copy: {
    algorithmSource,
    helperSources: [cellBucketsSource],
    usesRandom: true,
    entry: "createBirds",
    example: ({
      a,
      b,
    }) => `/** A flock for an area of \`width\` × \`height\` pixels. Positions are in metres around 0, 0, 0 (y up). */
export function createBirds(width: number, height: number): Flock {
  return createFlock({
    count: birdsForArea(width, height),
    spacing: ${a},
    unrest: ${b},
    random: createSeededRandom(7),
  });
}

/** Moves the flock on by the \`seconds\` since the last frame. */
export function moveBirds(flock: Flock, seconds: number): void {
  flyFlock(flock, { spacing: ${a}, unrest: ${b} }, seconds);
}`,
  },
  make(width, height, values) {
    return createFlock({
      count: birdsForArea(width, height),
      ...toRules(values),
      random: createSeededRandom(7),
    });
  },
  draw(ctx, flock) {
    paintSky(ctx);
    paintHills(ctx);
    paintBirds(ctx, flock);
  },
  motion: {
    step(flock, values, seconds) {
      flyFlock(flock, toRules(values), seconds);
    },
    entry: "moveBirds",
  },
};
