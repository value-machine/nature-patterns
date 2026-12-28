import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { paintThumbnailWhenNear } from "@/features/nature-patterns/thumbnail-painting/api/thumbnailPainting";

const slider = { label: "", min: 0, max: 1, initial: 0 };
let painted: string[];
let report: (targets: Element[]) => void;

const patternNamed = (id: string): CpuPattern => ({
  kind: "cpu",
  subject: "plants",
  id,
  name: id,
  a: slider,
  b: slider,
  text: { how: "", formula: "", why: "", goodFor: "" },
  copy: { algorithmSource: "", usesRandom: false, entry: "", example: () => "" },
  make: () => id,
  draw: () => painted.push(id),
});

describe("paintThumbnailWhenNear", () => {
  beforeEach(() => {
    painted = [];
    vi.useFakeTimers();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      {} as unknown as WebGL2RenderingContext
    );
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("should paint one at a time when thumbnails come near view", () => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: (entries: { target: Element; isIntersecting: boolean }[]) => void) {
          report = (targets) =>
            callback(targets.map((target) => ({ target, isIntersecting: true })));
        }
        observe = vi.fn();
        unobserve = vi.fn();
      }
    );
    const canvases = ["a", "b", "c"].map((id) => {
      const canvas = document.createElement("canvas");
      paintThumbnailWhenNear(canvas, patternNamed(id));
      return canvas;
    });
    vi.runAllTimers();
    expect(painted).toEqual([]);

    report(canvases.slice(0, 2));
    vi.advanceTimersToNextTimer();
    expect(painted).toEqual(["a"]);
    vi.runAllTimers();
    expect(painted).toEqual(["a", "b"]);

    report([canvases[2]]);
    vi.runAllTimers();
    expect(painted).toEqual(["a", "b", "c"]);
  });
});
