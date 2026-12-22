import type { Point } from './curve.types.ts';

/** The slope of the line from `a` to `b`. */
export function slopeOf(a: Point, b: Point): number {
  return (b.y - a.y) / (b.x - a.x);
}

/**
 * The slope of the curve at each of `points`, left to right, by Fritsch and Carlson: a curve that never
 * goes above or below the measured points on either side of it, so it shows no rate that nobody quoted.
 */
export function monotoneSlopes(points: readonly Point[]): number[] {
  const chords = points.slice(1).map((point, at) => slopeOf(points[at], point));
  if (chords.length < 2) {
    return points.map(() => chords[0] ?? 0);
  }

  const inner = chords.slice(1).map((after, at) => {
    const before = chords[at];
    const [h0, h1] = [points[at + 1].x - points[at].x, points[at + 2].x - points[at + 1].x];
    const mean = (before * h1 + after * h0) / (h0 + h1);

    return (Math.sign(before) + Math.sign(after)) * Math.min(Math.abs(before), Math.abs(after), 0.5 * Math.abs(mean));
  });
  const end = (chord: number, slope: number) => (3 * chord - slope) / 2;

  return [end(chords[0], inner[0]), ...inner, end(chords[chords.length - 1], inner[inner.length - 1])];
}

/** An SVG path through `points`, left to right, smooth between them. One point alone is a dot. */
export function smoothPath(points: readonly Point[]): string {
  const slopes = monotoneSlopes(points);
  const [first] = points;
  if (first === undefined) {
    return '';
  }

  const parts = points.slice(1).map((to, at) => {
    const from = points[at];
    const third = (to.x - from.x) / 3;
    const numbers = [from.x + third, from.y + slopes[at] * third, to.x - third, to.y - slopes[at + 1] * third, to.x, to.y];

    return `C${numbers.map((number) => number.toFixed(1)).join(',')}`;
  });

  return `M${first.x.toFixed(1)},${first.y.toFixed(1)}${parts.length === 0 ? 'h0' : parts.join('')}`;
}

/** The height of the curve between `from` and `to`, whose slopes there are given, at the share `t` of the way. */
export function heightAt(from: Point, to: Point, [start, end]: readonly [number, number], t: number): number {
  const third = (to.x - from.x) / 3;
  const s = 1 - t;

  return s ** 3 * from.y + 3 * s * s * t * (from.y + start * third) + 3 * s * t * t * (to.y - end * third) + t ** 3 * to.y;
}

/** Points along the smooth curve through `points`, `step` pixels apart: where a label would cover the line. */
export function samplesOf(points: readonly Point[], step: number): Point[] {
  const slopes = monotoneSlopes(points);

  return points.slice(1).flatMap((to, at) => {
    const from = points[at];
    const count = Math.max(1, Math.ceil((to.x - from.x) / step));

    return Array.from({ length: count + 1 }, (_, part) => ({
      x: from.x + ((to.x - from.x) * part) / count,
      y: heightAt(from, to, [slopes[at], slopes[at + 1]], part / count),
    }));
  });
}

/** Where the smooth curve through `points` first goes below `bottom`, or `undefined` when it stays above. */
export function exitOf(points: readonly Point[], bottom: number): Point | undefined {
  const slopes = monotoneSlopes(points);
  const under = points.findIndex((point) => point.y > bottom);
  if (under <= 0) {
    return under === 0 ? { x: points[0].x, y: bottom } : undefined;
  }

  const [from, to] = [points[under - 1], points[under]];
  let [low, high] = [0, 1];
  for (let step = 0; step < 20; step += 1) {
    const middle = (low + high) / 2;
    [low, high] = heightAt(from, to, [slopes[under - 1], slopes[under]], middle) > bottom ? [low, middle] : [middle, high];
  }

  return { x: from.x + high * (to.x - from.x), y: bottom };
}
