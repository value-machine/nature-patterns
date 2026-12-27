/** Item numbers sorted by cell: cell `c` holds `items[start[c]]` up to `items[start[c + 1]]`. */
export interface CellBuckets {
  start: Int32Array;
  items: Int32Array;
}

/**
 * Sorts item numbers by the cell each item is in (a counting sort, no lists), so a search for
 * neighbours only looks at nearby cells. `cellOf[i]` is the cell of item `i`, below `cellCount`.
 */
export function sortIntoCells(cellOf: Int32Array, cellCount: number): CellBuckets {
  const start = new Int32Array(cellCount + 1);
  const items = new Int32Array(cellOf.length);
  for (let i = 0; i < cellOf.length; i++) start[cellOf[i] + 1]++;
  for (let c = 0; c < cellCount; c++) start[c + 1] += start[c];
  const filled = start.slice(0, cellCount);
  for (let i = 0; i < cellOf.length; i++) items[filled[cellOf[i]]++] = i;
  return { start, items };
}
