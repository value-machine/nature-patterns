import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { usePatternThumbnail } from "@/features/nature-patterns/hooks/usePatternThumbnail";

const slider = { label: "", min: 0, max: 1, initial: 0 };
let painted: string[];
let report: (targets: Element[]) => void;

const patternNamed = (id: string): CpuPattern => ({
  kind: "cpu",
  id,
  name: id,
  a: slider,
  b: slider,
  text: { how: "", formula: "", why: "", goodFor: "" },
  copy: { algorithmSource: "", usesRandom: false, entry: "", example: () => "" },
  make: () => id,
  draw: () => painted.push(id),
});

const Thumbnail = ({ pattern }: { pattern: CpuPattern }) => (
  <canvas ref={usePatternThumbnail(pattern)} />
);

describe("usePatternThumbnail", () => {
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
    const { container } = render(
      <>
        {["a", "b", "c"].map((id) => (
          <Thumbnail key={id} pattern={patternNamed(id)} />
        ))}
      </>
    );
    const canvases = [...container.querySelectorAll("canvas")];
    vi.runAllTimers();
    expect(painted).toEqual([]);

    act(() => report(canvases.slice(0, 2)));
    vi.advanceTimersToNextTimer();
    expect(painted).toEqual(["a"]);
    vi.runAllTimers();
    expect(painted).toEqual(["a", "b"]);

    act(() => report([canvases[2]]));
    vi.runAllTimers();
    expect(painted).toEqual(["a", "b", "c"]);
  });
});
