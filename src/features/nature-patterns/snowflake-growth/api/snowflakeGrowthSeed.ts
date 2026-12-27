/** Width and height of the simulation grid, in cells. */
export const SNOWFLAKE_GROWTH_SIZE = 256;

/**
 * Start state: all zeros. The step shader seeds the crystal itself (one frozen cell in even
 * humidity) whenever the corner texel does not hold the current slider values, so an empty
 * texture is all it needs.
 */
export function createSnowflakeGrowthSeed(size: number = SNOWFLAKE_GROWTH_SIZE): Float32Array {
  return new Float32Array(size * size * 4);
}
