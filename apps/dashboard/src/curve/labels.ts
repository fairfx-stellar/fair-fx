import type { Box, LabelPlaces } from './curve.types.ts';

/** Whether two rectangles share any room. */
export function overlaps(a: Box, b: Box): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

/** Whether `inner` is wholly inside `outer`. */
export function isInside(inner: Box, outer: Box): boolean {
  return inner.x >= outer.x && inner.y >= outer.y && inner.x + inner.width <= outer.x + outer.width && inner.y + inner.height <= outer.y + outer.height;
}

/**
 * The place of each label, in the order given: its first place inside `room` that covers no label placed
 * before it and none of `lines`. With no such place it may cover a line, but never a label: two on top of
 * each other read as none, so it is left out instead.
 */
export function placeLabels(labels: readonly LabelPlaces[], room: Box, lines: readonly Box[] = []): Map<string, Box> {
  const placed = new Map<string, Box>();
  for (const { id, places } of labels) {
    const free = places.filter((place) => isInside(place, room) && ![...placed.values()].some((other) => overlaps(place, other)));
    const best = free.find((place) => !lines.some((line) => overlaps(place, line))) ?? free[0];
    if (best !== undefined) {
      placed.set(id, best);
    }
  }

  return placed;
}
