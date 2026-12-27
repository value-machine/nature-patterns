import {
  countDescendants,
  type Aggregate,
} from "@/features/nature-patterns/diffusion-aggregation/api/aggregateGrowth";

/** One coat of paint over every branch piece of a cluster. */
export interface AggregateCoat {
  /** Stroke width in pixels for a piece that carries `descendants` particles and arrived at `age` (0 first, 1 last). */
  width: (descendants: number, age: number) => number;
  /** Stroke colour for the same piece. */
  colour: (descendants: number, age: number) => string;
  /** Shifts the whole coat, for a shadow. */
  offset?: [x: number, y: number];
}

/**
 * Paints a cluster as smooth branches instead of separate particles: every particle is joined to
 * the one it stuck to with a curve that bends through the joints, in round-ended strokes.
 * Each coat is one pass over all pieces, oldest first, so later coats lie on top.
 */
export function paintAggregate(
  ctx: CanvasRenderingContext2D,
  { particles }: Aggregate,
  coats: AggregateCoat[]
): void {
  const descendants = countDescendants(particles);
  const last = Math.max(1, particles.length - 1);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const coat of coats) {
    const [ox, oy] = coat.offset ?? [0, 0];
    particles.forEach(([x, y, parent], i) => {
      const age = i / last;
      ctx.strokeStyle = coat.colour(descendants[i], age);
      ctx.lineWidth = coat.width(descendants[i], age);
      ctx.beginPath();
      if (parent < 0) {
        // A root has nothing to join: a dot.
        ctx.moveTo(x + ox, y + oy);
        ctx.lineTo(x + ox, y + oy);
      } else {
        const [px, py, grandparent] = particles[parent];
        // Start halfway down the parent's own piece, bend at the parent, end halfway to this one.
        if (grandparent >= 0) {
          const [gx, gy] = particles[grandparent];
          ctx.moveTo((gx + px) / 2 + ox, (gy + py) / 2 + oy);
        } else ctx.moveTo(px + ox, py + oy);
        ctx.quadraticCurveTo(px + ox, py + oy, (px + x) / 2 + ox, (py + y) / 2 + oy);
        if (descendants[i] === 1) ctx.lineTo(x + ox, y + oy); // a tip: go all the way
      }
      ctx.stroke();
    });
  }
}
