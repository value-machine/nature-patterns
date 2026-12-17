// Phyllotaxis (golden-angle leaf placement). No imports: copy this file as it is.
/** One leaf: distance from the centre (px), angle (radians), age (1 = oldest, outermost). */
export type Leaf = [radius: number, angle: number, age: number];

/**
 * Phyllotaxis: leaf i sits `turnDegrees` further round than leaf i − 1, at radius √i, so every
 * leaf covers the same area. Oldest (outermost) first, so younger leaves are drawn on top.
 */
export function placeLeaves(count: number, turnDegrees: number, maxRadius: number): Leaf[] {
  const leaves: Leaf[] = [];
  for (let i = count; i >= 1; i--) {
    leaves.push([Math.sqrt(i / count) * maxRadius, (i * turnDegrees * Math.PI) / 180, i / count]);
  }
  return leaves;
}
