import { describe, expect, it } from "vitest";
import { sortIntoCells } from "@/features/nature-patterns/cell-buckets/api/cellBuckets";

describe("sortIntoCells", () => {
  it("should list each cell's items in order when items are spread over cells", () => {
    const { start, items } = sortIntoCells(new Int32Array([2, 0, 2, 3]), 5);
    const cell = (c: number): number[] => Array.from(items.slice(start[c], start[c + 1]));
    expect([0, 1, 2, 3, 4].map(cell)).toEqual([[1], [], [0, 2], [3], []]);
  });
});
