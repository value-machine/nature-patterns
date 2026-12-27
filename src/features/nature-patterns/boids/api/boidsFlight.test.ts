import { describe, expect, it } from "vitest";
import {
  birdsForArea,
  createFlock,
  flockSize,
  flyFlock,
  gatherFlock,
  type Flock,
} from "@/features/nature-patterns/boids/api/boidsFlight";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";

const calm = { spacing: 1, unrest: 0 };

/** A flock of hand-placed birds: [x, y, z, vx, vy, vz] each. */
function place(birds: number[][]): Flock {
  const flock = gatherFlock(birds.length, 1, createSeededRandom(1));
  birds.forEach((bird, i) => {
    flock.position.set(bird.slice(0, 3), i * 3);
    flock.velocity.set(bird.slice(3), i * 3);
  });
  return flock;
}

/** What the first two birds want after each has looked around once. */
function urges(birds: number[][]): Float32Array {
  const flock = place(birds);
  for (let i = 0; i < 3; i++) flyFlock(flock, calm, 0);
  return flock.urge;
}

const speeds = ({ velocity: v, count }: Flock): number[] =>
  Array.from({ length: count }, (_, i) => Math.hypot(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]));

describe("flyFlock", () => {
  it("should turn two birds apart when they are closer than the spacing", () => {
    const urge = urges([
      [0, 0, 0, 10, 0, 0],
      [0, 0.4, 0, 10, 0, 0],
    ]);
    expect(urge[1]).toBeLessThan(0);
    expect(urge[4]).toBeGreaterThan(0);
  });

  it("should turn two birds toward each other when there is room between them", () => {
    const urge = urges([
      [0, 0, 0, 10, 0, 0],
      [0, 1.5, 0, 10, 0, 0],
    ]);
    expect(urge[1]).toBeGreaterThan(0);
    expect(urge[4]).toBeLessThan(0);
  });

  it("should turn a bird the way its neighbour flies when their headings differ", () => {
    const urge = urges([
      [0, 0, 0, 10, 0, 0],
      [1, 0, 0, 0, 0, 10],
    ]);
    expect(urge[2]).toBeGreaterThan(0);
    expect(urge[5]).toBeLessThan(0);
  });

  it("should ignore a bird when it is out of sight", () => {
    const urge = urges([
      [0, 0, 0, 10, 0, 0],
      [3, 0, 0, 0, 0, 10],
    ]);
    expect(Array.from(urge)).toEqual([0, 0, 0, 0, 0, 0]);
  });

  it("should see the same neighbours when the grid lies differently over the flock", () => {
    const { position: p, velocity: v } = gatherFlock(300, 1, createSeededRandom(3));
    const birds = Array.from({ length: 300 }, (_, i) => [
      ...p.slice(i * 3, i * 3 + 3),
      ...v.slice(i * 3, i * 3 + 3),
    ]);
    const alone = urges(birds);
    // One bird far out of sight moves the corner of the grid by a part of a cell.
    const shifted = urges([...birds, [-40.7, -41.1, -42.3, 10, 0, 0]]);
    expect(alone.some((u) => u !== 0)).toBe(true);
    for (let i = 0; i < alone.length; i++) expect(shifted[i]).toBeCloseTo(alone[i], 2);
  });
});

describe("createFlock", () => {
  const flock = createFlock({ count: 1000, ...calm, unrest: 1, random: createSeededRandom(7) });

  it("should keep the flock together and near its place when it flies on for ten seconds", () => {
    const flying = structuredClone(flock);
    for (let i = 0; i < 300; i++) flyFlock(flying, { spacing: 1, unrest: 1 }, 1 / 30);
    const reach = Math.max(...Array.from(flying.position, Math.abs));
    expect(reach).toBeLessThan(flockSize(1000) * 2.5);
    expect(Number.isFinite(reach)).toBe(true);
  });

  it("should keep every bird near cruising speed when it turns hard", () => {
    for (const speed of speeds(flock)) {
      expect(speed).toBeGreaterThan(2);
      expect(speed).toBeLessThan(20);
    }
  });

  it("should give the same flock when it is made again with the same seed", () => {
    const again = createFlock({ count: 1000, ...calm, unrest: 1, random: createSeededRandom(7) });
    expect(again.position).toEqual(flock.position);
  });

  it("should skip a long pause when the time since the last step is large", () => {
    const flying = structuredClone(flock);
    flyFlock(flying, calm, 60);
    expect(flying.time - flock.time).toBeCloseTo(1 / 30);
  });
});

describe("birdsForArea", () => {
  it("should ask for fewer birds when the picture is small", () => {
    expect(birdsForArea(240, 160)).toBeLessThan(birdsForArea(500, 425));
    expect(birdsForArea(4000, 4000)).toBe(5000);
  });
});
