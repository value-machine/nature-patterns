import { describe, expect, it } from "vitest";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";
import {
  CELLS_ACROSS,
  LIP_ANGLE,
  ROWS_PER_TURN,
  STEPS_PER_PULSE,
  coilRadius,
  coilTurns,
  fitCoil,
  growPigment,
  growShell,
  locateOnCoil,
  type CoilSpot,
} from "@/features/nature-patterns/shell-growth/api/shellGrowth";

const grow = (expansion = 3, stripesPerTurn = 16): ReturnType<typeof growShell> =>
  growShell({ width: 160, height: 120, expansion, stripesPerTurn, random: createSeededRandom(11) });

const locate = (shell: ReturnType<typeof growShell>, x: number, y: number): CoilSpot => {
  const spot: CoilSpot = { x, y, along: 0, across: 0, inside: 0, whorlWidth: 0 };
  locateOnCoil(shell, spot);
  return spot;
};

/** Pulses a cell fires over `steps` time steps (rises through 0.3), after a run-in. */
function countPulses(cell: number, steps: number): number {
  const runIn = 1000;
  const pigment = growPigment({
    rows: runIn + steps,
    cells: CELLS_ACROSS,
    stepsPerRow: 1,
    random: createSeededRandom(11),
  });
  let pulses = 0;
  for (let row = runIn + 1; row < runIn + steps; row++) {
    const now = pigment[row * CELLS_ACROSS + cell];
    if (now > 0.3 && pigment[(row - 1) * CELLS_ACROSS + cell] <= 0.3) pulses++;
  }
  return pulses;
}

