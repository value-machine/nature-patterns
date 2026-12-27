import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";
import type { SpacedPoint } from "@/features/nature-patterns/poisson-disc/api/poissonDiscPlacement";

/** Greens of the trees: hue, saturation (%) and lightness (%) at half light. */
const TREE_GREENS = [
  [88, 36, 27],
  [98, 32, 24],
  [76, 40, 30],
  [108, 28, 25],
  [68, 38, 32],
] as const;

/** Adds a ragged tuft around (x, y) to the current path: uneven points, no two alike. */
function addTuft(
  ctx: CanvasRenderingContext2D,
  { x, y, size }: { x: number; y: number; size: number },
  random: () => number
): void {
  const turn = random() * 6.283;
  for (let i = 0; i < 8; i++) {
    const angle = turn + ((i + random() * 0.6) / 8) * 6.283;
    const reach = size * (i % 2 ? 0.55 + random() * 0.25 : 0.85 + random() * 0.4);
    const px = x + Math.cos(angle) * reach;
    const py = y + Math.sin(angle) * reach;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.closePath();
}

/**
 * One tree seen from above: tufts of leaves heaped into an uneven dome, lowest first, each lit by
 * where it sits on the dome (light from the upper left). Small trees get fewer tufts.
 */
export function drawTreeCrown(
  ctx: CanvasRenderingContext2D,
  [x, y, r]: SpacedPoint,
  index: number
): void {
  const random = createSeededRandom(index * 7919 + 101);
  for (let i = 0; i < 3; i++) random(); // neighbouring seeds start alike
  const [hue, saturation, lightness] = TREE_GREENS[Math.floor(random() * TREE_GREENS.length)];
  const crown = r * (0.78 + random() * 0.32);
  const lean = random() * 6.283;
  const outline = (angle: number): number =>
    crown * (0.88 + 0.09 * Math.sin(2 * angle + lean) + 0.07 * Math.sin(3 * angle + lean * 2.7));
  const count = Math.round(Math.min(110, Math.max(22, r * 2.6)));
  const tufts = Array.from({ length: count }, (_, i) => {
    const out = Math.sqrt((i + 0.5) / count);
    const angle = i * 2.39996 + random() * 0.9;
    const reach = outline(angle) * out * 0.9;
    return { dx: Math.cos(angle) * reach, dy: Math.sin(angle) * reach, out };
  }).reverse();

  ctx.fillStyle = "rgba(24,28,14,.34)";
  ctx.beginPath();
  for (const { dx, dy, out } of tufts) {
    if (out > 0.5)
      addTuft(ctx, { x: x + dx + r * 0.2, y: y + dy + r * 0.24, size: crown * 0.27 }, random);
  }
  ctx.fill();

  // The shade inside the crown, so no ground shows between the tufts of a small tree.
  ctx.fillStyle = `hsl(${hue} ${saturation}% ${lightness * 0.7}%)`;
  ctx.beginPath();
  addTuft(ctx, { x, y, size: crown * 0.85 }, random);
  ctx.fill();

  for (const { dx, dy, out } of tufts) {
    const slope = (-dx * 0.6 - dy * 0.75) / crown;
    const light = 0.62 + 0.75 * slope - 0.35 * out * out + (random() - 0.5) * 0.34;
    ctx.fillStyle = `hsl(${hue - 10 * light} ${saturation}% ${lightness * (0.6 + 0.75 * Math.max(light, 0))}%)`;
    ctx.beginPath();
    addTuft(ctx, { x: x + dx, y: y + dy, size: crown * (0.25 - 0.07 * (1 - out)) }, random);
    ctx.fill();
  }
}

/** Dry grass between the trees: soft light and dark patches, then thousands of short blades. */
export function drawForestFloor(ctx: CanvasRenderingContext2D): void {
  const { width, height } = ctx.canvas;
  const random = createSeededRandom(31);
  ctx.fillStyle = "#a08c58";
  ctx.fillRect(0, 0, width, height);
  for (let i = 0; i < 70; i++) {
    const x = random() * width;
    const y = random() * height;
    const radius = height * (0.06 + random() * 0.16);
    const tint = random() < 0.5 ? "122,124,66" : "188,164,110";
    const patch = ctx.createRadialGradient(x, y, 0, x, y, radius);
    patch.addColorStop(0, `rgba(${tint},.3)`);
    patch.addColorStop(1, `rgba(${tint},0)`);
    ctx.fillStyle = patch;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  const blade = height * 0.009;
  ctx.lineWidth = Math.max(0.7, height * 0.0013);
  for (const colour of ["rgba(92,92,44,.5)", "rgba(206,186,128,.5)", "rgba(116,124,58,.5)"]) {
    ctx.strokeStyle = colour;
    ctx.beginPath();
    const blades = Math.round((1300 * width) / height);
    for (let i = 0; i < blades; i++) {
      const x = random() * width;
      const y = random() * height;
      const angle = -1.57 + (random() - 0.5) * 1.8;
      const length = blade * (0.5 + random());
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
    }
    ctx.stroke();
  }
}
