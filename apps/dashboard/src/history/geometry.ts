import type { Line } from './history.types.ts';

/** A straight map from `domain` onto `range`. */
export function scaleOf(domain: readonly [number, number], range: readonly [number, number]): (value: number) => number {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const span = d1 - d0 || 1;

  return (value) => r0 + ((value - d0) / span) * (r1 - r0);
}

/** What the value axis covers: every value, zero, and the limit below it. */
export function valueDomain(lines: readonly Line[], limitBps: number): [number, number] {
  const values = lines.flatMap((line) => line.values.filter((value) => value !== null));

  return [Math.min(-limitBps, ...values), Math.max(0, ...values)];
}

/** An SVG path through the values, lifted at every gap so a missing run is never drawn over. */
export function linePath(values: readonly (number | null)[], x: (at: number) => number, y: (value: number) => number): string {
  let path = '';
  let drawing = false;
  values.forEach((value, at) => {
    if (value === null) {
      drawing = false;

      return;
    }

    path += `${drawing ? 'L' : 'M'}${x(at).toFixed(1)},${y(value).toFixed(1)}`;
    drawing = true;
  });

  return path;
}

/** The point of `count` nearest to `px`, where the first is at `x0` and the last at `x1`. */
export function nearestIndex(px: number, count: number, x0: number, x1: number): number {
  if (count <= 1) {
    return 0;
  }

  const at = Math.round(((px - x0) / (x1 - x0)) * (count - 1));

  return Math.min(count - 1, Math.max(0, at));
}