describe("coil", () => {
  it("should be W times narrower one full turn back when the coil is logarithmic", () => {
    expect(coilRadius(100, 3, 1)).toBeCloseTo(100 / 3);
    expect(coilRadius(100, 3, 2)).toBeCloseTo(100 / 9);
    expect(coilRadius(100, 3, 0.5)).toBeCloseTo(100 / Math.sqrt(3));
  });

  it("should grow more turns when the coil is tighter", () => {
    expect(coilTurns(3)).toBe(4);
    expect(coilTurns(1.6)).toBe(8);
    expect(coilTurns(4.5)).toBe(3);
  });

  it("should keep the whole outline inside the picture when the coil is fitted", () => {
    for (const expansion of [1.6, 3, 4.5]) {
      const { cx, cy, lipRadius } = fitCoil(400, 300, expansion);
      for (let i = 0; i <= 100; i++) {
        const r = coilRadius(lipRadius, expansion, i / 100);
        const angle = LIP_ANGLE - (i / 100) * Math.PI * 2;
        const [x, y] = [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
        expect(x > 0 && x < 400 && y > 0 && y < 300, `W ${expansion}, ${i}%`).toBe(true);
      }
    }
  });
});

describe("locateOnCoil", () => {
  it("should find the rim half a turn back when a point lies on it opposite the lip", () => {
    const shell = grow();
    const r = coilRadius(shell.lipRadius, 3, 0.5) - 0.01;
    const spot = locate(
      shell,
      shell.cx + r * Math.cos(LIP_ANGLE + Math.PI),
      shell.cy + r * Math.sin(LIP_ANGLE + Math.PI)
    );
    expect(spot.across).toBeCloseTo(1, 2);
    expect(spot.inside).toBeCloseTo(0.01, 1);
    expect(spot.whorlWidth).toBeCloseTo((coilRadius(shell.lipRadius, 3, 0.5) * 2) / 3, 3);
  });

  it("should count one whorl more when a point lies one whorl further in", () => {
    const shell = grow();
    const at = (r: number): CoilSpot =>
      locate(shell, shell.cx + r * Math.cos(LIP_ANGLE + 2), shell.cy + r * Math.sin(LIP_ANGLE + 2));
    const r = coilRadius(shell.lipRadius, 3, 1 - 2 / (Math.PI * 2)) * 0.8;
    expect(at(r / 3).along - at(r).along).toBeCloseTo(1, 5);
    expect(at(r / 3).across).toBeCloseTo(at(r).across, 5);
  });

  it("should be outside when a point lies beyond the rim or past the lip", () => {
    const shell = grow();
    expect(locate(shell, 1, 1).inside).toBeLessThan(0);
    const r = shell.lipRadius * 0.9;
    const past = locate(
      shell,
      shell.cx + r * Math.cos(LIP_ANGLE + 0.2),
      shell.cy + r * Math.sin(LIP_ANGLE + 0.2)
    );
    expect(past.inside).toBeLessThan(0);
  });
});

describe("growPigment", () => {
  it("should pulse about every STEPS_PER_PULSE steps when the cells run", () => {
    const steps = 6000;
    const periods = [2, 36, 70].map((cell) => steps / countPulses(cell, steps));
    const mean = periods.reduce((sum, p) => sum + p, 0) / periods.length;
    expect(Math.abs(mean - STEPS_PER_PULSE)).toBeLessThan(STEPS_PER_PULSE * 0.06);
  });

  it("should stay between 0 and 1 and reach both ends when it is scaled", () => {
    const pigment = growPigment({
      rows: 400,
      cells: CELLS_ACROSS,
      stepsPerRow: 10,
      random: createSeededRandom(11),
    });
    expect(pigment.every((v) => v >= 0 && v <= 1)).toBe(true);
    expect(Math.max(...pigment)).toBeCloseTo(1);
    expect(Math.min(...pigment)).toBeLessThan(0.15);
  });
});

describe("growShell", () => {
  it("should paint a cream shell with brown stripes on a dark ground when it is grown", () => {
    const shell = grow();
    expect(shell.rows).toBe(coilTurns(3) * ROWS_PER_TURN);
    expect(shell.pixels).toHaveLength(160 * 120 * 4);
    const px = (x: number, y: number): number[] => [
      ...shell.pixels.slice((y * 160 + x) * 4, (y * 160 + x) * 4 + 3),
    ];
    const [r, g, b] = px(1, 118);
    expect(r + g + b).toBeLessThan(100);
    // Along the middle of the outermost whorl: light and dark bands, all warmer than the ground.
    const reds: number[] = [];
    for (let i = 5; i < 95; i++) {
      const back = i / 100;
      const radius = coilRadius(shell.lipRadius, 3, back) * (1 / 3 + (0.6 * 2) / 3);
      const angle = LIP_ANGLE - back * Math.PI * 2;
      const [pr, , pb] = px(
        Math.round(shell.cx + radius * Math.cos(angle)),
        Math.round(shell.cy + radius * Math.sin(angle))
      );
      expect(pr).toBeGreaterThanOrEqual(pb);
      reds.push(pr - pb);
    }
    expect(Math.max(...reds)).toBeGreaterThan(60);
  });

  it("should mix no ground colour into the shell when a pixel lies fully inside it", () => {
    const shell = grow();
    for (let y = 0; y < 120; y++) {
      for (let x = 0; x < 160; x++) {
        if (locate(shell, x + 0.5, y + 0.5).inside < 1) continue;
        const q = (y * 160 + x) * 4;
        // The ground is bluish (22, 27, 33); cream and brown never have more blue than red.
        expect(shell.pixels[q], `${x},${y}`).toBeGreaterThanOrEqual(shell.pixels[q + 2]);
      }
    }
  });

  it("should lay down more stripes per turn when the rhythm is raised", () => {
    const stripes = (perTurn: number): number => {
      const { pigment, cells } = grow(3, perTurn);
      let n = 0;
      for (let row = 2 * ROWS_PER_TURN + 1; row < 3 * ROWS_PER_TURN; row++)
        if (pigment[row * cells + 36] > 0.3 && pigment[(row - 1) * cells + 36] <= 0.3) n++;
      return n;
    };
    expect(Math.abs(stripes(16) - 16)).toBeLessThanOrEqual(2);
    expect(Math.abs(stripes(32) - 32)).toBeLessThanOrEqual(3);
  });

  it("should give the same shell when it is grown twice", () => {
    expect(grow().pixels).toEqual(grow().pixels);
  });
});
