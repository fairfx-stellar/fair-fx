/** How much of the picture the worst venue may push the limit up to: nine limits deep, then it runs off. */
const DEEPEST_LIMITS = 9;

/** The least the picture shows under the FX rate: half a limit past the limit. */
const LEAST_LIMITS = 1.5;

/**
 * The basis points the picture of one size shows under the FX rate, for venues that pay `gaps` less
 * (negative for more): down to the worst venue, but never so deep that the limit cannot be told from the
 * FX rate. `roomRatio` is the room under the line over the room above it, so a venue that pays more fits too.
 */
export function depthOf(gaps: readonly number[], limitBps: number, roomRatio: number): number {
  const worst = Math.min(Math.max(0, ...gaps), DEEPEST_LIMITS * limitBps);

  return Math.max(worst, LEAST_LIMITS * limitBps, roomRatio * Math.max(0, ...gaps.map((gap) => -gap)));
}
